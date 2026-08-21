import { useState } from "react";
import { Eye, Pencil, Trash2, Printer } from "lucide-react";
import OrderPrintModal from "./OrderPrintModal";
import type { IOrdenPrintData } from "@/lib/services/notificationService";
import {
  ESTADO_LABELS,
  ESTADO_STYLES,
  formatEquipo,
  formatFechaIngreso,
  formatNumeroOrden,
  type EstadoOrden,
} from "./orderUtils";

export interface OrdenListItem {
  _id: string;
  numeroOrden: number;
  fechaIngreso: string;
  cliente: {
    nombre: string;
    telefono: string;
    tipoDocumento?: string;
    numeroDocumento?: string;
    correo?: string;
  };
  equipo: {
    tipo: string;
    marca: string;
    modelo: string;
    color?: string;
    imeiSerie?: string;
    accesorios?: string[];
  };
  fallaReportada?: string;
  reparacionTrabajo?: string;
  estado: EstadoOrden;
  tecnico?: string;
  financiero?: {
    cotizacion?: number;
    abonado?: number;
    totalServicio?: number;
    saldoPendiente?: number;
  };
}

interface OrdersTableProps {
  ordenes: OrdenListItem[];
  loading?: boolean;
  onDelete: (id: string) => void;
}

export default function OrdersTable({
  ordenes,
  loading,
  onDelete,
}: OrdersTableProps) {
  const [selectedOrder, setSelectedOrder] = useState<IOrdenPrintData | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  const handleOpenPrint = (orden: OrdenListItem) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const printData: IOrdenPrintData = {
      _id: orden._id,
      numeroOrden: orden.numeroOrden,
      fechaIngreso: orden.fechaIngreso,
      estado: orden.estado,
      cliente: orden.cliente,
      equipo: orden.equipo,
      fallaReportada: orden.fallaReportada,
      reparacionTrabajo: orden.reparacionTrabajo,
      tecnico: orden.tecnico,
      financiero: {
        totalServicio: orden.financiero?.totalServicio || 0,
        abonado: orden.financiero?.abonado || 0,
        saldoPendiente: orden.financiero?.saldoPendiente || 0,
      },
    };
    setSelectedOrder(printData);
    setShowPrintModal(true);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
        <p className="text-sm text-slate-400 animate-pulse">Cargando órdenes...</p>
      </div>
    );
  }

  if (ordenes.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
        <p className="text-sm text-slate-500">No se encontraron órdenes.</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                {[
                  "Nº Orden",
                  "Fecha Ingreso",
                  "Cliente",
                  "Teléfono",
                  "Equipo",
                  "Falla Principal",
                  "Estado",
                  "Técnico",
                  "Acciones",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {ordenes.map((orden) => {
                const { fecha, hora } = formatFechaIngreso(orden.fechaIngreso);
                const equipo = formatEquipo(
                  orden.equipo?.marca,
                  orden.equipo?.modelo,
                  orden.equipo?.imeiSerie,
                  orden.equipo?.color
                );
                const estado = orden.estado as EstadoOrden;

                return (
                  <tr
                    key={orden._id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-semibold text-slate-800 whitespace-nowrap">
                      {formatNumeroOrden(orden.numeroOrden, orden.fechaIngreso)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="text-slate-700">{fecha}</div>
                      <div className="text-xs text-slate-400">{hora}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700 whitespace-nowrap">
                      {orden.cliente?.nombre ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {orden.cliente?.telefono ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 min-w-[160px]">
                      <div className="font-medium text-slate-700">{equipo.nombre}</div>
                      {equipo.id && (
                        <div className="text-xs text-slate-400 mt-0.5">{equipo.id}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 max-w-[200px] truncate">
                      {orden.fallaReportada || "—"}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${ESTADO_STYLES[estado] ?? ESTADO_STYLES.recibido}`}
                      >
                        {ESTADO_LABELS[estado] ?? orden.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {orden.tecnico || "—"}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Imprimir / Notificar Ticket o Hoja"
                          onClick={() => handleOpenPrint(orden)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Ver detalle"
                          onClick={() => handleOpenPrint(orden)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Eliminar"
                          onClick={() => onDelete(orden._id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <OrderPrintModal
          orden={selectedOrder}
          isOpen={showPrintModal}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </>
  );
}

