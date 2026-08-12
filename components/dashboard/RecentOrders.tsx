import Link from "next/link";
import { Eye, Smartphone, Tablet, Monitor, Package } from "lucide-react";

const estadoBadge: Record<string, { label: string; className: string }> = {
  recibido: { label: "Recibido", className: "bg-blue-100 text-blue-700" },
  en_reparacion: { label: "En reparación", className: "bg-amber-100 text-amber-700" },
  listo: { label: "Listo", className: "bg-purple-100 text-purple-700" },
  entregado: { label: "Entregado", className: "bg-emerald-100 text-emerald-700" },
  cancelado: { label: "Cancelado", className: "bg-red-100 text-red-700" },
};

const tipoIcono: Record<string, React.ReactNode> = {
  celular: <Smartphone size={15} />,
  tablet: <Tablet size={15} />,
  pc: <Monitor size={15} />,
  otro: <Package size={15} />,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function RecentOrders({ ordenes }: { ordenes: any[] }) {
  if (!ordenes || ordenes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
        <p className="text-sm">No hay órdenes registradas aún.</p>
        <Link
          href="/ordenes/nueva"
          className="mt-3 text-sm text-blue-600 hover:underline"
        >
          + Crear orden nueva
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="pb-3 text-left font-semibold text-slate-500 pr-4">
              # Orden
            </th>
            <th className="pb-3 text-left font-semibold text-slate-500 pr-4">
              Cliente
            </th>
            <th className="pb-3 text-left font-semibold text-slate-500 pr-4">
              Equipo
            </th>
            <th className="pb-3 text-left font-semibold text-slate-500 pr-4">
              Estado
            </th>
            <th className="pb-3 text-right font-semibold text-slate-500">
              Total
            </th>
            <th className="pb-3 text-right font-semibold text-slate-500 pl-4"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {ordenes.map((orden: any) => {
            const badge = estadoBadge[orden.estado] ?? estadoBadge.recibido;
            const icono = tipoIcono[orden.equipo?.tipo] ?? tipoIcono.otro;
            const fecha = new Date(orden.fechaIngreso).toLocaleDateString(
              "es-CO",
              {
                day: "2-digit",
                month: "short",
              }
            );
            const total = new Intl.NumberFormat("es-CO", {
              style: "currency",
              currency: "COP",
              maximumFractionDigits: 0,
            }).format(orden.financiero?.totalServicio ?? 0);

            return (
              <tr
                key={orden._id}
                className="hover:bg-slate-50 transition-colors group"
              >
                <td className="py-3 pr-4">
                  <span className="font-bold text-slate-700">
                    #{orden.numeroOrden}
                  </span>
                  <p className="text-xs text-slate-400">{fecha}</p>
                </td>
                <td className="py-3 pr-4">
                  <p className="font-medium text-slate-700 whitespace-normal break-words">
                    {orden.cliente?.nombre}
                  </p>
                  <p className="text-xs text-slate-400">
                    {orden.cliente?.telefono}
                  </p>
                </td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <span className="text-slate-400 shrink-0">{icono}</span>
                    <span className="whitespace-normal break-words">
                      {orden.equipo?.marca} {orden.equipo?.modelo}
                    </span>
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </td>
                <td className="py-3 text-right font-semibold text-slate-700 whitespace-nowrap">
                  {total}
                </td>
                <td className="py-3 pl-4 text-right">
                  <Link
                    href={`/ordenes/${orden._id}`}
                    className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:text-blue-600 ml-auto"
                  >
                    <Eye size={15} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
