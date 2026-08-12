import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Orden from '@/lib/models/Orden';
import { upsertClienteFromOrden } from '@/lib/services/clienteService';

// ─── GET /api/ordenes ───────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = request.nextUrl;
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "10");
    const estado = searchParams.get("estado");
    const busqueda = searchParams.get("q");
    const tecnico = searchParams.get("tecnico");
    const fecha = searchParams.get("fecha");

    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filtro: Record<string, any> = {};

    if (estado && estado !== "todos") {
      filtro.estado = estado;
    }

    if (tecnico && tecnico !== "todos") {
      filtro.tecnico = tecnico;
    }

    if (fecha && fecha !== "todas") {
      const ahora = new Date();
      let desde: Date | undefined;

      if (fecha === "hoy") {
        desde = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
      } else if (fecha === "semana") {
        desde = new Date(ahora.getTime() - 7 * 86400000);
      } else if (fecha === "mes") {
        desde = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
      }

      if (desde) {
        filtro.fechaIngreso = { $gte: desde };
      }
    }

    if (busqueda) {
      filtro.$or = [
        { "cliente.nombre": { $regex: busqueda, $options: "i" } },
        { "cliente.numeroDocumento": { $regex: busqueda, $options: "i" } },
        { "cliente.telefono": { $regex: busqueda, $options: "i" } },
        { "equipo.imeiSerie": { $regex: busqueda, $options: "i" } },
        ...(isNaN(Number(busqueda)) ? [] : [{ numeroOrden: Number(busqueda) }]),
      ];
    }

    const [ordenes, total] = await Promise.all([
      Orden.find(filtro)
        .sort({ fechaIngreso: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Orden.countDocuments(filtro),
    ]);

    return NextResponse.json({
      ordenes,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error al obtener órdenes:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

// ─── POST /api/ordenes ──────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();

    // Generar número de orden automático
    const ultimaOrden = await Orden.findOne().sort({ numeroOrden: -1 }).lean();
    const nuevoNumero = ultimaOrden ? (ultimaOrden.numeroOrden ?? 0) + 1 : 1;

    // Calcular financiero
    const cotizacion = Number(body.financiero?.cotizacion ?? 0);
    const abonado = Number(body.financiero?.abonado ?? 0);
    const recargoPct = Number(body.financiero?.recargoPorcentaje ?? 0);
    const recargoMonto = (cotizacion * recargoPct) / 100;
    const totalServicio = cotizacion + recargoMonto;
    const saldoPendiente = totalServicio - abonado;

    const clienteData = body.cliente
      ? {
          ...body.cliente,
          tipoDocumento: body.cliente.tipoDocumento
            ? String(body.cliente.tipoDocumento).toLowerCase()
            : "cc",
        }
      : undefined;

    if (clienteData?.nombre && clienteData?.telefono) {
      await upsertClienteFromOrden(clienteData);
    }

    const nuevaOrden = await Orden.create({
      ...body,
      numeroOrden: nuevoNumero,
      cliente: clienteData,
      financiero: {
        ...body.financiero,
        recargoMonto,
        totalServicio,
        saldoPendiente,
      },
    });

    return NextResponse.json(nuevaOrden, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear orden:", error);
    return NextResponse.json(
      { error: error?.message || "Error al crear la orden" },
      { status: 500 }
    );
  }
}
