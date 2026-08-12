"use client";

import {
  X,
  Smartphone,
  Tablet,
  Laptop,
  HardDrive,
  User,
  Phone,
  FileText,
  Calendar,
  Wrench,
  ExternalLink,
  Tag,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";

export interface EquipoItem {
  _id: string;
  tipo: "celular" | "tablet" | "pc" | "otro";
  marca: string;
  modelo: string;
  imeiSerie?: string;
  color?: string;
  accesorios?: string[];
  cliente?: {
    nombre: string;
    telefono: string;
    tipoDocumento?: string;
    numeroDocumento?: string;
    correo?: string;
    direccion?: string;
  };
  ultimaOrden?: {
    _id: string;
    numeroOrden: number;
    estado: string;
    fechaIngreso: string;
    fallaReportada?: string;
    reparacionTrabajo?: string;
    financiero?: {
      totalServicio?: number;
      saldoPendiente?: number;
    };
  };
  totalOrdenes: number;
  ordenes?: Array<{
    _id: string;
    numeroOrden: number;
    estado: string;
    fechaIngreso: string;
    fallaReportada?: string;
  }>;
}

interface Props {
  equipo: EquipoItem | null;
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

export default function EquipoDetailModal({ equipo, onClose }: Props) {
  if (!equipo) return null;

  const IconComponent = getDeviceIcon(equipo.tipo);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150"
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

          <div className="flex items-center gap-4 pr-10">
            <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 shadow-inner">
              <IconComponent size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/20">
                  {equipo.tipo}
                </span>
                {equipo.totalOrdenes > 1 && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {equipo.totalOrdenes} mantenimientos
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {equipo.marca} {equipo.modelo}
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {equipo.imeiSerie ? `IMEI/Serie: ${equipo.imeiSerie}` : "Sin IMEI/Serie registrado"}
              </p>
            </div>
          </div>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* INFORMACIÓN TÉCNICA */}
          <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Tag size={14} className="text-blue-500" />
              Detalles del Dispositivo
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Marca</span>
                <span className="font-medium text-slate-800">{equipo.marca || "—"}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Modelo</span>
                <span className="font-medium text-slate-800">{equipo.modelo || "—"}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Color</span>
                <span className="font-medium text-slate-800">{equipo.color || "No especificado"}</span>
              </div>
            </div>

            {equipo.accesorios && equipo.accesorios.length > 0 && (
              <div className="pt-2 border-t border-slate-200/60">
                <span className="text-xs text-slate-500 block mb-1.5">Accesorios Registrados:</span>
                <div className="flex flex-wrap gap-1.5">
                  {equipo.accesorios.map((acc, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 font-medium"
                    >
                      {acc}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CLIENTE PROPIETARIO */}
          {equipo.cliente && (
            <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-100 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <User size={14} className="text-blue-500" />
                Cliente Propietario
              </h3>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-800">{equipo.cliente.nombre}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <FileText size={12} />
                    {equipo.cliente.tipoDocumento
                      ? `${equipo.cliente.tipoDocumento.toUpperCase()}: `
                      : ""}
                    {equipo.cliente.numeroDocumento || "Sin documento"}
                  </p>
                </div>

                {equipo.cliente.telefono && (
                  <a
                    href={`tel:${equipo.cliente.telefono}`}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-blue-700 rounded-lg text-xs font-medium transition-colors shadow-xs w-fit"
                  >
                    <Phone size={13} />
                    {equipo.cliente.telefono}
                  </a>
                )}
              </div>
            </div>
          )}

          {/* HISTORIAL DE ÓRDENES */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Wrench size={14} className="text-blue-500" />
              Historial de Órdenes de Servicio
            </h3>

            {equipo.ordenes && equipo.ordenes.length > 0 ? (
              <div className="space-y-2">
                {equipo.ordenes.map((ord) => {
                  const est = ESTADOS_CONFIG[ord.estado] || {
                    label: ord.estado,
                    bgClass: "bg-slate-100 border-slate-200",
                    textClass: "text-slate-700",
                  };
                  return (
                    <div
                      key={ord._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-white rounded-xl border border-slate-100 hover:border-slate-200 shadow-xs gap-3 transition-colors"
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
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar size={12} />
                          {ord.fechaIngreso
                            ? new Date(ord.fechaIngreso).toLocaleDateString("es-CO", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "Fecha desconocida"}
                        </p>
                        {ord.fallaReportada && (
                          <p className="text-xs text-slate-600 italic">
                            Falla: "{ord.fallaReportada}"
                          </p>
                        )}
                      </div>

                      <Link
                        href={`/ordenes?q=${ord.numeroOrden}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-medium transition-colors shrink-0 w-fit"
                      >
                        Ver orden
                        <ExternalLink size={12} />
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-slate-100 flex flex-col items-center justify-center gap-1">
                <ShieldAlert size={18} className="text-slate-300" />
                No hay órdenes anteriores registradas para este dispositivo.
              </div>
            )}
          </div>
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
