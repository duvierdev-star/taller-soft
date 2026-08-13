import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Orden from "@/lib/models/Orden";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();

    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    const [total, pendientes, enReparacion, listas, entregadas, tecnicos] =
      await Promise.all([
        Orden.countDocuments(),
        Orden.countDocuments({ estado: "recibido" }),
        Orden.countDocuments({ estado: "en_reparacion" }),
        Orden.countDocuments({ estado: "listo" }),
        Orden.countDocuments({
          estado: "entregado",
          fechaEntregaReal: { $gte: inicioMes },
        }),
        Orden.distinct("tecnico", { tecnico: { $nin: [null, ""] } }),
      ]);

    return NextResponse.json({
      total,
      pendientes,
      enReparacion,
      listas,
      entregadas,
      tecnicos: tecnicos.filter(Boolean),
    });
  } catch (error) {
    console.error("Error al obtener stats de órdenes:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
