import {
  ClipboardList,
  Wrench,
  CheckCircle,
  DollarSign,
  Clock,
  LucideIcon,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  trend?: string;
  trendUp?: boolean;
}

function StatCard({ title, value, icon: Icon, color, bgColor, trend, trendUp }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 hover:scale-105">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</h2>
          {trend && (
            <p className={`mt-1 text-xs font-medium ${trendUp ? "text-emerald-500" : "text-rose-500"}`}>
              {trendUp ? "↑" : "↓"} {trend}
            </p>
          )}
        </div>
        <div className={`${bgColor} ${color} w-12 h-12 rounded-xl flex items-center justify-center shrink-0`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

interface StatsGridProps {
  stats: {
    totalMes: number;
    enReparacion: number;
    entregadas: number;
    ingresosMes: number;
    variacionIngresos?: string | null;
    recibidas: number;
    listas: number;
  };
}

export default function StatsGrid({ stats }: StatsGridProps) {
  const formatMoney = (n: number) =>
    new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

  const cards = [
    {
      title: "Órdenes del mes",
      value: stats.totalMes,
      icon: ClipboardList,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/30",
    },
    {
      title: "En reparación",
      value: stats.enReparacion,
      icon: Wrench,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-900/30",
    },
    {
      title: "Listas / Por entregar",
      value: stats.listas,
      icon: Clock,
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-900/30",
    },
    {
      title: "Entregadas este mes",
      value: stats.entregadas,
      icon: CheckCircle,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-900/30",
    },
    {
      title: "Ingresos del mes",
      value: formatMoney(stats.ingresosMes),
      icon: DollarSign,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50 dark:bg-cyan-900/30",
      trend: stats.variacionIngresos
        ? `${Math.abs(Number(stats.variacionIngresos))}% vs mes anterior`
        : undefined,
      trendUp: Number(stats.variacionIngresos) >= 0,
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
