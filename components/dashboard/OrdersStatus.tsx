interface EstadoItem {
  estado: string;
  cantidad: number;
  color: string;
}

export default function OrdersStatus({ data }: { data: EstadoItem[] }) {
  const total = data.reduce((sum, d) => sum + d.cantidad, 0);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = total > 0 ? Math.round((item.cantidad / total) * 100) : 0;
        return (
          <div key={item.estado}>
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-slate-600 dark:text-slate-300">{item.estado}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {item.cantidad}
                </span>
                <span className="text-xs text-slate-400 w-8 text-right">{pct}%</span>
              </div>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}

      {total === 0 && (
        <p className="text-sm text-slate-400 text-center py-4">Sin órdenes registradas</p>
      )}
    </div>
  );
}
