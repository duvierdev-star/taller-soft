"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Boxes,
  Search,
  AlertTriangle,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Filter,
  DollarSign,
  TrendingUp,
  Smartphone,
  Headphones,
  Volume2,
  BatteryCharging,
  Wrench,
  Package,
  ChevronLeft,
  ChevronRight,
  Minus,
  PlusCircle,
} from "lucide-react";
import ProductoDetailModal, {
  ProductoItem,
} from "@/components/inventario/ProductoDetailModal";
import ProductoFormModal from "@/components/inventario/ProductoFormModal";
import { CategoriaProducto } from "@/lib/models/Producto";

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

export default function InventarioPage() {
  const [productos, setProductos] = useState<ProductoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros y paginación
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoriaFilter, setCategoriaFilter] = useState("todas");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Estadísticas
  const [stats, setStats] = useState({
    total: 0,
    valorInventario: 0,
    valorCosto: 0,
    stockBajo: 0,
    agotados: 0,
  });

  // Modales
  const [selectedProducto, setSelectedProducto] = useState<ProductoItem | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [productoToEdit, setProductoToEdit] = useState<ProductoItem | null>(null);

  // Debounce para búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (categoriaFilter !== "todas") params.set("categoria", categoriaFilter);
      if (estadoFilter !== "todos") params.set("estado", estadoFilter);
      params.set("page", page.toString());
      params.set("limit", "12");

      const res = await fetch(`/api/productos?${params.toString()}`);
      if (!res.ok) throw new Error(`Error ${res.status}`);

      const data = await res.json();
      setProductos(data.productos ?? []);
      setTotalPages(data.totalPages ?? 1);
      setTotalCount(data.total ?? 0);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Error al cargar productos");
      setProductos([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, categoriaFilter, estadoFilter, page]);

  useEffect(() => {
    fetchProductos();
  }, [fetchProductos]);

  // Modificar stock rápido (+1 o -1)
  const handleAdjustStock = async (producto: ProductoItem, delta: number) => {
    const nuevoStock = Math.max(0, producto.stock + delta);
    try {
      const res = await fetch(`/api/productos/${producto._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...producto,
          stock: nuevoStock,
        }),
      });

      if (!res.ok) throw new Error("No se pudo actualizar el stock");

      // Actualizar estado local rápido
      setProductos((prev) =>
        prev.map((p) =>
          p._id === producto._id
            ? {
                ...p,
                stock: nuevoStock,
                estado: nuevoStock <= 0 ? "agotado" : "disponible",
              }
            : p
        )
      );
      fetchProductos();
    } catch (e) {
      alert("Error al actualizar el stock en la base de datos");
    }
  };

  // Eliminar producto
  const handleDelete = async (id: string, nombre: string) => {
    if (!confirm(`¿Eliminar el producto "${nombre}" del inventario?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/productos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar el producto");
      await fetchProductos();
    } catch (e) {
      alert("No se pudo eliminar el producto de la base de datos.");
    }
  };

  const handleOpenCreateModal = () => {
    setProductoToEdit(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (producto: ProductoItem) => {
    setProductoToEdit(producto);
    setShowFormModal(true);
  };

  const resetFilters = () => {
    setSearch("");
    setCategoriaFilter("todas");
    setEstadoFilter("todos");
    setPage(1);
  };

  const hasActiveFilters =
    search !== "" || categoriaFilter !== "todas" || estadoFilter !== "todos";

  return (
    <div className="p-6 min-h-screen bg-slate-50 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2 tracking-tight">
            <Boxes className="w-6 h-6 text-blue-600" />
            Gestión de Inventario (Productos)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Control de productos para la venta en el local (celulares, accesorios, parlantes, cargadores, etc.)
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-xs w-fit"
        >
          <Plus className="w-4 h-4" />
          Nuevo producto
        </button>
      </div>

      {/* TARJETAS DE ESTADÍSTICAS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Boxes size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Productos</p>
            <p className="text-xl font-bold text-slate-800">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Valor Inventario</p>
            <p className="text-xl font-bold text-slate-800">
              ${stats.valorInventario.toLocaleString("es-CO")}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Stock Bajo</p>
            <p className="text-xl font-bold text-amber-700">{stats.stockBajo}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <Boxes size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Agotados</p>
            <p className="text-xl font-bold text-red-700">{stats.agotados}</p>
          </div>
        </div>
      </div>

      {/* BARRA DE BÚSQUEDA Y FILTROS */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Campo de búsqueda */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar producto por nombre, SKU, marca..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 h-10 w-full rounded-xl border border-slate-200 bg-white text-sm outline-none hover:border-slate-300 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Categoría */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
              <Filter size={13} className="text-slate-400" />
              <select
                value={categoriaFilter}
                onChange={(e) => {
                  setCategoriaFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent font-medium text-slate-700 outline-none cursor-pointer capitalize"
              >
                <option value="todas">Todas las categorías</option>
                <option value="celulares">Celulares</option>
                <option value="accesorios">Accesorios</option>
                <option value="cargadores">Cargadores y Cables</option>
                <option value="audifonos">Audífonos</option>
                <option value="parlantes">Parlantes</option>
                <option value="repuestos">Repuestos</option>
                <option value="otro">Otros</option>
              </select>
            </div>

            {/* Estado */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
              <select
                value={estadoFilter}
                onChange={(e) => {
                  setEstadoFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent font-medium text-slate-700 outline-none cursor-pointer"
              >
                <option value="todos">Todos los estados</option>
                <option value="disponible">Disponibles</option>
                <option value="bajo_stock">Stock bajo</option>
                <option value="agotado">Agotados</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-blue-600 hover:text-blue-800 px-2 py-1 transition-colors"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
          <button
            type="button"
            onClick={fetchProductos}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 hover:text-red-900 transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reintentar
          </button>
        </div>
      )}

      {/* TABLA DE PRODUCTOS */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-slate-500">
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Producto
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Categoría
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Código / SKU
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Precios & Margen
                </th>
                <th className="px-4 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Stock Disponible
                </th>
                <th className="px-4 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
                      <p className="text-xs text-slate-400">
                        Cargando inventario desde MongoDB…
                      </p>
                    </div>
                  </td>
                </tr>
              ) : productos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <Boxes className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-700">
                        {hasActiveFilters
                          ? "No se encontraron productos para la búsqueda."
                          : "Aún no hay productos guardados en inventario."}
                      </p>
                      <p className="text-xs text-slate-400">
                        {hasActiveFilters
                          ? "Intenta modificar los filtros o el término de búsqueda."
                          : "Haz clic en '+ Nuevo producto' para agregar celulares, cargadores, audífonos o accesorios al local."}
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          Limpiar todos los filtros
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                productos.map((p) => {
                  const CategoryIcon = getCategoryIcon(p.categoria);
                  const isAgotado = p.stock <= 0;
                  const isBajo = p.stock > 0 && p.stock <= p.stockMinimo;

                  const profitMonto = Math.max(0, p.precioVenta - p.precioCompra);
                  const profitPct =
                    p.precioVenta > 0
                      ? ((profitMonto / p.precioVenta) * 100).toFixed(0)
                      : "0";

                  return (
                    <tr
                      key={p._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* Producto */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                            <CategoryIcon size={18} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">
                              {p.nombre}
                            </p>
                            {(p.marca || p.modelo) && (
                              <p className="text-[11px] text-slate-400">
                                {p.marca} {p.modelo}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Categoría */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 capitalize">
                          {p.categoria}
                        </span>
                      </td>

                      {/* Código SKU */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {p.codigo ? (
                          <span className="font-mono text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {p.codigo}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Sin código
                          </span>
                        )}
                      </td>

                      {/* Precios & Margen */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div>
                          <p className="font-bold text-slate-800 text-xs">
                            ${(p.precioVenta || 0).toLocaleString("es-CO")}
                          </p>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            Costo: ${(p.precioCompra || 0).toLocaleString("es-CO")}
                            <span className="text-emerald-600 font-semibold">
                              (+{profitPct}%)
                            </span>
                          </p>
                        </div>
                      </td>

                      {/* Stock & Ajuste Rápido */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(p, -1)}
                            disabled={p.stock <= 0}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 flex items-center justify-center transition-colors"
                            title="Restar 1 unidad"
                          >
                            <Minus size={12} />
                          </button>

                          <span
                            className={`min-w-[40px] px-2 py-1 rounded-lg text-xs font-extrabold border text-center ${
                              isAgotado
                                ? "bg-red-50 text-red-700 border-red-200"
                                : isBajo
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            {p.stock} un.
                          </span>

                          <button
                            type="button"
                            onClick={() => handleAdjustStock(p, 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                            title="Sumar 1 unidad"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>

                      {/* Acciones */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedProducto(p)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors shadow-xs"
                            title="Ver detalles del producto"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(p)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors shadow-xs"
                            title="Editar producto"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p._id, p.nombre)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-100 transition-colors shadow-xs"
                            title="Eliminar producto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINACIÓN */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Mostrando página <strong className="text-slate-700">{page}</strong>{" "}
              de <strong className="text-slate-700">{totalPages}</strong> (
              {totalCount} productos en total)
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Página anterior"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Página siguiente"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL DETALLE */}
      <ProductoDetailModal
        producto={selectedProducto}
        onClose={() => setSelectedProducto(null)}
      />

      {/* MODAL CREAR / EDITAR */}
      {showFormModal && (
        <ProductoFormModal
          productoToEdit={productoToEdit}
          onSuccess={() => fetchProductos()}
          onClose={() => setShowFormModal(false)}
        />
      )}
    </div>
  );
}
