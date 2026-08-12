/**
 * Migra clientes embebidos en órdenes hacia la colección `clientes`.
 * Ejecutar una sola vez: npm run migrate:clientes
 */
import mongoose from "mongoose";
import Orden from "../lib/models/Orden";
import { Cliente } from "../lib/models/Cliente";
import {
  upsertClienteFromOrden,
  type ClienteOrdenData,
} from "../lib/services/clienteService";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://duvierdev_db_user:LuxMRk85StCALqWc@cluster0.htqkpdn.mongodb.net/?appName=Cluster0";

function getClienteKey(cliente: ClienteOrdenData): string | null {
  if (!cliente.nombre?.trim() || !cliente.telefono?.trim()) return null;

  const doc =
    cliente.numeroDocumento?.trim() || cliente.documento?.trim() || "";
  if (doc) return `doc:${doc}`;
  return `tel:${cliente.telefono.trim()}`;
}

async function migrate() {
  console.log("Conectando a MongoDB...");
  await mongoose.connect(MONGODB_URI);
  console.log("Conexión establecida.");

  const ordenes = await Orden.find({
    "cliente.nombre": { $exists: true, $ne: "" },
    "cliente.telefono": { $exists: true, $ne: "" },
  }).lean();

  console.log(`Órdenes con cliente: ${ordenes.length}`);

  const grupos = new Map<
    string,
    { cliente: ClienteOrdenData; count: number }
  >();

  for (const orden of ordenes) {
    const cliente = orden.cliente as ClienteOrdenData | undefined;
    if (!cliente) continue;

    const key = getClienteKey(cliente);
    if (!key) continue;

    const existing = grupos.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      grupos.set(key, { cliente, count: 1 });
    }
  }

  console.log(`Clientes únicos encontrados: ${grupos.size}`);

  let creados = 0;
  let actualizados = 0;

  for (const [, { cliente, count }] of grupos) {
    const numeroDocumento =
      cliente.numeroDocumento?.trim() || cliente.documento?.trim() || "";
    const filter = numeroDocumento
      ? { numeroDocumento }
      : { telefono: cliente.telefono.trim() };

    const existed = await Cliente.findOne(filter);

    await upsertClienteFromOrden(cliente, { incrementOrdenes: false });

    const updated = await Cliente.findOneAndUpdate(
      filter,
      { $set: { totalOrdenes: count } },
      { new: true }
    );

    if (existed) {
      actualizados += 1;
      console.log(`  Actualizado: ${updated?.nombre} (${count} órdenes)`);
    } else {
      creados += 1;
      console.log(`  Creado: ${updated?.nombre} (${count} órdenes)`);
    }
  }

  console.log("\n--- Resumen ---");
  console.log(`Órdenes procesadas: ${ordenes.length}`);
  console.log(`Clientes creados: ${creados}`);
  console.log(`Clientes actualizados: ${actualizados}`);
  console.log("Migración completada.");

  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error("Error en migración:", err);
  process.exit(1);
});
