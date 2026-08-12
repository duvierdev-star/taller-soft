"use client";

import {
  X,
  Smartphone,
  Headphones,
  Volume2,
  BatteryCharging,
  Wrench,
  Package,
  Boxes,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Barcode,
  Calendar,
  Tag,
  Layers,
} from "lucide-react";
import { CategoriaProducto } from "@/lib/models/Producto";

export interface ProductoItem {
  _id: string;
  nombre: string;
  codigo?: string;
  categoria: CategoriaProducto;
  marca?: string;
  modelo?: string;
  precioCompra: number;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  descripcion?: string;
  estado: "disponible" | "agotado" | "inactivo";
  createdAt?: string;
  updatedAt?: string;
}

interface Props {
  producto: ProductoItem | null;
  onClose: () => void;
}

function getCategoryIcon(cat: CategoriaProducto) {
  switch (cat) {
    case "celulares":
      return Smartphone;
    case "audifonos":
      return Headphones;
    case "parlantes":
      return Volume2;
    case "cargadores":
      return BatteryCharging;
    case "repuestos":
      return Wrench;
    case "accesorios":
      return Package;
    default:
      return Boxes;
  }
}

export default function ProductoDetailModal({ producto, onClose }: Props) {
  if (!producto) return null;

  const IconComponent = getCategoryIcon(producto.categoria);

  const gananciaMonto = Math.max(0, producto.precioVenta - producto.precioCompra);
  const margenPorcentaje =
    producto.precioVenta > 0
      ? ((gananciaMonto / producto.precioVenta) * 100).toFixed(1)
      : "0";

  const isBajoStock = producto.stock > 0 && producto.stock <= producto.stockMinimo;
  const isAgotado = producto.stock <= 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 p-2 rounded-xl transition-colors"
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-4 pr-10">
            <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 shadow-inner">
              <IconComponent size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/20">
                  {producto.categoria}
                </span>
                {producto.codigo && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {producto.codigo}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight leading-tight">
                {producto.nombre}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {producto.marca ? `${producto.marca} ` : ""}
                {producto.modelo ? `(${producto.modelo})` : ""}
              </p>
            </div>
          </div>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* ESTADO Y STOCK */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Boxes size={14} className="text-blue-500" />
                Disponibilidad de Inventario
              </span>

              {isAgotado ? (
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                  Agotado (0 unidades)
                </span>
              ) : isBajoStock ? (
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1">
                  <AlertTriangle size={13} />
                  Stock Bajo ({producto.stock} unidades)
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                  Disponible ({producto.stock} unidades)
                </span>
              )}
            </div>

            {/* Barra visual de nivel de stock */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Stock Actual: <strong>{producto.stock}</strong></span>
                <span>Stock Mínimo: <strong>{producto.stockMinimo}</strong></span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isAgotado
                      ? "bg-red-500 w-0"
                      : isBajoStock
                      ? "bg-amber-500 w-1/3"
                      : "bg-emerald-500 w-full"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* PRECIOS Y MARGEN */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <span className="text-[11px] text-slate-500 block font-medium">Precio Costo</span>
              <span className="text-base font-bold text-slate-700 block mt-0.5">
                ${(producto.precioCompra || 0).toLocaleString("es-CO")}
              </span>
            </div>

            <div className="bg-blue-50/70 p-3.5 rounded-xl border border-blue-100">
              <span className="text-[11px] text-blue-700 block font-semibold">Precio Venta</span>
              <span className="text-base font-extrabold text-blue-800 block mt-0.5">
                ${(producto.precioVenta || 0).toLocaleString("es-CO")}
              </span>
            </div>

            <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-100">
              <span className="text-[11px] text-emerald-700 block font-semibold">Margen (%)</span>
              <span className="text-base font-extrabold text-emerald-800 block mt-0.5 flex items-center gap-1">
                <TrendingUp size={15} />
                {margenPorcentaje}%
              </span>
            </div>
          </div>

          {/* INFORMACIÓN COMPLEMENTARIA */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Tag size={14} className="text-blue-500" />
              Especificaciones del Producto
            </h3>

            <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50/60 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-xs text-slate-500 block">Marca</span>
                <span className="font-medium text-slate-800">{producto.marca || "—"}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Modelo</span>
                <span className="font-medium text-slate-800">{producto.modelo || "—"}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Código / SKU</span>
                <span className="font-mono text-xs font-medium text-slate-800">
                  {producto.codigo || "Autogenerado"}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Categoría</span>
                <span className="font-medium text-slate-800 capitalize">
                  {producto.categoria}
                </span>
              </div>
            </div>

            {producto.descripcion && (
              <div className="pt-2">
                <span className="text-xs text-slate-500 block mb-1">Descripción:</span>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                  {producto.descripcion}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors shadow-xs"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
