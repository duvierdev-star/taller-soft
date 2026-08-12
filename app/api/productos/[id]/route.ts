import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Producto from "@/lib/models/Producto";

// ─── GET /api/productos/[id] ─────────────────────────────────────────────────
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const producto = await Producto.findById(id).lean();
    if (!producto) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(producto);
  } catch (error) {
    console.error("Error al obtener detalle de producto:", error);
    return NextResponse.json(
      { error: "Error al obtener la información del producto" },
      { status: 500 }
    );
  }
}

// ─── PUT /api/productos/[id] ─────────────────────────────────────────────────
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();

    if (!body.nombre?.trim() || body.precioVenta === undefined) {
      return NextResponse.json(
        { error: "El nombre y el precio de venta son obligatorios" },
        { status: 400 }
      );
    }

    const stock = Number(body.stock ?? 0);
    let estado = body.estado ?? "disponible";
    if (stock <= 0) estado = "agotado";

    const productoActualizado = await Producto.findByIdAndUpdate(
      id,
      {
        nombre: body.nombre.trim(),
        codigo: body.codigo?.trim(),
        categoria: body.categoria,
        marca: body.marca?.trim() ?? "",
        modelo: body.modelo?.trim() ?? "",
        precioCompra: Number(body.precioCompra ?? 0),
        precioVenta: Number(body.precioVenta ?? 0),
        stock,
        stockMinimo: Number(body.stockMinimo ?? 3),
        descripcion: body.descripcion?.trim() ?? "",
        estado,
      },
      { new: true, runValidators: true }
    );

    if (!productoActualizado) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(productoActualizado);
  } catch (error: any) {
    console.error("Error al actualizar producto:", error);
    return NextResponse.json(
      { error: error?.message || "Error al actualizar el producto" },
      { status: 500 }
    );
  }
}

// ─── DELETE /api/productos/[id] ──────────────────────────────────────────────
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const productoEliminado = await Producto.findByIdAndDelete(id);
    if (!productoEliminado) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Producto eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return NextResponse.json(
      { error: "Error al eliminar el producto de inventario" },
      { status: 500 }
    );
  }
}
