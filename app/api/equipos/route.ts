import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Orden from "@/lib/models/Orden";
import { PipelineStage } from "mongoose";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search")?.trim() ?? "";
    const tipo = searchParams.get("tipo")?.trim() ?? "";
    const estado = searchParams.get("estado")?.trim() ?? "";
    const page = parseInt(searchParams.get("page") ?? "1", 10);
    const limit = parseInt(searchParams.get("limit") ?? "12", 10);
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const matchStage: Record<string, any> = {};

    if (tipo && tipo !== "todos") {
      matchStage["equipo.tipo"] = tipo;
    }

    if (estado && estado !== "todos") {
      matchStage.estado = estado;
    }

    if (search) {
      const regex = { $regex: search, $options: "i" };
      matchStage.$or = [
        { "equipo.marca": regex },
        { "equipo.modelo": regex },
        { "equipo.imeiSerie": regex },
        { "cliente.nombre": regex },
        { "cliente.numeroDocumento": regex },
        { "cliente.telefono": regex },
      ];
    }

    // Pipeline para estadísticas generales (sobre todas las órdenes)
    const statsPipeline: PipelineStage[] = [
      {
        $group: {
          _id: {
            $cond: [
              {
                $and: [
                  { $ne: ["$equipo.imeiSerie", null] },
                  { $ne: ["$equipo.imeiSerie", ""] },
                ],
              },
              "$equipo.imeiSerie",
              "$_id",
            ],
          },
          tipo: { $first: "$equipo.tipo" },
          ultimoEstado: { $first: "$estado" },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          celulares: {
            $sum: { $cond: [{ $eq: ["$tipo", "celular"] }, 1, 0] },
          },
          tablets: {
            $sum: { $cond: [{ $eq: ["$tipo", "tablet"] }, 1, 0] },
          },
          pcs: {
            $sum: { $cond: [{ $eq: ["$tipo", "pc"] }, 1, 0] },
          },
          otros: {
            $sum: { $cond: [{ $eq: ["$tipo", "otro"] }, 1, 0] },
          },
          enReparacion: {
            $sum: { $cond: [{ $eq: ["$ultimoEstado", "en_reparacion"] }, 1, 0] },
          },
        },
      },
    ];

    // Pipeline para lista filtrada y agrupada
    const listPipeline: PipelineStage[] = [
      { $sort: { fechaIngreso: -1 } },
      ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
      {
        $group: {
          _id: {
            $cond: [
              {
                $and: [
                  { $ne: ["$equipo.imeiSerie", null] },
                  { $ne: ["$equipo.imeiSerie", ""] },
                ],
              },
              "$equipo.imeiSerie",
              "$_id",
            ],
          },
          tipo: { $first: "$equipo.tipo" },
          marca: { $first: "$equipo.marca" },
          modelo: { $first: "$equipo.modelo" },
          imeiSerie: { $first: "$equipo.imeiSerie" },
          color: { $first: "$equipo.color" },
          accesorios: { $first: "$equipo.accesorios" },
          cliente: { $first: "$cliente" },
          ultimaOrden: {
            $first: {
              _id: "$_id",
              numeroOrden: "$numeroOrden",
              estado: "$estado",
              fechaIngreso: "$fechaIngreso",
              fallaReportada: "$fallaReportada",
              reparacionTrabajo: "$reparacionTrabajo",
              financiero: "$financiero",
            },
          },
          totalOrdenes: { $sum: 1 },
          ordenes: {
            $push: {
              _id: "$_id",
              numeroOrden: "$numeroOrden",
              estado: "$estado",
              fechaIngreso: "$fechaIngreso",
              fallaReportada: "$fallaReportada",
            },
          },
        },
      },
      { $sort: { "ultimaOrden.fechaIngreso": -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: "count" }],
        },
      },
    ];

    const [statsResult, listResult] = await Promise.all([
      Orden.aggregate(statsPipeline),
      Orden.aggregate(listPipeline),
    ]);

    const statsRaw = statsResult[0] ?? {};
    const stats = {
      total: statsRaw.total ?? 0,
      celulares: statsRaw.celulares ?? 0,
      tablets: statsRaw.tablets ?? 0,
      pcs: statsRaw.pcs ?? 0,
      otros: statsRaw.otros ?? 0,
      enReparacion: statsRaw.enReparacion ?? 0,
    };

    const facet = listResult[0] ?? { data: [], totalCount: [] };
    const equipos = facet.data ?? [];
    const filteredTotal = facet.totalCount[0]?.count ?? 0;

    return NextResponse.json({
      equipos,
      total: filteredTotal,
      page,
      totalPages: Math.ceil(filteredTotal / limit),
      stats,
    });
  } catch (error) {
    console.error("Error al obtener equipos:", error);
    return NextResponse.json(
      { error: "Error al cargar la lista de equipos" },
      { status: 500 }
    );
  }
}
