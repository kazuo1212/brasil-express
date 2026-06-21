interface TimelineChartProps {
  data: { date: string; label: string; count: number }[];
}

export function TimelineChart({ data }: TimelineChartProps) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const visible = data.length > 31 ? sampleData(data, 30) : data;

  if (visible.every((d) => d.count === 0)) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate-500">
        Nenhum pedido no período selecionado
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex h-48 items-end gap-1">
        {visible.map((point) => {
          const height = Math.max(4, (point.count / max) * 100);
          return (
            <div
              key={point.date}
              className="group relative flex flex-1 flex-col items-center justify-end"
            >
              <div className="pointer-events-none absolute -top-8 hidden rounded bg-slate-700 px-2 py-1 text-xs text-white group-hover:block">
                {point.count} pedido{point.count !== 1 ? "s" : ""}
              </div>
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition hover:from-emerald-500 hover:to-emerald-300"
                style={{ height: `${height}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] text-slate-500">
        <span>{visible[0]?.label}</span>
        {visible.length > 2 && (
          <span>{visible[Math.floor(visible.length / 2)]?.label}</span>
        )}
        <span>{visible[visible.length - 1]?.label}</span>
      </div>
    </div>
  );
}

function sampleData(
  data: TimelineChartProps["data"],
  target: number,
): TimelineChartProps["data"] {
  if (data.length <= target) return data;
  const step = data.length / target;
  const result: TimelineChartProps["data"] = [];
  for (let i = 0; i < target; i++) {
    result.push(data[Math.floor(i * step)]);
  }
  return result;
}
