export type EstadoOrden =
  | "recibido"
  | "en_reparacion"
  | "listo"
  | "entregado"
  | "cancelado";

export const ESTADO_LABELS: Record<EstadoOrden, string> = {
  recibido: "Pendiente",
  en_reparacion: "En reparación",
  listo: "Listo",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const ESTADO_STYLES: Record<EstadoOrden, string> = {
  recibido: "bg-amber-50 text-amber-700 border border-amber-200",
  en_reparacion: "bg-sky-50 text-sky-700 border border-sky-200",
  listo: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  entregado: "bg-violet-50 text-violet-700 border border-violet-200",
  cancelado: "bg-red-50 text-red-600 border border-red-200",
};

export function formatNumeroOrden(numeroOrden: number, fechaIngreso?: string | Date) {
  const year = fechaIngreso
    ? new Date(fechaIngreso).getFullYear()
    : new Date().getFullYear();
  return `${year}-${String(numeroOrden).padStart(4, "0")}`;
}

export function formatFechaIngreso(fecha: string | Date) {
  const d = new Date(fecha);
  return {
    fecha: d.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
    hora: d.toLocaleTimeString("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
  };
}

export function formatEquipo(
  marca?: string,
  modelo?: string,
  imeiSerie?: string,
  color?: string
) {
  const base = [marca, modelo].filter(Boolean).join(" ") || "—";
  const nombre = color ? `${base} - ${color}` : base;
  const id = imeiSerie
    ? imeiSerie.length > 15
      ? `IMEI: ${imeiSerie}`
      : `SN: ${imeiSerie}`
    : null;
  return { nombre, id };
}
