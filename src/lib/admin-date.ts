export type DatePeriod = "7d" | "30d" | "90d" | "365d" | "all" | "custom";

export interface DateRange {
  from: Date;
  to: Date;
  period: DatePeriod;
}

export function resolveDateRange(
  period: string | null,
  fromParam: string | null,
  toParam: string | null,
): DateRange {
  const now = new Date();
  const to = toParam ? endOfDay(new Date(toParam)) : endOfDay(now);
  const p = (period ?? "30d") as DatePeriod;

  if (p === "custom" && fromParam) {
    return { from: startOfDay(new Date(fromParam)), to, period: "custom" };
  }

  const from = new Date(to);

  switch (p) {
    case "7d":
      from.setDate(from.getDate() - 6);
      break;
    case "90d":
      from.setDate(from.getDate() - 89);
      break;
    case "365d":
      from.setDate(from.getDate() - 364);
      break;
    case "all":
      return { from: new Date("2020-01-01"), to, period: "all" };
    case "30d":
    default:
      from.setDate(from.getDate() - 29);
      break;
  }

  return { from: startOfDay(from), to, period: p === "custom" ? "30d" : p };
}

export function getPreviousRange(range: DateRange): DateRange {
  const durationMs = range.to.getTime() - range.from.getTime();
  const prevTo = new Date(range.from.getTime() - 1);
  const prevFrom = new Date(prevTo.getTime() - durationMs);
  return { from: startOfDay(prevFrom), to: endOfDay(prevTo), period: range.period };
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function formatISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function calcTrend(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}
