"use client";

import { BarChart3, TrendingUp, Calendar, ShieldCheck } from "lucide-react";

export default function ReportesPage() {
  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2.5">
          <BarChart3 className="w-7 h-7 text-blue-600" />
          Reportes y Estadísticas
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Métricas de desempeño, ingresos y servicios técnicos
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Rendimiento Financiero</h3>
          <p className="text-xs text-slate-500 mt-1">
            Visualiza el historial detallado de facturación y servicios del mes en el Dashboard y en la sección de Caja.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Eficacia en Reparaciones</h3>
          <p className="text-xs text-slate-500 mt-1">
            Seguimiento a las órdenes entregadas a tiempo y equipos en revisión activa.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
            <Calendar className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Frecuencia de Clientes</h3>
          <p className="text-xs text-slate-500 mt-1">
            Consulta clientes recurrentes y tipos de fallas frecuentes en el módulo de Clientes y Equipos.
          </p>
        </div>
      </div>
    </div>
  );
}
