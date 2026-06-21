"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import {
  DateRangeFilter,
  buildQueryParams,
  type DateFilterValue,
} from "@/components/admin/DateRangeFilter";
import { MetricCard } from "@/components/admin/MetricCard";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { RankList } from "@/components/admin/RankList";
import { StatusChart } from "@/components/admin/StatusChart";
import { TimelineChart } from "@/components/admin/TimelineChart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PERIOD_LABELS } from "@/lib/admin-metrics";
import type { AdminMetrics } from "@/lib/admin-metrics";

function defaultFilter(): DateFilterValue {
  const to = new Date().toISOString().slice(0, 10);
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return { period: "30d", from: from.toISOString().slice(0, 10), to };
}

export function AdminDashboard() {
  const [filter, setFilter] = useState<DateFilterValue>(defaultFilter);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/metrics?${buildQueryParams(filter)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao carregar");
      setMetrics(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  const periodLabel = PERIOD_LABELS[filter.period] ?? PERIOD_LABELS.custom;

  return (
    <>
      <AdminHeader title="Dashboard" subtitle={`Visão geral · ${periodLabel}`}>
        <DateRangeFilter value={filter} onChange={setFilter} />
      </AdminHeader>

      {loading && (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )}

      {error && !loading && (
        <Card className="border-red-500/30 bg-red-500/10">
          <CardContent className="py-6 text-center text-red-400">{error}</CardContent>
        </Card>
      )}

      {metrics && !loading && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Total de pedidos"
              value={metrics.summary.total}
              sublabel="No período selecionado"
              trend={metrics.trends.total}
              accent="blue"
            />
            <MetricCard
              label="Entregues"
              value={metrics.summary.delivered}
              sublabel={`${metrics.summary.deliveryRate}% taxa de entrega`}
              trend={metrics.trends.delivered}
              accent="emerald"
            />
            <MetricCard
              label="Em andamento"
              value={metrics.summary.inProgress}
              sublabel="Aguardando conclusão"
              accent="amber"
            />
            <MetricCard
              label="Ocorrências"
              value={metrics.summary.exceptions}
              sublabel="Pendências / exceções"
              trend={metrics.trends.exceptions}
              accent="red"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Peso total"
              value={`${metrics.summary.totalWeightKg} kg`}
              sublabel="Soma dos envios"
              accent="slate"
            />
            <MetricCard
              label="Peso médio"
              value={`${metrics.summary.avgWeightKg} kg`}
              sublabel="Por pedido"
              accent="slate"
            />
            <MetricCard
              label="Tempo médio entrega"
              value={
                metrics.summary.avgDeliveryDays != null
                  ? `${metrics.summary.avgDeliveryDays} dias`
                  : "—"
              }
              sublabel="Pedidos entregues"
              accent="slate"
            />
            <MetricCard
              label="Período"
              value={metrics.range.from}
              sublabel={`até ${metrics.range.to}`}
              accent="slate"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Pedidos por dia">
              <TimelineChart data={metrics.timeline} />
            </Panel>
            <Panel title="Distribuição por status">
              <StatusChart data={metrics.byStatus} />
            </Panel>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Top origens">
              <RankList items={metrics.topOrigins} emptyMessage="Nenhuma origem registrada" />
            </Panel>
            <Panel title="Top estados de entrega">
              <RankList items={metrics.topStates} emptyMessage="Nenhum destino registrado" />
            </Panel>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Pedidos recentes</h2>
              <Button asChild variant="ghost" className="text-primary hover:text-primary">
                <Link href="/admin/pedidos">
                  Ver todos
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <OrdersTable orders={metrics.recentOrders} />
          </div>
        </div>
      )}
    </>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="border-white/10 bg-white/5">
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-slate-300">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
