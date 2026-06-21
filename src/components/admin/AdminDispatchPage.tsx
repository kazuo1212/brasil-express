"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, Send } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { MetricCard } from "@/components/admin/MetricCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDateShort } from "@/lib/tracking";
import type { DispatchShipment } from "@/types/shipment";

interface DispatchResponse {
  shipments: DispatchShipment[];
  summary: { waiting: number; ready: number; sent: number };
}

export function AdminDispatchPage() {
  const [data, setData] = useState<DispatchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/dispatch");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao carregar");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleBulkSend() {
    if (!data?.summary.ready) return;
    setSending(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/admin/dispatch", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Falha ao enviar códigos");

      setMessage(
        `${json.processed} de ${json.total} código(s) gerado(s) e e-mail(s) enviado(s).`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar");
    } finally {
      setSending(false);
    }
  }

  const ready = data?.shipments.filter((s) => s.dispatch_queue === "ready") ?? [];
  const waiting =
    data?.shipments.filter((s) => s.dispatch_queue === "waiting") ?? [];

  return (
    <>
      <AdminHeader
        title="Envio de códigos"
        subtitle="Pedidos aguardam 2 dias úteis antes de liberar rastreio ao cliente"
      >
        <Button onClick={handleBulkSend} disabled={sending || !data?.summary.ready}>
          {sending ? (
            <>
              <Loader2 className="animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <Send />
              Gerar e enviar todos ({data?.summary.ready ?? 0})
            </>
          )}
        </Button>
      </AdminHeader>

      {message && (
        <Card className="mb-6 border-emerald-500/30 bg-emerald-500/10">
          <CardContent className="py-4 text-sm text-emerald-700">{message}</CardContent>
        </Card>
      )}

      {error && (
        <Card className="mb-6 border-red-500/30 bg-red-500/10">
          <CardContent className="py-4 text-sm text-red-400">{error}</CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <MetricCard
              label="Aguardando prazo"
              value={data?.summary.waiting ?? 0}
              sublabel="Menos de 2 dias úteis"
              accent="amber"
            />
            <MetricCard
              label="Prontos para envio"
              value={data?.summary.ready ?? 0}
              sublabel="Gerar código + e-mail"
              accent="emerald"
            />
            <MetricCard
              label="Códigos enviados"
              value={data?.summary.sent ?? 0}
              sublabel="Rastreio automático ativo"
              accent="blue"
            />
          </div>

          <Tabs defaultValue="ready">
            <TabsList className="mb-6 bg-white/5">
              <TabsTrigger value="ready">
                Prontos ({ready.length})
              </TabsTrigger>
              <TabsTrigger value="waiting">
                Aguardando ({waiting.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ready">
              <QueueTable
                title="Prontos para gerar código"
                description='Ao clicar em "Gerar e enviar todos", cada pedido recebe código, e-mail ao cliente e inicia o fluxo automático de rastreio.'
                shipments={ready}
              />
            </TabsContent>

            <TabsContent value="waiting">
              <QueueTable
                title="Aguardando 2 dias úteis"
                description="Estes pedidos aparecem no admin desde o registro, mas ainda não podem receber código."
                shipments={waiting}
              />
            </TabsContent>
          </Tabs>
        </>
      )}
    </>
  );
}

function QueueTable({
  title,
  description,
  shipments,
}: {
  title: string;
  description: string;
  shipments: DispatchShipment[];
}) {
  return (
    <Card className="border-white/10 bg-white/5">
      <CardHeader>
        <CardTitle className="text-base text-white">{title}</CardTitle>
        <p className="text-sm text-slate-400">{description}</p>
      </CardHeader>
      <CardContent>
        {shipments.length === 0 ? (
          <p className="py-8 text-center text-slate-500">Nenhum pedido nesta fila</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase text-slate-500">
                  <th className="pb-3 pr-4">Cliente</th>
                  <th className="pb-3 pr-4">E-mail</th>
                  <th className="pb-3 pr-4">Destino</th>
                  <th className="pb-3 pr-4">Registrado</th>
                  <th className="pb-3">Libera em</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((s) => (
                  <tr key={s.id} className="border-b border-white/5">
                    <td className="py-3 pr-4 text-white">{s.customer_name}</td>
                    <td className="py-3 pr-4 text-slate-400">
                      {s.customer_email ? (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {s.customer_email}
                        </span>
                      ) : (
                        <span className="text-red-400">Sem e-mail</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-slate-300">
                      {[s.delivery_city, s.delivery_state].filter(Boolean).join(", ") ||
                        "—"}
                    </td>
                    <td className="py-3 pr-4 text-slate-400">
                      {formatDateShort(s.created_at)}
                    </td>
                    <td className="py-3 text-slate-400">
                      {s.ready_at ? formatDateShort(s.ready_at) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
