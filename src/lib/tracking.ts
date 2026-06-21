import type { ShipmentStatus } from "@/types/shipment";
import { STATUS_LABELS } from "@/lib/constants";

const TRACKING_PREFIX = "BREX";

export function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `${TRACKING_PREFIX}-${year}-${random}`;
}

export function normalizeTrackingCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidTrackingCode(code: string): boolean {
  const normalized = normalizeTrackingCode(code);
  return /^BREX-\d{4}-[A-Z0-9]{8}$/.test(normalized);
}

export function getDefaultEventTitle(status: ShipmentStatus): string {
  return STATUS_LABELS[status];
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatDateShort(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}
