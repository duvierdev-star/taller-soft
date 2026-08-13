"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import StatsGrid from "@/components/dashboard/StatsGrid";
import RecentOrders from "@/components/dashboard/RecentOrders";

interface StatsData {
  totalMes: number;
  enReparacion: number;
  entregadas: number;
  ingresosMes: number;
  variacionIngresos?: string | null;
  recibidas: number;
  listas: number;
}

interface DashboardStats {
  stats: StatsData;
  estadosDistribucion: Record<string, number>;
  ordenesRecientes: unknown[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/dashboard/stats");
      if (!res.ok) throw new Error("Respuesta no exitosa");
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error("Error fetching dashboard stats", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-full min-h-screen bg-slate-50">
        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
        <p className="text-sm text-slate-500">Cargando dashboard…</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-full min-h-screen bg-slate-50 px-6 text-center">
        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-red-500" />
        </div>
        <p className="text-sm font-medium text-slate-700">
          No se pudieron cargar los datos del dashboard.
        </p>
        <p className="text-xs text-slate-400 max-w-xs">
          Verifica tu conexión o inténtalo de nuevo en unos segundos.
        </p>
        <button
          type="button"
          onClick={fetchStats}
          className="inline-flex items-center gap-2 mt-1 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reintentar
        </button>
      </div>
    );
  }

  const { stats: kpis, ordenesRecientes } = stats;

  return (
    <div className="p-6 space-y-8 min-h-screen bg-slate-50">
      {/* KPI Grid */}
      <section>
        <StatsGrid stats={kpis} />
      </section>

      {/* Recent orders */}
      <section>
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Órdenes recientes
          </h3>
          <RecentOrders ordenes={ordenesRecientes} />
        </div>
      </section>
    </div>
  );
}
