"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Search,
  AlertTriangle,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Phone,
  UserCheck,
  UserPlus,
  Laptop,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import ClienteDetailModal, {
  ClienteItem,
} from "@/components/clientes/ClienteDetailModal";
import ClienteFormModal from "@/components/clientes/ClienteFormModal";

const ESTADOS_MAP: Record<
  string,
  { label: string; bgClass: string; textClass: string }
> = {
  recibido: {
    label: "Recibido",
    bgClass: "bg-blue-50 border-blue-200",
    textClass: "text-blue-700",
  },
  en_reparacion: {
    label: "En Reparación",
    bgClass: "bg-amber-50 border-amber-200",
    textClass: "text-amber-700",
  },
  listo: {
    label: "Listo",
    bgClass: "bg-purple-50 border-purple-200",
    textClass: "text-purple-700",
  },
  entregado: {
    label: "Entregado",
    bgClass: "bg-emerald-50 border-emerald-200",
    textClass: "text-emerald-700",
  },
  cancelado: {
    label: "Cancelado",
    bgClass: "bg-red-50 border-red-200",
    textClass: "text-red-700",
  },
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState<ClienteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros y paginación
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filtro, setFiltro] = useState("todos"); // "todos" | "frecuentes"
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Estadísticas
  const [stats, setStats] = useState({
    total: 0,
    frecuentes: 0,
    activos: 0,
    nuevosMes: 0,
  });

  // Modales
  const [detailClienteId, setDetailClienteId] = useState<string | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [clienteToEdit, setClienteToEdit] = useState<ClienteItem | null>(null);

  // Debounce para búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchClientes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (filtro !== "todos") params.set("filtro", filtro);
      params.set("page", page.toString());
      params.set("limit", "12");

      const res = await fetch(`/api/clientes?${params.toString()}`);
      if (!res.ok) throw new Error(`Error ${res.status}`);

      const data = await res.json();
      setClientes(data.clientes ?? []);
      setTotalPages(data.totalPages ?? 1);
      setTotalCount(data.total ?? 0);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Error al cargar clientes");
      setClientes([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filtro, page]);

  useEffect(() => {
    fetchClientes();
  }, [fetchClientes]);

  // Handler para eliminar cliente
  const handleDelete = async (id: string, nombre: string) => {
    if (!confirm(`¿Eliminar al cliente "${nombre}" de la base de datos?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/clientes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar el cliente");
      await fetchClientes();
    } catch (e) {
      alert("No se pudo eliminar el cliente. Intente de nuevo.");
    }
  };

  const handleOpenCreateModal = () => {
    setClienteToEdit(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (cliente: ClienteItem) => {
    setClienteToEdit(cliente);
    setShowFormModal(true);
  };

  const resetFilters = () => {
    setSearch("");
    setFiltro("todos");
    setPage(1);
  };

  const hasActiveFilters = search !== "" || filtro !== "todos";

  return (
    <div className="p-6 min-h-screen bg-slate-50 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2 tracking-tight">
            <Users className="w-6 h-6 text-blue-600" />
            Gestión de Clientes
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Directorio de clientes registrados y consulta de historial de servicio
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-xs w-fit"
        >
          <Plus className="w-4 h-4" />
          Nuevo cliente
        </button>
      </div>

      {/* TARJETAS DE ESTADÍSTICAS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Clientes</p>
            <p className="text-xl font-bold text-slate-800">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Clientes Frecuentes</p>
            <p className="text-xl font-bold text-slate-800">{stats.frecuentes}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Laptop size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Con Equipos Activos</p>
            <p className="text-xl font-bold text-amber-700">{stats.activos}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <UserPlus size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Nuevos del Mes</p>
            <p className="text-xl font-bold text-purple-700">{stats.nuevosMes}</p>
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
              placeholder="Buscar por nombre, documento, teléfono o correo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 h-10 w-full rounded-xl border border-slate-200 bg-white text-sm outline-none hover:border-slate-300 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
              <Filter size={13} className="text-slate-400" />
              <select
                value={filtro}
                onChange={(e) => {
                  setFiltro(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent font-medium text-slate-700 outline-none cursor-pointer"
              >
                <option value="todos">Todos los clientes</option>
                <option value="frecuentes">Solo frecuentes (&gt; 1 orden)</option>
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
            onClick={fetchClientes}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 hover:text-red-900 transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reintentar
          </button>
        </div>
      )}

      {/* TABLA DE CLIENTES */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-slate-500">
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Cliente
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Documento
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Contacto
                </th>
                <th className="px-4 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Equipos
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Historial de Órdenes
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
                        Cargando lista de clientes…
                      </p>
                    </div>
                  </td>
                </tr>
              ) : clientes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <Users className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-700">
                        {hasActiveFilters
                          ? "No se encontraron clientes para la búsqueda."
                          : "Aún no hay clientes registrados."}
                      </p>
                      <p className="text-xs text-slate-400">
                        {hasActiveFilters
                          ? "Intenta buscar con otros términos o limpia los filtros."
                          : "Haz clic en '+ Nuevo cliente' para registrar el primer cliente."}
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
                clientes.map((c) => {
                  const est = c.ultimaOrden
                    ? ESTADOS_MAP[c.ultimaOrden.estado] || {
                        label: c.ultimaOrden.estado,
                        bgClass: "bg-slate-100 border-slate-200",
                        textClass: "text-slate-700",
                      }
                    : null;

                  return (
                    <tr
                      key={c._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* Cliente */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm shrink-0 border border-blue-200">
                            {c.nombre.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">
                              {c.nombre}
                            </p>
                            {c.direccion && (
                              <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                                {c.direccion}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Documento */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 text-xs font-medium">
                        {c.numeroDocumento ? (
                          <span>
                            <span className="uppercase text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold mr-1">
                              {c.tipoDocumento || "CC"}
                            </span>
                            {c.numeroDocumento}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic font-normal">
                            No registrado
                          </span>
                        )}
                      </td>

                      {/* Contacto */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div>
                          <p className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                            <Phone size={12} className="text-slate-400" />
                            {c.telefono}
                          </p>
                          {c.correo && (
                            <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                              {c.correo}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Equipos */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                          {c.totalEquipos ?? 0}
                        </span>
                      </td>

                      {/* Órdenes */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-slate-700">
                            {c.totalOrdenes ?? 0} orden(es)
                          </span>
                          {c.ultimaOrden && est && (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${est.bgClass} ${est.textClass}`}
                            >
                              {est.label}
                            </span>
                          )}
                        </div>
                        {c.ultimaOrden?.equipo && (
                          <p className="text-[11px] text-slate-400 truncate max-w-[180px] mt-0.5">
                            Último: {c.ultimaOrden.equipo}
                          </p>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailClienteId(c._id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors shadow-xs"
                            title="Ver detalles e historial"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(c)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors shadow-xs"
                            title="Editar información"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c._id, c.nombre)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-100 transition-colors shadow-xs"
                            title="Eliminar cliente"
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
              {totalCount} clientes en total)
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
      {detailClienteId && (
        <ClienteDetailModal
          clienteId={detailClienteId}
          onClose={() => setDetailClienteId(null)}
        />
      )}

      {/* MODAL CREAR / EDITAR */}
      {showFormModal && (
        <ClienteFormModal
          clienteToEdit={clienteToEdit}
          onSuccess={() => fetchClientes()}
          onClose={() => setShowFormModal(false)}
        />
      )}
    </div>
  );
}