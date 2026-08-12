import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Cliente } from "@/lib/models/Cliente";
import Orden from "@/lib/models/Orden";

async function autoSyncClientesFromOrdenes() {
  try {
    const ordenes = await Orden.find({
      $or: [
        { "cliente.nombre": { $exists: true, $ne: "" } },
        { "cliente.telefono": { $exists: true, $ne: "" } },
        { "cliente.numeroDocumento": { $exists: true, $ne: "" } },
      ],
    }).lean();

    for (const ord of ordenes) {
      const c = ord.cliente;
      if (!c) continue;

      const doc = c.numeroDocumento?.trim() || "";
      const tel = c.telefono?.trim() || "";

      if (!doc && !tel) continue;

      const filter = doc ? { numeroDocumento: doc } : { telefono: tel };
      const clienteExistente = await Cliente.findOne(filter);

      if (!clienteExistente) {
        await Cliente.create({
          nombre: c.nombre?.trim() || "Cliente Sin Nombre",
          tipoDocumento: c.tipoDocumento?.toLowerCase() || "cc",
          numeroDocumento: doc,
          telefono: tel,
          correo: c.correo?.trim() || "",
          direccion: c.direccion?.trim() || "",
          totalOrdenes: 1,
        });
      } else {
        let modified = false;
        if (!clienteExistente.correo && c.correo?.trim()) {
          clienteExistente.correo = c.correo.trim();
          modified = true;
        }
        if (!clienteExistente.direccion && c.direccion?.trim()) {
          clienteExistente.direccion = c.direccion.trim();
          modified = true;
        }
        if (modified) {
          await clienteExistente.save();
        }
      }
    }
  } catch (err) {
    console.error("Error en autoSyncClientesFromOrdenes:", err);
  }
}

// ─── GET /api/clientes ───────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    // Sincronización automática de seguridad desde órdenes
    await autoSyncClientesFromOrdenes();

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search")?.trim() ?? "";
    const filtro = searchParams.get("filtro")?.trim() ?? "todos"; // "todos" | "frecuentes" | "activos"
    const page = parseInt(searchParams.get("page") ?? "1", 10);
    const limit = parseInt(searchParams.get("limit") ?? "12", 10);
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    if (search) {
      const regex = { $regex: search, $options: "i" };
      filter.$or = [
        { nombre: regex },
        { numeroDocumento: regex },
        { telefono: regex },
        { correo: regex },
      ];
    }

    if (filtro === "frecuentes") {
      filter.totalOrdenes = { $gt: 1 };
    }

    // Calcular estadísticas
    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    const [totalClientes, frecuentesCount, nuevosMesCount, ordenesActivasClientes] =
      await Promise.all([
        Cliente.countDocuments({}),
        Cliente.countDocuments({ totalOrdenes: { $gt: 1 } }),
        Cliente.countDocuments({ createdAt: { $gte: inicioMes } }),
        Orden.distinct("cliente.telefono", {
          estado: { $in: ["recibido", "en_reparacion", "listo"] },
        }),
      ]);

    const stats = {
      total: totalClientes,
      frecuentes: frecuentesCount,
      activos: ordenesActivasClientes.length,
      nuevosMes: nuevosMesCount,
    };

    // Obtener lista paginada de clientes
    const [clientesRaw, totalFiltered] = await Promise.all([
      Cliente.find(filter)
        .sort({ nombre: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Cliente.countDocuments(filter),
    ]);

    // Para cada cliente, enriquecer con datos de su última orden e imeiSerie de sus equipos desde Ordenes
    const clientes = await Promise.all(
      clientesRaw.map(async (c) => {
        const queryOr: any[] = [];
        if (c.numeroDocumento?.trim()) {
          queryOr.push({ "cliente.numeroDocumento": c.numeroDocumento.trim() });
        }
        if (c.telefono?.trim()) {
          queryOr.push({ "cliente.telefono": c.telefono.trim() });
        }

        if (queryOr.length === 0) {
          return {
            ...c,
            totalEquipos: 0,
            ultimaOrden: null,
          };
        }

        const [ultimaOrden, equiposCountResult] = await Promise.all([
          Orden.findOne({ $or: queryOr })
            .sort({ fechaIngreso: -1 })
            .select("numeroOrden estado fechaIngreso equipo")
            .lean(),
          Orden.distinct("equipo.imeiSerie", { $or: queryOr }),
        ]);

        return {
          ...c,
          totalEquipos: equiposCountResult.filter((e) => Boolean(e)).length || (c.totalOrdenes ? 1 : 0),
          ultimaOrden: ultimaOrden
            ? {
                numeroOrden: ultimaOrden.numeroOrden,
                estado: ultimaOrden.estado,
                fechaIngreso: ultimaOrden.fechaIngreso,
                equipo: `${ultimaOrden.equipo?.marca ?? ""} ${ultimaOrden.equipo?.modelo ?? ""}`.trim(),
              }
            : null,
        };
      })
    );

    return NextResponse.json({
      clientes,
      total: totalFiltered,
      page,
      totalPages: Math.ceil(totalFiltered / limit),
      stats,
    });
  } catch (error) {
    console.error("Error al obtener clientes:", error);
    return NextResponse.json(
      { error: "Error interno al cargar la lista de clientes" },
      { status: 500 }
    );
  }
}

// ─── POST /api/clientes ──────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    if (!body.nombre?.trim() || !body.telefono?.trim()) {
      return NextResponse.json(
        { error: "El nombre y el teléfono son obligatorios" },
        { status: 400 }
      );
    }

    const numeroDocumento = body.numeroDocumento?.trim() || body.documento?.trim() || "";
    const telefono = body.telefono.trim();

    // Verificar si ya existe por documento o teléfono
    const existingFilter: any[] = [{ telefono }];
    if (numeroDocumento) {
      existingFilter.push({ numeroDocumento });
    }

    const clienteExistente = await Cliente.findOne({ $or: existingFilter });
    if (clienteExistente) {
      return NextResponse.json(
        { error: "Ya existe un cliente registrado con ese número de documento o teléfono" },
        { status: 400 }
      );
    }

    const nuevoCliente = await Cliente.create({
      nombre: body.nombre.trim(),
      tipoDocumento: body.tipoDocumento?.toLowerCase() ?? "cc",
      numeroDocumento,
      telefono,
      correo: body.correo?.trim() ?? "",
      direccion: body.direccion?.trim() ?? "",
      totalOrdenes: 0,
    });

    return NextResponse.json(nuevoCliente, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear cliente:", error);
    return NextResponse.json(
      { error: error?.message || "Error interno al crear cliente" },
      { status: 500 }
    );
  }
}
