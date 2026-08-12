import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Cliente } from "@/lib/models/Cliente";
import Orden from "@/lib/models/Orden";

// ─── GET /api/clientes/[id] ──────────────────────────────────────────────────
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const cliente = await Cliente.findById(id).lean();
    if (!cliente) {
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      );
    }

    // Buscar órdenes asociadas por documento o por teléfono
    const queryOr: any[] = [];
    if (cliente.numeroDocumento?.trim()) {
      queryOr.push({ "cliente.numeroDocumento": cliente.numeroDocumento.trim() });
    }
    if (cliente.telefono?.trim()) {
      queryOr.push({ "cliente.telefono": cliente.telefono.trim() });
    }

    const ordenes = queryOr.length > 0
      ? await Orden.find({ $or: queryOr })
          .sort({ fechaIngreso: -1 })
          .lean()
      : [];

    // Agrupar equipos únicos traídos por este cliente
    const equiposMap = new Map<string, any>();
    for (const ord of ordenes) {
      if (ord.equipo) {
        const key = ord.equipo.imeiSerie?.trim()
          ? ord.equipo.imeiSerie.trim()
          : `${ord.equipo.marca}-${ord.equipo.modelo}`;
        if (!equiposMap.has(key)) {
          equiposMap.set(key, {
            tipo: ord.equipo.tipo,
            marca: ord.equipo.marca,
            modelo: ord.equipo.modelo,
            imeiSerie: ord.equipo.imeiSerie,
            color: ord.equipo.color,
            ultimaOrden: ord.numeroOrden,
            fechaUltimoIngreso: ord.fechaIngreso,
          });
        }
      }
    }

    const equipos = Array.from(equiposMap.values());

    return NextResponse.json({
      cliente,
      ordenes,
      equipos,
      totalOrdenesCount: ordenes.length,
    });
  } catch (error) {
    console.error("Error al obtener detalle del cliente:", error);
    return NextResponse.json(
      { error: "Error al obtener los datos del cliente" },
      { status: 500 }
    );
  }
}

// ─── PUT /api/clientes/[id] ──────────────────────────────────────────────────
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();

    if (!body.nombre?.trim() || !body.telefono?.trim()) {
      return NextResponse.json(
        { error: "El nombre y el teléfono son obligatorios" },
        { status: 400 }
      );
    }

    const clienteActualizado = await Cliente.findByIdAndUpdate(
      id,
      {
        nombre: body.nombre.trim(),
        tipoDocumento: body.tipoDocumento?.toLowerCase() ?? "cc",
        numeroDocumento: body.numeroDocumento?.trim() ?? "",
        telefono: body.telefono.trim(),
        correo: body.correo?.trim() ?? "",
        direccion: body.direccion?.trim() ?? "",
      },
      { new: true }
    );

    if (!clienteActualizado) {
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(clienteActualizado);
  } catch (error: any) {
    console.error("Error al actualizar cliente:", error);
    return NextResponse.json(
      { error: error?.message || "Error al actualizar el cliente" },
      { status: 500 }
    );
  }
}

// ─── DELETE /api/clientes/[id] ───────────────────────────────────────────────
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const clienteEliminado = await Cliente.findByIdAndDelete(id);
    if (!clienteEliminado) {
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Cliente eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar cliente:", error);
    return NextResponse.json(
      { error: "Error al eliminar el cliente" },
      { status: 500 }
    );
  }
}
