import { STATUS_LABELS } from "@/lib/constants";
import type { ShipmentStatus } from "@/types/shipment";
import { Badge, type BadgeProps } from "@/components/ui/badge";

const STATUS_VARIANT: Record<ShipmentStatus, BadgeProps["variant"]> = {
  pending_internal: "muted",
  received: "muted",
  processing: "info",
  posted_origin: "success",
  to_hub: "info",
  in_transit_international: "info",
  entered_brazil: "info",
  customs: "warning",
  customs_released: "success",
  at_warehouse: "info",
  in_transit_national: "info",
  out_for_delivery: "warning",
  delivery_failed_1: "destructive",
  delivery_failed_2: "destructive",
  awaiting_reship: "destructive",
  delivered: "success",
  exception: "destructive",
};

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABELS[status]}</Badge>
  );
}
