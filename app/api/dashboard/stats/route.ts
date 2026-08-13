import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Orden from "@/lib/models/Orden";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();

    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    const inicioMesAnterior = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1);

    const [
      totalMes,
      enReparacion,
      entregadas,
      recibidas,
      listas,
      canceladas,
      ingresosMes,
      ingresosAnterior,
      ordenesRecientes,
    ] = await Promise.all([
      Orden.countDocuments({ fechaIngreso: { $gte: inicioMes } }),
      Orden.countDocuments({ estado: "en_reparacion" }),
      Orden.countDocuments({ estado: "entregado", fechaEntregaReal: { $gte: inicioMes } }),
      Orden.countDocuments({ estado: "recibido" }),
      Orden.countDocuments({ estado: "listo" }),
      Orden.countDocuments({ estado: "cancelado", fechaIngreso: { $gte: inicioMes } }),
      Orden.aggregate([
        { $match: { fechaIngreso: { $gte: inicioMes }, estado: { $ne: "cancelado" } } },
        { $group: { _id: null, total: { $sum: "$financiero.totalServicio" } } },
      ]),
      Orden.aggregate([
        {
          $match: {
            fechaIngreso: { $gte: inicioMesAnterior, $lt: inicioMes },
            estado: { $ne: "cancelado" },
          },
        },
        { $group: { _id: null, total: { $sum: "$financiero.totalServicio" } } },
      ]),
      Orden.find()
        .sort({ fechaIngreso: -1 })
        .limit(5)
        .select("numeroOrden cliente equipo estado fechaIngreso financiero")
        .lean(),
    ]);

    const ingresosActual = ingresosMes[0]?.total ?? 0;
    const ingresosAnt = ingresosAnterior[0]?.total ?? 0;
    const varIngresos =
      ingresosAnt > 0
        ? (((ingresosActual - ingresosAnt) / ingresosAnt) * 100).toFixed(1)
        : null;

    return NextResponse.json({
      stats: {
        totalMes,
        enReparacion,
        entregadas,
        recibidas,
        listas,
        canceladas,
        ingresosMes: ingresosActual,
        variacionIngresos: varIngresos,
      },
      estadosDistribucion: [
        { estado: "Recibido", cantidad: recibidas, color: "#3b82f6" },
        { estado: "En reparación", cantidad: enReparacion, color: "#f59e0b" },
        { estado: "Listo", cantidad: listas, color: "#8b5cf6" },
        { estado: "Entregado", cantidad: entregadas, color: "#10b981" },
        { estado: "Cancelado", cantidad: canceladas, color: "#ef4444" },
      ],
      ordenesRecientes,
    });
  } catch (error: any) {
    console.error("Error al obtener estadísticas del dashboard:", error);
    return NextResponse.json(
      {
        error: "Error interno al conectar con la base de datos",
        details: error?.message || "Detalles no disponibles",
      },
      { status: 500 }
    );
  }
}

