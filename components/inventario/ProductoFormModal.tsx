"use client";

import { useEffect, useState } from "react";
import { X, PackagePlus, Save, AlertTriangle, RefreshCw, TrendingUp } from "lucide-react";
import { ProductoItem } from "./ProductoDetailModal";
import { CategoriaProducto } from "@/lib/models/Producto";

interface Props {
  productoToEdit?: ProductoItem | null;
  onSuccess: () => void;
  onClose: () => void;
}

const CATEGORIAS: { value: CategoriaProducto; label: string }[] = [
  { value: "celulares", label: "Celulares" },
  { value: "accesorios", label: "Accesorios (Fundas, Micas, etc.)" },
  { value: "cargadores", label: "Cargadores y Cables" },
  { value: "audifonos", label: "Audífonos y Manos Libres" },
  { value: "parlantes", label: "Parlantes y Audio" },
  { value: "repuestos", label: "Repuestos y Piezas" },
  { value: "otro", label: "Otro Producto" },
];

export default function ProductoFormModal({
  productoToEdit,
  onSuccess,
  onClose,
}: Props) {
  const isEditing = Boolean(productoToEdit);

  const [nombre, setNombre] = useState("");
  const [codigo, setCodigo] = useState("");
  const [categoria, setCategoria] = useState<CategoriaProducto>("accesorios");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [precioCompra, setPrecioCompra] = useState<number | string>("");
  const [precioVenta, setPrecioVenta] = useState<number | string>("");
  const [stock, setStock] = useState<number | string>("1");
  const [stockMinimo, setStockMinimo] = useState<number | string>("3");
  const [descripcion, setDescripcion] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (productoToEdit) {
      setNombre(productoToEdit.nombre || "");
      setCodigo(productoToEdit.codigo || "");
      setCategoria(productoToEdit.categoria || "accesorios");
      setMarca(productoToEdit.marca || "");
      setModelo(productoToEdit.modelo || "");
      setPrecioCompra(productoToEdit.precioCompra ?? 0);
      setPrecioVenta(productoToEdit.precioVenta ?? 0);
      setStock(productoToEdit.stock ?? 0);
      setStockMinimo(productoToEdit.stockMinimo ?? 3);
      setDescripcion(productoToEdit.descripcion || "");
    } else {
      setNombre("");
      setCodigo("");
      setCategoria("accesorios");
      setMarca("");
      setModelo("");
      setPrecioCompra("");
      setPrecioVenta("");
      setStock("1");
      setStockMinimo("3");
      setDescripcion("");
    }
  }, [productoToEdit]);

  // Cálculo en tiempo real del margen de ganancia
  const costNum = Number(precioCompra) || 0;
  const sellNum = Number(precioVenta) || 0;
  const profitMonto = Math.max(0, sellNum - costNum);
  const profitPct = sellNum > 0 ? ((profitMonto / sellNum) * 100).toFixed(1) : "0";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError("El nombre del producto es obligatorio");
      return;
    }
    if (sellNum <= 0) {
      setError("El precio de venta debe ser mayor a 0");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const url = isEditing
        ? `/api/productos/${productoToEdit!._id}`
        : "/api/productos";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          codigo: codigo.trim(),
          categoria,
          marca: marca.trim(),
          modelo: modelo.trim(),
          precioCompra: costNum,
          precioVenta: sellNum,
          stock: Number(stock) || 0,
          stockMinimo: Number(stockMinimo) || 3,
          descripcion: descripcion.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al guardar el producto");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Error al conectar con la base de datos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <PackagePlus size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">
                {isEditing ? "Editar Producto" : "Nuevo Producto en Inventario"}
              </h2>
              <p className="text-xs text-slate-400">
                Se guardará en la colección <code className="text-blue-300">productos</code> de la base de datos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-xl transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs flex items-center gap-2">
              <AlertTriangle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Nombre del producto */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre del Producto <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Cargador Rápido Type-C 25W"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Categoría & Código */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Categoría <span className="text-red-500">*</span>
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaProducto)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer transition-colors"
              >
                {CATEGORIAS.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Código / SKU (opcional)
              </label>
              <input
                type="text"
                placeholder="Ej. ACC-00100"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Marca & Modelo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Marca
              </label>
              <input
                type="text"
                placeholder="Ej. Samsung, Apple"
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Modelo / Compatibilidad
              </label>
              <input
                type="text"
                placeholder="Ej. Galaxy S21 / Universal"
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Precios: Compra & Venta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Precio de Compra ($ costo)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={precioCompra}
                onChange={(e) => setPrecioCompra(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Precio de Venta ($ público) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                placeholder="0"
                value={precioVenta}
                onChange={(e) => setPrecioVenta(e.target.value)}
                className="w-full h-10 px-3 text-sm font-bold text-slate-800 rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Banner de estimación de margen */}
          {sellNum > 0 && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-800">
              <span className="flex items-center gap-1.5 font-medium">
                <TrendingUp size={14} className="text-emerald-600" />
                Ganancia estimada por unidad:
              </span>
              <span className="font-bold">
                ${profitMonto.toLocaleString("es-CO")} ({profitPct}%)
              </span>
            </div>
          )}

          {/* Stock Actual & Stock Mínimo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stock Inicial / Actual <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stock Mínimo (Alerta)
              </label>
              <input
                type="number"
                min="0"
                value={stockMinimo}
                onChange={(e) => setStockMinimo(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Descripción Corta (opcional)
            </label>
            <textarea
              rows={2}
              placeholder="Detalles sobre características, garantía o compatibilidad..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full p-3 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* FOOTER ACCIONES */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors"
            >
              {loading ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Guardando en BD…
                </>
              ) : (
                <>
                  <Save size={14} />
                  {isEditing ? "Actualizar Producto" : "Guardar Producto"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
