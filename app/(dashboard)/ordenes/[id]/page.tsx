"use client";

import { useCallback, useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  Receipt,
  FileText,
  MessageCircle,
  Mail,
  CheckCircle,
  Clock,
  Wrench,
  DollarSign,
  User,
  Shield,
  Smartphone,
  AlertTriangle,
  Loader2,
  Save,
} from "lucide-react";
import OrderPrintModal from "@/components/ordenes/OrderPrintModal";
import {
  formatCurrency,
  generateWhatsAppUrl,
  IOrdenPrintData,
} from "@/lib/services/notificationService";
import {
  ESTADO_LABELS,
  ESTADO_STYLES,
  type EstadoOrden,
} from "@/components/ordenes/orderUtils";


export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [orden, setOrden] = useState<IOrdenPrintData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Estados editables
  const [estado, setEstado] = useState<string>("recibido");
  const [abono, setAbono] = useState<number>(0);
  const [reparacionTrabajo, setReparacionTrabajo] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchOrden = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/ordenes/${id}`);
      if (!res.ok) throw new Error("No se pudo encontrar la orden");
      const data = await res.json();
      setOrden(data);
      setEstado(data.estado);
      setAbono(data.financiero?.abonado ?? 0);
      setReparacionTrabajo(data.reparacionTrabajo ?? "");
    } catch (e: any) {
      console.error(e);
      setError(e?.message || "Error al cargar la orden");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrden();
  }, [fetchOrden]);

  const handleSaveChanges = async () => {
    if (!orden) return;
    setSaving(true);
    setSaveSuccess(false);
    try {
      const updatedFinanciero = {
        ...orden.financiero,
        abonado: Number(abono),
      };

      const res = await fetch(`/api/ordenes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          estado,
          reparacionTrabajo,
          financiero: updatedFinanciero,
        }),
      });

      if (!res.ok) throw new Error("Error al actualizar orden");
      const updated = await res.json();
      setOrden(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "Error al guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  const handleWhatsApp = () => {
    if (!orden) return;
    const url = generateWhatsAppUrl(orden);
    window.open(url, "_blank");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Cargando detalles de la orden...</p>
      </div>
    );
  }

  if (error || !orden) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-800">Orden no encontrada</h2>
        <p className="text-sm text-slate-500 mt-1 mb-4">{error || "La orden solicitada no existe."}</p>
        <button
          onClick={() => router.push("/ordenes")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a la lista
        </button>
      </div>
    );
  }

  const total = orden.financiero?.totalServicio || orden.financiero?.cotizacion || 0;
  const saldoPendiente = total - abono;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Botón Volver y Barra Superior */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/ordenes")}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">
                Orden #{orden.numeroOrden}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  ESTADO_STYLES[orden.estado as EstadoOrden] ?? ESTADO_STYLES.recibido
                }`}
              >
                {ESTADO_LABELS[orden.estado as EstadoOrden] ?? orden.estado}
              </span>

            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Registrada el{" "}
              {new Date(orden.fechaIngreso).toLocaleString("es-CO", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
        </div>

        {/* Acciones Rápidas de Impresión y Notificación */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowPrintModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold shadow-sm shadow-blue-500/20 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Imprimir / Comprobante
          </button>

          <button
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold shadow-sm shadow-emerald-500/20 transition cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Cliente
          </button>
        </div>
      </div>

      {/* Grilla Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna Izquierda: Información Cliente y Dispositivo */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tarjeta Cliente */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-blue-600" /> Información del Cliente
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Nombre</span>
                <p className="font-bold text-slate-800 mt-0.5">{orden.cliente.nombre}</p>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Teléfono</span>
                <p className="font-semibold text-slate-800 mt-0.5">{orden.cliente.telefono}</p>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Documento</span>
                <p className="text-slate-800 mt-0.5">
                  {orden.cliente.tipoDocumento?.toUpperCase() || "CC"}: {orden.cliente.numeroDocumento || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Correo</span>
                <p className="text-slate-800 mt-0.5">{orden.cliente.correo || "No registrado"}</p>
              </div>
            </div>
          </div>

          {/* Tarjeta Equipo y Diagnóstico */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2 mb-4">
              <Smartphone className="w-4 h-4 text-blue-600" /> Dispositivo y Diagnóstico
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Equipo</span>
                <p className="font-bold text-slate-800 mt-0.5">
                  {orden.equipo.marca} {orden.equipo.modelo}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Tipo</span>
                <p className="capitalize font-semibold text-slate-800 mt-0.5">{orden.equipo.tipo}</p>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">IMEI / Serie</span>
                <p className="font-mono text-slate-800 mt-0.5">{orden.equipo.imeiSerie || "No registrado"}</p>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Accesorios</span>
                <p className="text-slate-800 mt-0.5">
                  {orden.equipo.accesorios && orden.equipo.accesorios.length > 0
                    ? orden.equipo.accesorios.join(", ")
                    : "Ninguno"}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Falla Reportada</span>
                <p className="text-sm text-slate-800 mt-1 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                  {orden.fallaReportada || "Sin reporte específico"}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">
                  Trabajo Técnico Realizado / A Realizar
                </span>
                <textarea
                  rows={3}
                  value={reparacionTrabajo}
                  onChange={(e) => setReparacionTrabajo(e.target.value)}
                  placeholder="Escriba aquí los detalles del servicio técnico o repuestos cambiados..."
                  className="w-full mt-1 p-3 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Estado, Finanzas y Guardado */}
        <div className="space-y-6">
          {/* Gestión de Estado */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" /> Estado de la Orden
            </h2>
            <div>
              <label className="text-xs text-slate-500 font-semibold block mb-1.5">
                Cambiar Estado
              </label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="recibido">Recibido</option>
                <option value="en_reparacion">En Reparación</option>
                <option value="listo">Listo para Entrega</option>
                <option value="entregado">Entregado al Cliente</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          {/* Gestión Financiera */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" /> Resumen Financiero
            </h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Total Servicio:</span>
                <span className="font-bold text-slate-800">{formatCurrency(total)}</span>
              </div>

              <div>
                <label className="text-xs text-slate-500 font-semibold block mb-1">
                  Abono Registrado ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={abono}
                  onChange={(e) => setAbono(Number(e.target.value))}
                  className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-700 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-between py-2 pt-3 border-t border-dashed border-slate-200">
                <span className="font-bold text-slate-700 text-sm">Saldo Pendiente:</span>
                <span className="font-black text-blue-600 text-base">
                  {formatCurrency(saldoPendiente)}
                </span>
              </div>
            </div>
          </div>

          {/* Botón Guardar Cambios */}
          <div className="space-y-2">
            <button
              onClick={handleSaveChanges}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-sm font-bold rounded-xl shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? "Guardando..." : "Guardar Cambios"}
            </button>

            {saveSuccess && (
              <p className="text-xs text-emerald-600 font-semibold text-center flex items-center justify-center gap-1 animate-in fade-in">
                <CheckCircle className="w-3.5 h-3.5" /> ¡Cambios guardados con éxito!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Impresión y Compartir */}
      {showPrintModal && (
        <OrderPrintModal
          orden={orden}
          isOpen={showPrintModal}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
}
