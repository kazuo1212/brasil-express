import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  getDefaultEventTitle,
  normalizeTrackingCode,
} from "@/lib/tracking";
import { verifyWebhookSecret } from "@/lib/webhook-auth";
import type { ShipmentStatus, WebhookStatusPayload } from "@/types/shipment";

const VALID_STATUSES: ShipmentStatus[] = [
  "received",
  "processing",
  "in_transit_international",
  "customs",
  "in_transit_national",
  "out_for_delivery",
  "delivered",
  "exception",
];

export async function POST(request: NextRequest) {
  if (!verifyWebhookSecret(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  let body: WebhookStatusPayload;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!body.tracking_code?.trim()) {
    return NextResponse.json(
      { error: "Campo obrigatório: tracking_code" },
      { status: 400 },
    );
  }

  if (!body.status || !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json(
      { error: "Status inválido", valid_statuses: VALID_STATUSES },
      { status: 400 },
    );
  }

  const trackingCode = normalizeTrackingCode(body.tracking_code);
  const supabase = getSupabaseAdmin();

  const { data: shipment, error: findError } = await supabase
    .from("shipments")
    .select("id, tracking_code, status")
    .eq("tracking_code", trackingCode)
    .single();

  if (findError || !shipment) {
    return NextResponse.json(
      { error: "Código de rastreio não encontrado" },
      { status: 404 },
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("shipments")
    .update({ status: body.status })
    .eq("id", shipment.id)
    .select()
    .single();

  if (updateError || !updated) {
    console.error("Erro ao atualizar status:", updateError);
    return NextResponse.json(
      { error: "Falha ao atualizar status" },
      { status: 500 },
    );
  }

  const { error: eventError } = await supabase.from("shipment_events").insert({
    shipment_id: shipment.id,
    status: body.status,
    title: body.title ?? getDefaultEventTitle(body.status),
    description: body.description ?? null,
    location: body.location ?? null,
    occurred_at: body.occurred_at ?? new Date().toISOString(),
  });

  if (eventError) {
    console.error("Erro ao criar evento:", eventError);
  }

  return NextResponse.json({
    success: true,
    shipment: updated,
  });
}
