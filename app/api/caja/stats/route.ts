import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Movimiento from "@/lib/models/Movimiento";

export const dynamic = "force-dynamic";

// ─── GET /api/caja/stats ──────────────────────────────────────────────────────
export async function GET() {
  try {
    await connectToDatabase();

    const ahora   = new Date();
    const inicioDia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    // Agregación única para obtener todos los totales de una sola query
    const [resHoy, resMes] = await Promise.all([
      // Totales del día
      Movimiento.aggregate([
        { $match: { fecha: { $gte: inicioDia } } },
        {
          $group: {
            _id: "$tipo",
            total: { $sum: "$monto" },
            cantidad: { $sum: 1 },
          },
        },
      ]),
      // Totales del mes
      Movimiento.aggregate([
        { $match: { fecha: { $gte: inicioMes } } },
        {
          $group: {
            _id: "$tipo",
            total: { $sum: "$monto" },
            cantidad: { $sum: 1 },
          },
        },
      ]),
    ]);

    const parse = (res: { _id: string; total: number; cantidad: number }[]) => ({
      ingresos: res.find((r) => r._id === "ingreso")?.total ?? 0,
      egresos:  res.find((r) => r._id === "egreso")?.total  ?? 0,
      cantIngresos: res.find((r) => r._id === "ingreso")?.cantidad ?? 0,
      cantEgresos:  res.find((r) => r._id === "egreso")?.cantidad  ?? 0,
    });

    const hoy = parse(resHoy);
    const mes  = parse(resMes);

    // Distribución por forma de pago (mes actual)
    const distFormaPago = await Movimiento.aggregate([
      { $match: { fecha: { $gte: inicioMes }, tipo: "ingreso" } },
      { $group: { _id: "$formaPago", total: { $sum: "$monto" } } },
      { $sort: { total: -1 } },
    ]);

    // Distribución por categoría (mes actual, egresos)
    const distCategoria = await Movimiento.aggregate([
      { $match: { fecha: { $gte: inicioMes }, tipo: "egreso" } },
      { $group: { _id: "$categoria", total: { $sum: "$monto" } } },
      { $sort: { total: -1 } },
    ]);

    return NextResponse.json({
      hoy: {
        ingresos: hoy.ingresos,
        egresos:  hoy.egresos,
        saldo:    hoy.ingresos - hoy.egresos,
        cantIngresos: hoy.cantIngresos,
        cantEgresos:  hoy.cantEgresos,
      },
      mes: {
        ingresos: mes.ingresos,
        egresos:  mes.egresos,
        saldo:    mes.ingresos - mes.egresos,
        cantIngresos: mes.cantIngresos,
        cantEgresos:  mes.cantEgresos,
      },
      distFormaPago: distFormaPago.map((d) => ({ nombre: d._id, total: d.total })),
      distCategoria: distCategoria.map((d) => ({ nombre: d._id, total: d.total })),
    });
  } catch (err) {
    console.error("[CAJA STATS]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
