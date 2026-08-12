import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Orden from "@/lib/models/Orden";

type RouteContext = { params: Promise<{ id: string }> };

// ─── GET /api/ordenes/[id] ──────────────────────────────────────────────────
export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const orden = await Orden.findById(id).lean();

    if (!orden) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    return NextResponse.json(orden);
  } catch (error) {
    console.error("Error al obtener orden:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// ─── PUT /api/ordenes/[id] ──────────────────────────────────────────────────
export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();

    // Recalcular financiero si viene en el body
    if (body.financiero) {
      const cotizacion = Number(body.financiero.cotizacion ?? 0);
      const abonado = Number(body.financiero.abonado ?? 0);
      const recargoPct = Number(body.financiero.recargoPorcentaje ?? 0);
      const recargoMonto = (cotizacion * recargoPct) / 100;
      const totalServicio = cotizacion + recargoMonto;
      const saldoPendiente = totalServicio - abonado;

      body.financiero = {
        ...body.financiero,
        recargoMonto,
        totalServicio,
        saldoPendiente,
      };
    }

    const orden = await Orden.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    ).lean();

    if (!orden) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    return NextResponse.json(orden);
  } catch (error) {
    console.error("Error al actualizar orden:", error);
    return NextResponse.json({ error: "Error al actualizar" }, { status: 500 });
  }
}

// ─── DELETE /api/ordenes/[id] ───────────────────────────────────────────────
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const orden = await Orden.findByIdAndDelete(id).lean();

    if (!orden) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    return NextResponse.json({ message: "Orden eliminada correctamente" });
  } catch (error) {
    console.error("Error al eliminar orden:", error);
    return NextResponse.json({ error: "Error al eliminar" }, { status: 500 });
  }
}
