import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { verifyWebhookSecret } from "@/lib/webhook-auth";
import type { WebhookCreatePayload } from "@/types/shipment";

export async function POST(request: NextRequest) {
  if (!verifyWebhookSecret(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  let body: WebhookCreatePayload;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!body.customer?.name?.trim()) {
    return NextResponse.json(
      { error: "Campo obrigatório: customer.name" },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();

  const { data: shipment, error: shipmentError } = await supabase
    .from("shipments")
    .insert({
      tracking_code: null,
      external_order_id: body.order?.external_id ?? null,
      customer_name: body.customer.name.trim(),
      customer_email: body.customer.email ?? null,
      customer_phone: body.customer.phone ?? null,
      customer_document: body.customer.document ?? null,
      delivery_street: body.customer.address?.street ?? null,
      delivery_city: body.customer.address?.city ?? null,
      delivery_state: body.customer.address?.state ?? null,
      delivery_zip: body.customer.address?.zip ?? null,
      order_description: body.order?.description ?? null,
      origin_country: body.order?.origin_country ?? "China",
      weight_kg: body.order?.weight_kg ?? null,
      status: "pending_internal",
      workflow_step: 0,
    })
    .select()
    .single();

  if (shipmentError || !shipment) {
    console.error("Erro ao criar envio:", shipmentError);
    return NextResponse.json(
      { error: "Falha ao registrar pedido" },
      { status: 500 },
    );
  }

  await supabase.from("shipment_events").insert({
    shipment_id: shipment.id,
    status: "pending_internal",
    title: "Pedido registrado",
    description:
      "Pedido recebido e em fila interna. O código de rastreio será enviado ao cliente após 2 dias úteis.",
    location: null,
  });

  return NextResponse.json(
    {
      success: true,
      message:
        "Pedido registrado. Código de rastreio será liberado após 2 dias úteis pelo painel admin.",
      order_id: shipment.id,
      shipment,
    },
    { status: 201 },
  );
}

export async function GET() {
  return NextResponse.json({
    endpoint: "/api/webhook",
    method: "POST",
    description:
      "Registra pedido internamente. Código de rastreio NÃO é gerado na criação — aguarda 2 dias úteis e liberação no admin.",
    headers: {
      "Content-Type": "application/json",
      "x-webhook-secret": "WEBHOOK_SECRET (se configurado)",
    },
    body: {
      customer: {
        name: "João Silva",
        email: "joao@email.com",
        phone: "+5511999999999",
        address: { city: "São Paulo", state: "SP" },
      },
      order: {
        external_id: "ORD-12345",
        description: "Eletrônicos importados",
        origin_country: "China",
      },
    },
  });
}
