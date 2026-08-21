"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OrdenForm from "@/components/OrdenForm";
import OrderPrintModal from "@/components/ordenes/OrderPrintModal";
import type { ICliente } from "@/lib/models/Cliente";
import type { IOrdenPrintData } from "@/lib/services/notificationService";

export default function NuevaOrdenPage() {
  const router = useRouter();
  const [clientes, setClientes] = useState<ICliente[]>([]);
  const [nextNumeroOrden, setNextNumeroOrden] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createdOrder, setCreatedOrder] = useState<IOrdenPrintData | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resClientes, resOrdenes] = await Promise.all([
          fetch("/api/clientes"),
          fetch("/api/ordenes?limit=1"),
        ]);

        const dataClientes = await resClientes.json();
        setClientes(dataClientes.clientes ?? []);

        const dataOrdenes = await resOrdenes.json();
        if (dataOrdenes.total !== undefined) {
          setNextNumeroOrden(dataOrdenes.total + 1);
        }
      } catch (e) {
        console.error("Error cargando datos:", e);
        setError("No se pudieron cargar los datos necesarios");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCreate = async (formData: unknown) => {
    try {
      const res = await fetch("/api/ordenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al guardar la orden");
      }

      const ordenData = await res.json();
      setCreatedOrder(ordenData);
      setShowPrintModal(true);
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : "Error al guardar la orden");
    }
  };

  const handleModalClose = () => {
    setShowPrintModal(false);
    router.push("/ordenes");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-slate-500 font-medium text-sm animate-pulse">
          Cargando formulario...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
        {error}
      </div>
    );
  }

  return (
    <>
      <OrdenForm
        onSubmit={handleCreate}
        clientes={clientes}
        numeroOrdenSugerido={nextNumeroOrden}
      />

      {createdOrder && (
        <OrderPrintModal
          orden={createdOrder}
          isOpen={showPrintModal}
          onClose={handleModalClose}
          isNewOrder={true}
        />
      )}
    </>
  );
}

