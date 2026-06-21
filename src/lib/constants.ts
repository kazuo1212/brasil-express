import type { ShipmentStatus } from "@/types/shipment";
import { PUBLIC_TRACKING_ORDER } from "@/lib/workflow";

export const STATUS_LABELS: Record<ShipmentStatus, string> = {
  pending_internal: "Aguardando liberação interna",
  received: "Pedido recebido",
  processing: "Em processamento",
  posted_origin: "Pedido postado",
  to_hub: "Transporte para hub",
  in_transit_international: "Em trânsito internacional",
  entered_brazil: "Entrou no Brasil",
  customs: "Fiscalização aduaneira",
  customs_released: "Liberado pela alfândega",
  at_warehouse: "No galpão regional",
  in_transit_national: "Em trânsito nacional",
  out_for_delivery: "Saiu para entrega",
  delivery_failed_1: "Tentativa 1 de 3 — falhou",
  delivery_failed_2: "Tentativa 2 de 3 — falhou",
  awaiting_reship: "Reenvio programado",
  delivered: "Entregue",
  exception: "Ocorrência / pendência",
};

export const STATUS_ORDER: ShipmentStatus[] = PUBLIC_TRACKING_ORDER;

export const STATUS_COLORS: Record<ShipmentStatus, string> = {
  pending_internal: "bg-slate-600",
  received: "bg-slate-500",
  processing: "bg-blue-500",
  posted_origin: "bg-emerald-600",
  to_hub: "bg-teal-500",
  in_transit_international: "bg-indigo-500",
  entered_brazil: "bg-violet-500",
  customs: "bg-amber-500",
  customs_released: "bg-lime-600",
  at_warehouse: "bg-cyan-600",
  in_transit_national: "bg-cyan-500",
  out_for_delivery: "bg-orange-500",
  delivery_failed_1: "bg-red-400",
  delivery_failed_2: "bg-red-500",
  awaiting_reship: "bg-rose-600",
  delivered: "bg-emerald-500",
  exception: "bg-red-500",
};

export const STATUS_HEX: Record<ShipmentStatus, string> = {
  pending_internal: "#475569",
  received: "#64748b",
  processing: "#3b82f6",
  posted_origin: "#059669",
  to_hub: "#14b8a6",
  in_transit_international: "#6366f1",
  entered_brazil: "#8b5cf6",
  customs: "#f59e0b",
  customs_released: "#65a30d",
  at_warehouse: "#0891b2",
  in_transit_national: "#06b6d4",
  out_for_delivery: "#f97316",
  delivery_failed_1: "#f87171",
  delivery_failed_2: "#ef4444",
  awaiting_reship: "#e11d48",
  delivered: "#10b981",
  exception: "#ef4444",
};

export const COMPANY = {
  name: "Brasil Express",
  tagline: "Transporte de produtos importados com segurança e agilidade",
  phone: "+55 (11) 4002-8922",
  email: "contato@brasilexpress.com.br",
  cnpj: "00.000.000/0001-00",
};
