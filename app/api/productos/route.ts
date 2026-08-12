import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Producto from "@/lib/models/Producto";

// ─── GET /api/productos ──────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search")?.trim() ?? "";
    const categoria = searchParams.get("categoria")?.trim() ?? "todas";
    const estado = searchParams.get("estado")?.trim() ?? "todos";
    const page = parseInt(searchParams.get("page") ?? "1", 10);
    const limit = parseInt(searchParams.get("limit") ?? "12", 10);
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    if (categoria && categoria !== "todas") {
      filter.categoria = categoria;
    }

    if (estado && estado !== "todos") {
      if (estado === "bajo_stock") {
        filter.$expr = { $lte: ["$stock", "$stockMinimo"] };
      } else {
        filter.estado = estado;
      }
    }

    if (search) {
      const regex = { $regex: search, $options: "i" };
      filter.$or = [
        { nombre: regex },
        { codigo: regex },
        { marca: regex },
        { modelo: regex },
      ];
    }

    // Pipeline para calcular estadísticas del inventario
    const statsPipeline = [
      {
        $group: {
          _id: null,
          totalProductos: { $sum: 1 },
          valorInventario: {
            $sum: { $multiply: ["$stock", "$precioVenta"] },
          },
          valorCosto: {
            $sum: { $multiply: ["$stock", "$precioCompra"] },
          },
          stockBajoCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lte: ["$stock", "$stockMinimo"] },
                    { $gt: ["$stock", 0] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          agotadosCount: {
            $sum: { $cond: [{ $lte: ["$stock", 0] }, 1, 0] },
          },
        },
      },
    ];

    const [statsResult, productosRaw, totalFiltered] = await Promise.all([
      Producto.aggregate(statsPipeline),
      Producto.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Producto.countDocuments(filter),
    ]);

    const statsRaw = statsResult[0] ?? {};
    const stats = {
      total: statsRaw.totalProductos ?? 0,
      valorInventario: statsRaw.valorInventario ?? 0,
      valorCosto: statsRaw.valorCosto ?? 0,
      stockBajo: statsRaw.stockBajoCount ?? 0,
      agotados: statsRaw.agotadosCount ?? 0,
    };

    return NextResponse.json({
      productos: productosRaw,
      total: totalFiltered,
      page,
      totalPages: Math.ceil(totalFiltered / limit),
      stats,
    });
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return NextResponse.json(
      { error: "Error interno al cargar el inventario" },
      { status: 500 }
    );
  }
}

// ─── POST /api/productos ─────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    if (!body.nombre?.trim() || body.precioVenta === undefined) {
      return NextResponse.json(
        { error: "El nombre y el precio de venta son obligatorios" },
        { status: 400 }
      );
    }

    const stock = Number(body.stock ?? 0);
    const stockMinimo = Number(body.stockMinimo ?? 3);
    let estado = body.estado ?? "disponible";
    if (stock <= 0) estado = "agotado";

    // Autogenerar código SKU si no fue provisto
    let codigo = body.codigo?.trim();
    if (!codigo) {
      const count = await Producto.countDocuments({});
      const prefix = (body.categoria || "PRD").substring(0, 3).toUpperCase();
      codigo = `${prefix}-${String(count + 1001).padStart(5, "0")}`;
    }

    const nuevoProducto = await Producto.create({
      nombre: body.nombre.trim(),
      codigo,
      categoria: body.categoria ?? "accesorios",
      marca: body.marca?.trim() ?? "",
      modelo: body.modelo?.trim() ?? "",
      precioCompra: Number(body.precioCompra ?? 0),
      precioVenta: Number(body.precioVenta ?? 0),
      stock,
      stockMinimo,
      descripcion: body.descripcion?.trim() ?? "",
      estado,
    });

    return NextResponse.json(nuevoProducto, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear producto:", error);
    return NextResponse.json(
      { error: error?.message || "Error al guardar el producto en inventario" },
      { status: 500 }
    );
  }
}
