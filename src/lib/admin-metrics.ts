import type { Shipment, ShipmentStatus } from "@/types/shipment";
import {
  calcTrend,
  type DateRange,
  formatISODate,
  getPreviousRange,
} from "@/lib/admin-date";

const ALL_STATUSES: ShipmentStatus[] = [
  "pending_internal",
  "posted_origin",
  "to_hub",
  "in_transit_international",
  "entered_brazil",
  "customs",
  "customs_released",
  "at_warehouse",
  "out_for_delivery",
  "delivery_failed_1",
  "delivery_failed_2",
  "awaiting_reship",
  "received",
  "processing",
  "in_transit_national",
  "delivered",
  "exception",
];

const IN_PROGRESS_STATUSES: ShipmentStatus[] = [
  "pending_internal",
  "posted_origin",
  "to_hub",
  "in_transit_international",
  "entered_brazil",
  "customs",
  "customs_released",
  "at_warehouse",
  "in_transit_national",
  "out_for_delivery",
  "delivery_failed_1",
  "delivery_failed_2",
  "awaiting_reship",
];

export interface AdminMetrics {
  range: { from: string; to: string; period: string };
  summary: {
    total: number;
    delivered: number;
    inProgress: number;
    exceptions: number;
    deliveryRate: number;
    totalWeightKg: number;
    avgWeightKg: number;
    avgDeliveryDays: number | null;
  };
  trends: {
    total: number | null;
    delivered: number | null;
    exceptions: number | null;
  };
  byStatus: Record<ShipmentStatus, number>;
  timeline: { date: string; label: string; count: number }[];
  topOrigins: { name: string; count: number }[];
  topStates: { name: string; count: number }[];
  recentOrders: Shipment[];
}

function inRange(dateStr: string, range: DateRange): boolean {
  const d = new Date(dateStr);
  return d >= range.from && d <= range.to;
}

function emptyByStatus(): Record<ShipmentStatus, number> {
  return ALL_STATUSES.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<ShipmentStatus, number>,
  );
}

function buildTimeline(shipments: Shipment[], range: DateRange) {
  const map = new Map<string, number>();
  const cursor = new Date(range.from);

  while (cursor <= range.to) {
    map.set(formatISODate(cursor), 0);
    cursor.setDate(cursor.getDate() + 1);
  }

  for (const s of shipments) {
    const key = formatISODate(new Date(s.created_at));
    if (map.has(key)) {
      map.set(key, (map.get(key) ?? 0) + 1);
    }
  }

  return Array.from(map.entries()).map(([date, count]) => ({
    date,
    label: new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
    }).format(new Date(date + "T12:00:00")),
    count,
  }));
}

function aggregateShipments(shipments: Shipment[], range: DateRange) {
  const filtered = shipments.filter((s) => inRange(s.created_at, range));
  const byStatus = emptyByStatus();
  let totalWeight = 0;
  let weightCount = 0;
  let deliveryDaysSum = 0;
  let deliveryCount = 0;
  const origins = new Map<string, number>();
  const states = new Map<string, number>();

  for (const s of filtered) {
    byStatus[s.status] += 1;

    if (s.weight_kg != null) {
      totalWeight += Number(s.weight_kg);
      weightCount += 1;
    }

    if (s.status === "delivered") {
      const days =
        (new Date(s.updated_at).getTime() - new Date(s.created_at).getTime()) /
        (1000 * 60 * 60 * 24);
      deliveryDaysSum += days;
      deliveryCount += 1;
    }

    const origin = s.origin_country?.trim() || "Não informado";
    origins.set(origin, (origins.get(origin) ?? 0) + 1);

    const state = s.delivery_state?.trim() || "Não informado";
    states.set(state, (states.get(state) ?? 0) + 1);
  }

  const total = filtered.length;
  const delivered = byStatus.delivered;
  const exceptions = byStatus.exception;
  const inProgress = IN_PROGRESS_STATUSES.reduce(
    (sum, status) => sum + byStatus[status],
    0,
  );

  const topOrigins = Array.from(origins.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const topStates = Array.from(states.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  return {
    filtered,
    byStatus,
    summary: {
      total,
      delivered,
      inProgress,
      exceptions,
      deliveryRate: total > 0 ? Math.round((delivered / total) * 1000) / 10 : 0,
      totalWeightKg: Math.round(totalWeight * 100) / 100,
      avgWeightKg:
        weightCount > 0
          ? Math.round((totalWeight / weightCount) * 100) / 100
          : 0,
      avgDeliveryDays:
        deliveryCount > 0
          ? Math.round((deliveryDaysSum / deliveryCount) * 10) / 10
          : null,
    },
    timeline: buildTimeline(filtered, range),
    topOrigins,
    topStates,
  };
}

export function computeMetrics(
  allShipments: Shipment[],
  range: DateRange,
): AdminMetrics {
  const current = aggregateShipments(allShipments, range);
  const previousRange = getPreviousRange(range);
  const previous = aggregateShipments(allShipments, previousRange);

  const recentOrders = [...current.filtered]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 10);

  return {
    range: {
      from: formatISODate(range.from),
      to: formatISODate(range.to),
      period: range.period,
    },
    summary: current.summary,
    trends: {
      total: calcTrend(current.summary.total, previous.summary.total),
      delivered: calcTrend(current.summary.delivered, previous.summary.delivered),
      exceptions: calcTrend(
        current.summary.exceptions,
        previous.summary.exceptions,
      ),
    },
    byStatus: current.byStatus,
    timeline: current.timeline,
    topOrigins: current.topOrigins,
    topStates: current.topStates,
    recentOrders,
  };
}

export function filterShipments(
  shipments: Shipment[],
  options: {
    range: DateRange;
    status?: string | null;
    search?: string | null;
  },
): Shipment[] {
  let result = shipments.filter((s) => inRange(s.created_at, options.range));

  if (options.status && options.status !== "all") {
    result = result.filter((s) => s.status === options.status);
  }

  if (options.search?.trim()) {
    const q = options.search.trim().toLowerCase();
    result = result.filter(
      (s) =>
        (s.tracking_code?.toLowerCase().includes(q) ?? false) ||
        s.customer_name.toLowerCase().includes(q) ||
        (s.customer_email?.toLowerCase().includes(q) ?? false) ||
        (s.external_order_id?.toLowerCase().includes(q) ?? false),
    );
  }

  return result.sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export const PERIOD_LABELS: Record<string, string> = {
  "7d": "Últimos 7 dias",
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
  "365d": "Último ano",
  all: "Todo o período",
  custom: "Período personalizado",
};
