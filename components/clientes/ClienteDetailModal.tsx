"use client";

import { useCallback, useEffect, useState } from "react";
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Smartphone,
  Tablet,
  Laptop,
  HardDrive,
  Calendar,
  Wrench,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Tag,
} from "lucide-react";
import Link from "next/link";

export interface ClienteItem {
  _id: string;
  nombre: string;
  tipoDocumento?: string;
  numeroDocumento?: string;
  telefono: string;
  correo?: string;
  direccion?: string;
  totalOrdenes?: number;
  totalEquipos?: number;
  ultimaOrden?: {
    numeroOrden: number;
    estado: string;
    fechaIngreso: string;
    equipo?: string;
  } | null;
}

interface Props {
  clienteId: string | null;
  onClose: () => void;
}

const ESTADOS_CONFIG: Record<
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

export default function ClienteDetailModal({ clienteId, onClose }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<{
    cliente: ClienteItem;
    ordenes: any[];
    equipos: any[];
  } | null>(null);

  const fetchClienteDetail = useCallback(async () => {
    if (!clienteId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/clientes/${clienteId}`);
      if (!res.ok) throw new Error("No se pudo cargar el detalle del cliente");
      const data = await res.json();
      setDetailData(data);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Error al cargar información");
    } finally {
      setLoading(false);
    }
  }, [clienteId]);

  useEffect(() => {
    fetchClienteDetail();
  }, [fetchClienteDetail]);

  if (!clienteId) return null;

  // Clean phone number for WhatsApp
  const cleanPhone = detailData?.cliente.telefono
    ? detailData.cliente.telefono.replace(/\D/g, "")
    : "";
  const whatsappUrl = cleanPhone ? `https://wa.me/57${cleanPhone}` : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 p-2 rounded-xl transition-colors"
            aria-label="Cerrar modal"
          >
            <X size={18} />
          </button>

          {loading ? (
            <div className="flex items-center gap-3 py-2">
              <RefreshCw className="w-5 h-5 animate-spin text-blue-400" />
              <span className="text-sm text-slate-300">Cargando perfil...</span>
            </div>
          ) : detailData ? (
            <div className="flex items-center gap-4 pr-10">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-xl shrink-0 shadow-inner">
                {detailData.cliente.nombre.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/20">
                    Cliente Registrado
                  </span>
                  {detailData.ordenes.length > 1 && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/20">
                      Cliente Frecuente
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {detailData.cliente.nombre}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {detailData.cliente.tipoDocumento
                    ? `${detailData.cliente.tipoDocumento.toUpperCase()}: `
                    : "Doc: "}
                  {detailData.cliente.numeroDocumento || "Sin número registrado"}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {error ? (
            <div className="p-4 rounded-xl bg-red-50 text-red-700 border border-red-200 flex items-center gap-2 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          ) : loading || !detailData ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              Cargando información del cliente…
            </div>
          ) : (
            <>
              {/* CONTACTO & ACCIONES RÁPIDAS */}
              <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-100 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User size={14} className="text-blue-500" />
                  Información de Contacto
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Phone size={15} className="text-slate-400 shrink-0" />
                    <span className="font-semibold">{detailData.cliente.telefono}</span>
                  </div>

                  {detailData.cliente.correo && (
                    <div className="flex items-center gap-2.5 text-slate-700">
                      <Mail size={15} className="text-slate-400 shrink-0" />
                      <a
                        href={`mailto:${detailData.cliente.correo}`}
                        className="hover:underline text-blue-600 truncate"
                      >
                        {detailData.cliente.correo}
                      </a>
                    </div>
                  )}

                  {detailData.cliente.direccion && (
                    <div className="flex items-center gap-2.5 text-slate-700 sm:col-span-2">
                      <MapPin size={15} className="text-slate-400 shrink-0" />
                      <span>{detailData.cliente.direccion}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex flex-wrap gap-2">
                  <a
                    href={`tel:${detailData.cliente.telefono}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-blue-700 rounded-lg text-xs font-medium transition-colors shadow-xs"
                  >
                    <Phone size={13} />
                    Llamar por teléfono
                  </a>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-medium transition-colors shadow-xs"
                    >
                      <MessageSquare size={13} />
                      Escribir por WhatsApp
                    </a>
                  )}
                </div>
              </div>

              {/* EQUIPOS DEL CLIENTE */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Laptop size={14} className="text-blue-500" />
                  Equipos Registrados ({detailData.equipos.length})
                </h3>

                {detailData.equipos.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {detailData.equipos.map((eq, idx) => {
                      const DeviceIcon = getDeviceIcon(eq.tipo);
                      return (
                        <div
                          key={idx}
                          className="p-3 bg-white rounded-xl border border-slate-100 flex items-center gap-3 shadow-xs"
                        >
                          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <DeviceIcon size={20} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-slate-800 text-xs truncate">
                              {eq.marca} {eq.modelo}
                            </p>
                            <p className="text-[11px] font-mono text-slate-400 truncate">
                              {eq.imeiSerie ? `SN: ${eq.imeiSerie}` : "Sin serie"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-slate-100">
                    No se han registrado equipos para este cliente aún.
                  </div>
                )}
              </div>

              {/* HISTORIAL DE ÓRDENES */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Wrench size={14} className="text-blue-500" />
                  Historial de Órdenes de Servicio ({detailData.ordenes.length})
                </h3>

                {detailData.ordenes.length > 0 ? (
                  <div className="space-y-2.5">
                    {detailData.ordenes.map((ord) => {
                      const est = ESTADOS_CONFIG[ord.estado] || {
                        label: ord.estado,
                        bgClass: "bg-slate-100 border-slate-200",
                        textClass: "text-slate-700",
                      };

                      return (
                        <div
                          key={ord._id}
                          className="p-4 bg-white rounded-xl border border-slate-100 hover:border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800 text-sm">
                                Orden #{ord.numeroOrden}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${est.bgClass} ${est.textClass}`}
                              >
                                {est.label}
                              </span>
                            </div>

                            <p className="text-xs font-medium text-slate-700">
                              {ord.equipo?.marca} {ord.equipo?.modelo}{" "}
                              {ord.equipo?.imeiSerie ? `(${ord.equipo.imeiSerie})` : ""}
                            </p>

                            {ord.fallaReportada && (
                              <p className="text-xs text-slate-500 italic">
                                Falla: "{ord.fallaReportada}"
                              </p>
                            )}

                            <p className="text-[11px] text-slate-400 flex items-center gap-1 pt-1">
                              <Calendar size={12} />
                              {new Date(ord.fechaIngreso).toLocaleDateString(
                                "es-CO",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </p>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                            {ord.financiero?.totalServicio !== undefined && (
                              <span className="text-xs font-bold text-slate-800 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                                ${(ord.financiero.totalServicio || 0).toLocaleString("es-CO")}
                              </span>
                            )}

                            <Link
                              href={`/ordenes?q=${ord.numeroOrden}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-medium transition-colors"
                            >
                              Ver orden
                              <ExternalLink size={12} />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-slate-100">
                    Este cliente aún no registra órdenes de servicio.
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors shadow-xs"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
