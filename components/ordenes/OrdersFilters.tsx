"use client";

import Link from "next/link";
import { Search, Plus, X, ChevronDown } from "lucide-react";

interface OrdersFiltersProps {
  search: string;
  estado: string;
  fecha: string;
  tecnico: string;
  tecnicos: string[];
  onSearchChange: (value: string) => void;
  onEstadoChange: (value: string) => void;
  onFechaChange: (value: string) => void;
  onTecnicoChange: (value: string) => void;
  onClear: () => void;
}

const selectClass =
  "h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 outline-none appearance-none cursor-pointer hover:border-slate-300 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 focus-visible:outline-none transition-colors";

function FilterSelect({
  value,
  onChange,
  ariaLabel,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className={selectClass}
      >
        {children}
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  );
}

export default function OrdersFilters({
  search,
  estado,
  fecha,
  tecnico,
  tecnicos,
  onSearchChange,
  onEstadoChange,
  onFechaChange,
  onTecnicoChange,
  onClear,
}: OrdersFiltersProps) {
  const activeFiltersCount = [
    !!search,
    estado !== "todos",
    fecha !== "todas",
    tecnico !== "todos",
  ].filter(Boolean).length;
  const hasFilters = activeFiltersCount > 0;

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por Nº orden, cliente, teléfono, equipo, IMEI..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Buscar órdenes"
            className="w-full h-10 pl-9 pr-9 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 outline-none hover:border-slate-300 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Borrar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <Link
          href="/ordenes/nueva"
          className="inline-flex items-center justify-center gap-2 h-10 px-5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" />
          Nueva Orden
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect
          value={estado}
          onChange={onEstadoChange}
          ariaLabel="Filtrar por estado"
        >
          <option value="todos">Estado: Todos</option>
          <option value="recibido">Pendiente</option>
          <option value="en_reparacion">En reparación</option>
          <option value="listo">Listo</option>
          <option value="entregado">Entregado</option>
          <option value="cancelado">Cancelado</option>
        </FilterSelect>

        <FilterSelect
          value={fecha}
          onChange={onFechaChange}
          ariaLabel="Filtrar por fecha"
        >
          <option value="todas">Fecha: Todas</option>
          <option value="hoy">Hoy</option>
          <option value="semana">Esta semana</option>
          <option value="mes">Este mes</option>
        </FilterSelect>

        <FilterSelect
          value={tecnico}
          onChange={onTecnicoChange}
          ariaLabel="Filtrar por técnico"
        >
          <option value="todos">Técnico: Todos</option>
          {tecnicos.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </FilterSelect>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
          >
            <X className="w-3.5 h-3.5" />
            Limpiar filtros
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">
              {activeFiltersCount}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
