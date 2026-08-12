import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Movimiento from "@/lib/models/Movimiento";

// ─── GET /api/caja ────────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = req.nextUrl;
    const page  = Math.max(1, parseInt(searchParams.get("page")  ?? "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "10"));
    const tipo      = searchParams.get("tipo");      // ingreso | egreso | null
    const formaPago = searchParams.get("formaPago"); // efectivo | …
    const categoria = searchParams.get("categoria");
    const fecha     = searchParams.get("fecha");     // hoy | semana | mes | null
    const q         = searchParams.get("q");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filtro: Record<string, any> = {};

    if (tipo && tipo !== "todos") filtro.tipo = tipo;
    if (formaPago && formaPago !== "todos") filtro.formaPago = formaPago;
    if (categoria && categoria !== "todos") filtro.categoria = categoria;

    if (fecha && fecha !== "todos") {
      const ahora = new Date();
      let desde: Date | undefined;
      if (fecha === "hoy") {
        desde = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
      } else if (fecha === "semana") {
        desde = new Date(ahora.getTime() - 7 * 86_400_000);
      } else if (fecha === "mes") {
        desde = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
      }
      if (desde) filtro.fecha = { $gte: desde };
    }

    if (q) {
      filtro.$or = [
        { concepto: { $regex: q, $options: "i" } },
        { notas:    { $regex: q, $options: "i" } },
        { usuario:  { $regex: q, $options: "i" } },
        ...(isNaN(Number(q)) ? [] : [{ numeroOrden: Number(q) }]),
      ];
    }

    const skip = (page - 1) * limit;

    const [movimientos, total] = await Promise.all([
      Movimiento.find(filtro).sort({ fecha: -1 }).skip(skip).limit(limit).lean(),
      Movimiento.countDocuments(filtro),
    ]);

    return NextResponse.json({
      movimientos,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("[CAJA GET]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// ─── POST /api/caja ───────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const body = await req.json();
    const { tipo, concepto, monto, formaPago, categoria, usuario, notas, fecha, numeroOrden } = body;

    if (!tipo || !concepto || monto === undefined || !usuario) {
      return NextResponse.json(
        { error: "Faltan campos requeridos: tipo, concepto, monto, usuario" },
        { status: 400 }
      );
    }

    if (monto < 0) {
      return NextResponse.json({ error: "El monto no puede ser negativo" }, { status: 400 });
    }

    const movimiento = await Movimiento.create({
      tipo,
      concepto: concepto.trim(),
      monto: Number(monto),
      formaPago:  formaPago  ?? "efectivo",
      categoria:  categoria  ?? "otro",
      usuario:    usuario.trim(),
      notas:      notas?.trim() ?? undefined,
      fecha:      fecha ? new Date(fecha) : new Date(),
      numeroOrden: numeroOrden ? Number(numeroOrden) : undefined,
    });

    return NextResponse.json(movimiento, { status: 201 });
  } catch (err) {
    console.error("[CAJA POST]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
