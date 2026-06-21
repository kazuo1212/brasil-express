import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { isTrackable } from "@/lib/shipment-service";
import { normalizeTrackingCode } from "@/lib/tracking";
import type { Shipment, TrackingResponse } from "@/types/shipment";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("codigo");

  if (!code?.trim()) {
    return NextResponse.json(
      { error: "Informe o parâmetro codigo" },
      { status: 400 },
    );
  }

  return fetchTracking(normalizeTrackingCode(code));
}

export async function POST(request: NextRequest) {
  let code: string | undefined;

  try {
    const body = await request.json();
    code = body.codigo ?? body.tracking_code;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!code?.trim()) {
    return NextResponse.json(
      { error: "Informe codigo ou tracking_code" },
      { status: 400 },
    );
  }

  return fetchTracking(normalizeTrackingCode(code));
}

async function fetchTracking(trackingCode: string) {
  try {
    const supabase = getSupabaseAdmin();

    const { data: shipment, error: shipmentError } = await supabase
      .from("shipments")
      .select("*")
      .eq("tracking_code", trackingCode)
      .single();

    if (shipmentError || !shipment) {
      return NextResponse.json(
        { error: "Código de rastreio não encontrado" },
        { status: 404 },
      );
    }

    if (!isTrackable(shipment as Shipment)) {
      return NextResponse.json(
        { error: "Código de rastreio ainda não está ativo" },
        { status: 404 },
      );
    }

    const { data: events, error: eventsError } = await supabase
      .from("shipment_events")
      .select("*")
      .eq("shipment_id", shipment.id)
      .order("occurred_at", { ascending: false });

    if (eventsError) {
      console.error("Erro ao buscar eventos:", eventsError);
      return NextResponse.json(
        { error: "Falha ao buscar histórico" },
        { status: 500 },
      );
    }

    const response: TrackingResponse = {
      shipment: shipment as Shipment,
      events: events ?? [],
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Erro no rastreamento:", error);
    return NextResponse.json(
      { error: "Serviço temporariamente indisponível" },
      { status: 503 },
    );
  }
}
