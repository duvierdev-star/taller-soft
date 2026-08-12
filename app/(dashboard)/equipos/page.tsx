"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Laptop,
  Search,
  AlertTriangle,
  RefreshCw,
  Smartphone,
  Tablet,
  HardDrive,
  Eye,
  Calendar,
  User,
  Phone,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  Wrench,
  PackageCheck,
  XCircle,
} from "lucide-react";
import EquipoDetailModal, {
  EquipoItem,
} from "@/components/equipos/EquipoDetailModal";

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

function getDeviceIcon(tipo: string) {
  switch (tipo) {
    case "celular":
      return Smartphone;
    case "tablet":
      return Tablet;
    case "pc":
      return Laptop;
    default:
      return HardDrive;
  }
}

export default function EquiposPage() {
  const [equipos, setEquipos] = useState<EquipoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tipoFilter, setTipoFilter] = useState("todos");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal
  const [selectedEquipo, setSelectedEquipo] = useState<EquipoItem | null>(
    null
  );

  // Estadísticas
  const [stats, setStats] = useState({
    total: 0,
    celulares: 0,
    tablets: 0,
    pcs: 0,
    otros: 0,
    enReparacion: 0,
  });

  // Debounce para búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchEquipos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (tipoFilter !== "todos") params.set("tipo", tipoFilter);
      if (estadoFilter !== "todos") params.set("estado", estadoFilter);
      params.set("page", page.toString());
      params.set("limit", "12");

      const res = await fetch(`/api/equipos?${params.toString()}`);
      if (!res.ok) throw new Error(`Error ${res.status}`);

      const data = await res.json();
      setEquipos(data.equipos ?? []);
      setTotalPages(data.totalPages ?? 1);
      setTotalCount(data.total ?? 0);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Error al cargar equipos");
      setEquipos([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, tipoFilter, estadoFilter, page]);

  useEffect(() => {
    fetchEquipos();
  }, [fetchEquipos]);

  const resetFilters = () => {
    setSearch("");
    setTipoFilter("todos");
    setEstadoFilter("todos");
    setPage(1);
  };

  const hasActiveFilters =
    search !== "" || tipoFilter !== "todos" || estadoFilter !== "todos";

  return (
    <div className="p-6 min-h-screen bg-slate-50 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2 tracking-tight">
            <Laptop className="w-6 h-6 text-blue-600" />
            Gestión de Equipos
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Catálogo de dispositivos ingresados al taller y su historial de servicio
          </p>
        </div>
      </div>

      {/* TARJETAS DE ESTADÍSTICAS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Laptop size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Equipos</p>
            <p className="text-xl font-bold text-slate-800">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Smartphone size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Celulares</p>
            <p className="text-xl font-bold text-slate-800">{stats.celulares}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Tablet size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tablets y PCs</p>
            <p className="text-xl font-bold text-slate-800">
              {stats.tablets + stats.pcs}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Wrench size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">En Reparación</p>
            <p className="text-xl font-bold text-amber-700">
              {stats.enReparacion}
            </p>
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
              placeholder="Buscar por IMEI, serie, marca, modelo o cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 h-10 w-full rounded-xl border border-slate-200 bg-white text-sm outline-none hover:border-slate-300 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Tipo */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
              <Filter size={13} className="text-slate-400" />
              <select
                value={tipoFilter}
                onChange={(e) => {
                  setTipoFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent font-medium text-slate-700 outline-none cursor-pointer"
              >
                <option value="todos">Todos los tipos</option>
                <option value="celular">Celulares</option>
                <option value="tablet">Tablets</option>
                <option value="pc">PCs / Laptops</option>
                <option value="otro">Otros</option>
              </select>
            </div>

            {/* Estado de la orden */}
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
                <option value="recibido">Recibido</option>
                <option value="en_reparacion">En reparación</option>
                <option value="listo">Listo</option>
                <option value="entregado">Entregado</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>

            {/* Limpiar filtros */}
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
            onClick={fetchEquipos}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 hover:text-red-900 transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reintentar
          </button>
        </div>
      )}

      {/* TABLA DE EQUIPOS */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-slate-500">
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Dispositivo
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Tipo
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  IMEI / Serie
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Cliente Propietario
                </th>
                <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Último Estado
                </th>
                <th className="px-4 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Mantenimientos
                </th>
                <th className="px-4 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
                      <p className="text-xs text-slate-400">
                        Cargando equipos desde la base de datos…
                      </p>
                    </div>
                  </td>
                </tr>
              ) : equipos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <Laptop className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-700">
                        {hasActiveFilters
                          ? "No se encontraron equipos con los filtros seleccionados."
                          : "No hay equipos registrados en el sistema."}
                      </p>
                      <p className="text-xs text-slate-400">
                        {hasActiveFilters
                          ? "Prueba a cambiar el término de búsqueda o limpia los filtros."
                          : "Los equipos se registran automáticamente cuando creas una orden de servicio."}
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
                equipos.map((item) => {
                  const DeviceIcon = getDeviceIcon(item.tipo);
                  const est = item.ultimaOrden
                    ? ESTADOS_MAP[item.ultimaOrden.estado] || {
                        label: item.ultimaOrden.estado,
                        bgClass: "bg-slate-100 border-slate-200",
                        textClass: "text-slate-700",
                      }
                    : null;

                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* Dispositivo */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                            <DeviceIcon size={18} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">
                              {item.marca} {item.modelo}
                            </p>
                            {item.color && (
                              <p className="text-[11px] text-slate-400">
                                Color: {item.color}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Tipo */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wide">
                          {item.tipo}
                        </span>
                      </td>

                      {/* IMEI / Serie */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {item.imeiSerie ? (
                          <span className="font-mono text-xs text-slate-700 bg-slate-100/70 px-2 py-1 rounded-md border border-slate-200/60">
                            {item.imeiSerie}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Sin registro
                          </span>
                        )}
                      </td>

                      {/* Cliente Propietario */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {item.cliente ? (
                          <div>
                            <p className="font-medium text-slate-700 text-xs flex items-center gap-1">
                              <User size={12} className="text-slate-400" />
                              {item.cliente.nombre}
                            </p>
                            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Phone size={11} className="text-slate-400" />
                              {item.cliente.telefono}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Sin cliente
                          </span>
                        )}
                      </td>

                      {/* Último Estado */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {item.ultimaOrden && est ? (
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${est.bgClass} ${est.textClass}`}
                              >
                                {est.label}
                              </span>
                              <span className="text-xs text-slate-400">
                                #{item.ultimaOrden.numeroOrden}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                              <Calendar size={10} />
                              {new Date(
                                item.ultimaOrden.fechaIngreso
                              ).toLocaleDateString("es-CO", {
                                day: "2-digit",
                                month: "short",
                              })}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      {/* Mantenimientos */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                          {item.totalOrdenes}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedEquipo(item)}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors shadow-xs"
                          title="Ver detalles del equipo"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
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
              {totalCount} equipos en total)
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

      {/* MODAL DE DETALLE */}
      <EquipoDetailModal
        equipo={selectedEquipo}
        onClose={() => setSelectedEquipo(null)}
      />
    </div>
  );
}
