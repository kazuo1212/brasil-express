interface RankListProps {
  title?: string;
  items: { name: string; count: number }[];
  emptyMessage?: string;
}

export function RankList({
  title,
  items,
  emptyMessage = "Sem dados",
}: RankListProps) {
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <div>
      {title ? (
        <h3 className="mb-4 text-sm font-semibold text-slate-300">{title}</h3>
      ) : null}
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={item.name}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="truncate text-slate-300">
                  <span className="mr-2 font-mono text-xs text-slate-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item.name}
                </span>
                <span className="ml-2 shrink-0 font-semibold text-white">
                  {item.count}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${(item.count / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
