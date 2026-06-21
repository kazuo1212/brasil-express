import { MapPin } from "lucide-react";
import { ShipmentStatusBadge } from "@/components/shipment-status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { STATUS_HEX, STATUS_LABELS, STATUS_ORDER } from "@/lib/constants";
import { formatDate, formatDateShort } from "@/lib/tracking";
import type { Shipment, ShipmentEvent, ShipmentStatus } from "@/types/shipment";

interface TrackingResultProps {
  shipment: Shipment;
  events: ShipmentEvent[];
}

export function TrackingResult({ shipment, events }: TrackingResultProps) {
  const currentIndex = STATUS_ORDER.indexOf(shipment.status);
  const isException = shipment.status === "exception";
  const progressValue =
    currentIndex >= 0
      ? Math.max(8, (currentIndex / Math.max(STATUS_ORDER.length - 1, 1)) * 100)
      : 8;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardDescription>Código de rastreio</CardDescription>
            <CardTitle className="font-mono text-2xl tracking-wide">
              {shipment.tracking_code}
            </CardTitle>
          </div>
          <ShipmentStatusBadge status={shipment.status} />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoItem label="Destinatário" value={shipment.customer_name} />
            <InfoItem
              label="Origem"
              value={shipment.origin_country ?? "Internacional"}
            />
            <InfoItem
              label="Pedido"
              value={
                shipment.order_description ?? shipment.external_order_id ?? "—"
              }
            />
            <InfoItem
              label="Registrado em"
              value={formatDateShort(shipment.created_at)}
            />
          </div>

          {!isException && (
            <div className="mt-10 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">Progresso do envio</span>
                <span className="text-muted-foreground">
                  {Math.round(progressValue)}%
                </span>
              </div>
              <Progress value={progressValue} className="h-2" />
              <div className="flex gap-3 overflow-x-auto pb-2">
                {STATUS_ORDER.map((status, index) => {
                  const active = currentIndex >= 0 && index <= currentIndex;
                  return (
                    <div
                      key={status}
                      className="flex min-w-[72px] shrink-0 flex-col items-center gap-2 text-center"
                    >
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{
                          backgroundColor: active
                            ? STATUS_HEX[status]
                            : "var(--muted)",
                          color: active ? "#fff" : "var(--muted-foreground)",
                        }}
                      >
                        {active ? "✓" : index + 1}
                      </div>
                      <span className="text-[10px] leading-tight text-muted-foreground">
                        {STATUS_LABELS[status]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de movimentações</CardTitle>
          <CardDescription>
            Todas as atualizações registradas para este envio
          </CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma movimentação registrada ainda.
            </p>
          ) : (
            <div className="space-y-0">
              {events.map((event, index) => (
                <TimelineItem
                  key={event.id}
                  event={event}
                  isFirst={index === 0}
                  isLast={index === events.length - 1}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/60 px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function TimelineItem({
  event,
  isFirst,
  isLast,
}: {
  event: ShipmentEvent;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div className="relative flex gap-4 pb-8 last:pb-0">
      {!isLast && (
        <div className="absolute left-[11px] top-7 h-[calc(100%-12px)] w-px bg-border" />
      )}
      <div
        className="relative z-10 mt-1 h-6 w-6 shrink-0 rounded-full border-2 border-background"
        style={{
          backgroundColor: isFirst
            ? STATUS_HEX[event.status as ShipmentStatus]
            : "var(--background)",
          boxShadow: isFirst
            ? `0 0 0 2px ${STATUS_HEX[event.status as ShipmentStatus]}`
            : "0 0 0 2px var(--border)",
        }}
      />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold">{event.title}</p>
          <time className="text-sm text-muted-foreground">
            {formatDate(event.occurred_at)}
          </time>
        </div>
        {event.description && (
          <p className="text-sm text-muted-foreground">{event.description}</p>
        )}
        {event.location && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {event.location}
          </p>
        )}
        {!isLast && <Separator />}
      </div>
    </div>
  );
}
