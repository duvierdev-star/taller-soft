"use client";

import { useCallback, useEffect, useState } from "react";
import OrdersStats from "@/components/ordenes/OrdersStats";
import OrdersFilters from "@/components/ordenes/OrdersFilters";
import OrdersTable, { type OrdenListItem } from "@/components/ordenes/OrdersTable";
import OrdersPagination from "@/components/ordenes/OrdersPagination";

const PAGE_SIZE = 8;

interface OrdersStatsData {
  total: number;
  pendientes: number;
  enReparacion: number;
  listas: number;
  entregadas: number;
  tecnicos: string[];
}

export default function OrdenesPage() {
  const [stats, setStats] = useState<OrdersStatsData | null>(null);
  const [ordenes, setOrdenes] = useState<OrdenListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [estado, setEstado] = useState("todos");
  const [fecha, setFecha] = useState("todas");
  const [tecnico, setTecnico] = useState("todos");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, estado, fecha, tecnico]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/ordenes/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error("Error cargando stats:", e);
    }
  }, []);

  const fetchOrdenes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        estado,
        fecha,
        tecnico,
      });
      if (debouncedSearch) params.set("q", debouncedSearch);

      const res = await fetch(`/api/ordenes?${params}`);
      const data = await res.json();

      setOrdenes(data.ordenes ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch (e) {
      console.error("Error cargando órdenes:", e);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, estado, fecha, tecnico]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchOrdenes();
  }, [fetchOrdenes]);

  const handleDelete = async (id: string) => {
    if (!confirm("¿Está seguro de eliminar esta orden?")) return;

    try {
      const res = await fetch(`/api/ordenes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar");

      await Promise.all([fetchOrdenes(), fetchStats()]);
    } catch (e) {
      console.error(e);
      alert("No se pudo eliminar la orden");
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setEstado("todos");
    setFecha("todas");
    setTecnico("todos");
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Órdenes</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Listado de todas las órdenes del taller
        </p>
      </div>

      {stats && <OrdersStats stats={stats} />}

      <OrdersFilters
        search={search}
        estado={estado}
        fecha={fecha}
        tecnico={tecnico}
        tecnicos={stats?.tecnicos ?? []}
        onSearchChange={setSearch}
        onEstadoChange={setEstado}
        onFechaChange={setFecha}
        onTecnicoChange={setTecnico}
        onClear={handleClearFilters}
      />

      <OrdersTable
        ordenes={ordenes}
        loading={loading}
        onDelete={handleDelete}
      />

      {!loading && total > 0 && (
        <OrdersPagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
