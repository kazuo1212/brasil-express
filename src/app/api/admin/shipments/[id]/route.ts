import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { getDefaultEventTitle } from "@/lib/tracking";
import type { ShipmentStatus } from "@/types/shipment";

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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  let body: {
    status?: ShipmentStatus;
    description?: string;
    location?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!body.status || !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { data: updated, error: updateError } = await supabase
    .from("shipments")
    .update({ status: body.status })
    .eq("id", id)
    .select()
    .single();

  if (updateError || !updated) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }

  await supabase.from("shipment_events").insert({
    shipment_id: id,
    status: body.status,
    title: getDefaultEventTitle(body.status),
    description: body.description ?? "Status atualizado pelo painel admin.",
    location: body.location ?? null,
  });

  return NextResponse.json({ success: true, shipment: updated });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  const supabase = getSupabaseAdmin();

  const { data: shipment, error } = await supabase
    .from("shipments")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !shipment) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }

  const { data: events } = await supabase
    .from("shipment_events")
    .select("*")
    .eq("shipment_id", id)
    .order("occurred_at", { ascending: false });

  return NextResponse.json({ shipment, events: events ?? [] });
}
