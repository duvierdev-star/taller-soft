"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Search,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface MovimientoItem {
  _id: string;
  tipo: "ingreso" | "egreso";
  concepto: string;
  monto: number;
  formaPago: string;
  categoria: string;
  usuario: string;
  notas?: string;
  fecha: string;
  numeroOrden?: number;
}

interface CajaStats {
  hoy: {
    ingresos: number;
    egresos: number;
    saldo: number;
    cantIngresos: number;
    cantEgresos: number;
  };
  mes: {
    ingresos: number;
    egresos: number;
    saldo: number;
    cantIngresos: number;
    cantEgresos: number;
  };
  distFormaPago: { nombre: string; total: number }[];
  distCategoria: { nombre: string; total: number }[];
}

export default function CajaPage() {
  const [movimientos, setMovimientos] = useState<MovimientoItem[]>([]);
  const [stats, setStats] = useState<CajaStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [tipoFilter, setTipoFilter] = useState("todos");
  const [formaPagoFilter, setFormaPagoFilter] = useState("todos");
  const [fechaFilter, setFechaFilter] = useState("todos");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMovimientos, setTotalMovimientos] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    tipo: "ingreso",
    concepto: "",
    monto: "",
    formaPago: "efectivo",
    categoria: "general",
    usuario: "Administrador",
    notas: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchCajaData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "15",
        tipo: tipoFilter,
        formaPago: formaPagoFilter,
        fecha: fechaFilter,
        ...(search ? { q: search } : {}),
      });

      const [resMovs, resStats] = await Promise.all([
        fetch(`/api/caja?${params.toString()}`),
        fetch("/api/caja/stats"),
      ]);

      if (!resMovs.ok || !resStats.ok) throw new Error("Error al cargar datos de caja");

      const dataMovs = await resMovs.json();
      const dataStats = await resStats.json();

      setMovimientos(dataMovs.movimientos || []);
      setTotalPages(dataMovs.totalPages || 1);
      setTotalMovimientos(dataMovs.total || 0);
      setStats(dataStats);
    } catch (e) {
      console.error("Error fetching caja:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, tipoFilter, formaPagoFilter, fechaFilter, search]);

  useEffect(() => {
    fetchCajaData();
  }, [fetchCajaData]);

  const handleCreateMovimiento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.concepto || !formData.monto) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/caja", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          monto: Number(formData.monto),
        }),
      });
      if (!res.ok) throw new Error("Error al guardar movimiento");
      setShowModal(false);
      setFormData({
        tipo: "ingreso",
        concepto: "",
        monto: "",
        formaPago: "efectivo",
        categoria: "general",
        usuario: "Administrador",
        notas: "",
      });
      fetchCajaData();
    } catch (err) {
      alert("Error al registrar movimiento");
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2.5">
            <Wallet className="w-7 h-7 text-blue-600" />
            Flujo de Caja
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Control de ingresos, egresos y movimientos diarios
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nuevo Movimiento
        </button>
      </div>

      {/* KPI Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Saldo Hoy</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.hoy.saldo)}</p>
            <p className="text-xs text-slate-400 mt-1">Ingresos - Egresos del día</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Ingresos Hoy</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.hoy.ingresos)}</p>
            <p className="text-xs text-slate-400 mt-1">{stats.hoy.cantIngresos} transacciones hoy</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Egresos Hoy</span>
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <ArrowDownRight className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-rose-600">{formatCurrency(stats.hoy.egresos)}</p>
            <p className="text-xs text-slate-400 mt-1">{stats.hoy.cantEgresos} salidas registradas</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Saldo del Mes</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-indigo-600">{formatCurrency(stats.mes.saldo)}</p>
            <p className="text-xs text-slate-400 mt-1">Total neto mes en curso</p>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por concepto, usuario o # orden..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <select
          value={tipoFilter}
          onChange={(e) => setTipoFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
          <option value="todos">Todos los tipos</option>
          <option value="ingreso">Ingresos</option>
          <option value="egreso">Egresos</option>
        </select>

        <select
          value={formaPagoFilter}
          onChange={(e) => setFormaPagoFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
          <option value="todos">Todas las formas de pago</option>
          <option value="efectivo">Efectivo</option>
          <option value="transferencia">Transferencia</option>
          <option value="tarjeta">Tarjeta</option>
        </select>

        <select
          value={fechaFilter}
          onChange={(e) => setFechaFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
          <option value="todos">Todo el historial</option>
          <option value="hoy">Hoy</option>
          <option value="semana">Últimos 7 días</option>
          <option value="mes">Este mes</option>
        </select>
      </div>

      {/* Tabla de Movimientos */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 gap-3">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-500">Cargando movimientos de caja...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-12 gap-3 text-center">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
            <p className="text-sm font-medium text-slate-700">No se pudieron cargar los movimientos</p>
            <button
              onClick={fetchCajaData}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reintentar
            </button>
          </div>
        ) : movimientos.length === 0 ? (
          <div className="text-center p-12 text-slate-500">
            <Wallet className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-medium text-slate-700">No hay movimientos registrados</p>
            <p className="text-xs text-slate-400 mt-1">Registra nuevos ingresos o egresos con el botón superior.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200/80">
                <tr>
                  <th className="px-5 py-3.5">Tipo</th>
                  <th className="px-5 py-3.5">Concepto</th>
                  <th className="px-5 py-3.5">Monto</th>
                  <th className="px-5 py-3.5">Forma Pago</th>
                  <th className="px-5 py-3.5">Fecha</th>
                  <th className="px-5 py-3.5">Responsable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movimientos.map((m) => (
                  <tr key={m._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4">
                      {m.tipo === "ingreso" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ArrowUpRight className="w-3.5 h-3.5" /> Ingreso
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <ArrowDownRight className="w-3.5 h-3.5" /> Egreso
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      <div>{m.concepto}</div>
                      {m.numeroOrden && (
                        <span className="text-xs text-blue-600 font-normal">Orden #{m.numeroOrden}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-800">
                      <span className={m.tipo === "ingreso" ? "text-emerald-600" : "text-rose-600"}>
                        {m.tipo === "ingreso" ? "+" : "-"} {formatCurrency(m.monto)}
                      </span>
                    </td>
                    <td className="px-5 py-4 capitalize text-slate-600">{m.formaPago}</td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {new Date(m.fecha).toLocaleString("es-CO", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">{m.usuario}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nuevo Movimiento */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 overflow-hidden">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Registrar Movimiento de Caja</h2>
            <form onSubmit={handleCreateMovimiento} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Tipo</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, tipo: "ingreso" })}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      formData.tipo === "ingreso"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    + Ingreso
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, tipo: "egreso" })}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      formData.tipo === "egreso"
                        ? "bg-rose-50 border-rose-500 text-rose-700"
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    - Egreso
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Concepto</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Anticipo reparación o Compra repuestos"
                  value={formData.concepto}
                  onChange={(e) => setFormData({ ...formData, concepto: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Monto ($)</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Ej. 50000"
                  value={formData.monto}
                  onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Forma de Pago</label>
                  <select
                    value={formData.formaPago}
                    onChange={(e) => setFormData({ ...formData, formaPago: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="credito">Crédito</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Categoría</label>
                  <select
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="general">General</option>
                    <option value="servicio">Servicio / Reparación</option>
                    <option value="venta">Venta Productos</option>
                    <option value="repuesto">Compra Repuestos</option>
                    <option value="gasto">Gasto Operativo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Notas (Opcional)</label>
                <textarea
                  rows={2}
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  placeholder="Detalles adicionales..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Guardando..." : "Guardar Movimiento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
