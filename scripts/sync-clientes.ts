import mongoose from "mongoose";
import Orden from "../lib/models/Orden";
import { Cliente } from "../lib/models/Cliente";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://duvierdev_db_user:LuxMRk85StCALqWc@cluster0.htqkpdn.mongodb.net/tallersoft?retryWrites=true&w=majority";

async function syncClientes() {
  console.log("Conectando a MongoDB...");
  await mongoose.connect(MONGODB_URI);
  console.log("Conexión establecida.");

  // 1. Obtener todas las órdenes que tengan información de cliente
  const ordenes = await Orden.find({
    $or: [
      { "cliente.nombre": { $exists: true, $ne: "" } },
      { "cliente.telefono": { $exists: true, $ne: "" } },
      { "cliente.numeroDocumento": { $exists: true, $ne: "" } },
    ],
  }).lean();

  console.log(`Encontradas ${ordenes.length} órdenes con cliente.`);

  // 2. Agrupar clientes únicos por numeroDocumento o telefono
  const clientesMap = new Map<
    string,
    {
      nombre: string;
      telefono: string;
      tipoDocumento: string;
      numeroDocumento: string;
      correo: string;
      direccion: string;
      count: number;
    }
  >();

  for (const ord of ordenes) {
    const c = ord.cliente;
    if (!c || (!c.nombre?.trim() && !c.telefono?.trim() && !c.numeroDocumento?.trim())) {
      continue;
    }

    const doc = c.numeroDocumento?.trim() || "";
    const tel = c.telefono?.trim() || "";
    const key = doc ? `doc:${doc}` : `tel:${tel}`;

    if (!key || key === "doc:" || key === "tel:") continue;

    const existing = clientesMap.get(key);
    if (existing) {
      existing.count += 1;
      // Actualizar con datos más completos si los hay
      if (!existing.correo && c.correo) existing.correo = c.correo.trim();
      if (!existing.direccion && c.direccion) existing.direccion = c.direccion.trim();
      if (!existing.nombre && c.nombre) existing.nombre = c.nombre.trim();
    } else {
      clientesMap.set(key, {
        nombre: c.nombre?.trim() || "Cliente Sin Nombre",
        telefono: tel || "Sin teléfono",
        tipoDocumento: c.tipoDocumento?.toLowerCase() || "cc",
        numeroDocumento: doc,
        correo: c.correo?.trim() || "",
        direccion: c.direccion?.trim() || "",
        count: 1,
      });
    }
  }

  console.log(`Clientes únicos extraídos de órdenes: ${clientesMap.size}`);

  let creados = 0;
  let actualizados = 0;

  for (const [, item] of clientesMap) {
    const filter = item.numeroDocumento
      ? { numeroDocumento: item.numeroDocumento }
      : { telefono: item.telefono };

    const clienteExistente = await Cliente.findOne(filter);

    if (clienteExistente) {
      // Actualizar datos si falta alguno o actualizar totalOrdenes
      clienteExistente.totalOrdenes = Math.max(
        clienteExistente.totalOrdenes ?? 0,
        item.count
      );
      if (item.nombre && clienteExistente.nombre !== item.nombre) {
        clienteExistente.nombre = item.nombre;
      }
      if (item.correo && !clienteExistente.correo) {
        clienteExistente.correo = item.correo;
      }
      if (item.direccion && !clienteExistente.direccion) {
        clienteExistente.direccion = item.direccion;
      }
      if (item.tipoDocumento) {
        clienteExistente.tipoDocumento = item.tipoDocumento;
      }
      if (item.numeroDocumento) {
        clienteExistente.numeroDocumento = item.numeroDocumento;
      }
      await clienteExistente.save();
      actualizados++;
      console.log(`  ✓ Actualizado: ${item.nombre} (${item.count} órdenes)`);
    } else {
      await Cliente.create({
        nombre: item.nombre,
        tipoDocumento: item.tipoDocumento,
        numeroDocumento: item.numeroDocumento,
        telefono: item.telefono,
        correo: item.correo,
        direccion: item.direccion,
        totalOrdenes: item.count,
      });
      creados++;
      console.log(`  + Creado: ${item.nombre} (${item.count} órdenes)`);
    }
  }

  console.log("\n=== RESUMEN SINCRO ===");
  console.log(`Órdenes revisadas: ${ordenes.length}`);
  console.log(`Clientes creados: ${creados}`);
  console.log(`Clientes actualizados: ${actualizados}`);

  await mongoose.disconnect();
}

syncClientes().catch((err) => {
  console.error("Error en sincronización:", err);
  process.exit(1);
});
