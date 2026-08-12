import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle,
  Package,
  LucideIcon,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg,
  iconColor,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-3xl font-bold text-slate-800">{value}</p>
        <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
      </div>
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
      >
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
    </div>
  );
}

interface OrdersStatsProps {
  stats: {
    total: number;
    pendientes: number;
    enReparacion: number;
    listas: number;
    entregadas: number;
  };
}

export default function OrdersStats({ stats }: OrdersStatsProps) {
  const cards = [
    {
      title: "Total Órdenes",
      value: stats.total,
      subtitle: "Todas las órdenes",
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Pendientes",
      value: stats.pendientes,
      subtitle: "En espera de reparación",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-500",
    },
    {
      title: "En Reparación",
      value: stats.enReparacion,
      subtitle: "Actualmente en servicio",
      icon: Wrench,
      iconBg: "bg-sky-50",
      iconColor: "text-sky-500",
    },
    {
      title: "Listas",
      value: stats.listas,
      subtitle: "Listas para entregar",
      icon: CheckCircle,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-500",
    },
    {
      title: "Entregadas",
      value: stats.entregadas,
      subtitle: "Este mes",
      icon: Package,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
      {cards.map((card) => (
        <StatCard key={card.title} {...card} />
      ))}
    </div>
  );
}
