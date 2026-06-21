import { STATUS_HEX, STATUS_LABELS } from "@/lib/constants";
import type { ShipmentStatus } from "@/types/shipment";

interface StatusChartProps {
  data: Record<ShipmentStatus, number>;
}

export function StatusChart({ data }: StatusChartProps) {
  const entries = (Object.entries(data) as [ShipmentStatus, number][]).filter(
    ([, count]) => count > 0,
  );
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  if (total === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate-500">
        Sem dados no período
      </div>
    );
  }

  let cumulative = 0;
  const segments = entries.map(([status, count]) => {
    const start = (cumulative / total) * 100;
    cumulative += count;
    const end = (cumulative / total) * 100;
    return { status, count, start, end, pct: Math.round((count / total) * 100) };
  });

  const gradient = segments
    .map((s) => `${STATUS_HEX[s.status]} ${s.start}% ${s.end}%`)
    .join(", ");

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <div
        className="mx-auto h-40 w-40 shrink-0 rounded-full"
        style={{ background: `conic-gradient(${gradient})` }}
      >
        <div className="flex h-full w-full items-center justify-center">
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#0f1729]">
            <span className="text-2xl font-bold text-white">{total}</span>
            <span className="text-[10px] text-slate-500">pedidos</span>
          </div>
        </div>
      </div>

      <div className="grid flex-1 gap-2 sm:grid-cols-2">
        {segments.map(({ status, count, pct }) => (
          <div key={status} className="flex items-center gap-2 text-sm">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: STATUS_HEX[status] }}
            />
            <span className="flex-1 truncate text-slate-400">
              {STATUS_LABELS[status]}
            </span>
            <span className="font-semibold text-white">{count}</span>
            <span className="text-xs text-slate-500">({pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}
