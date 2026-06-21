/**
 * Cria pedido de teste e envia e-mail de rastreio imediatamente.
 * Uso: node --env-file=.env.local scripts/send-test-order.mjs [email]
 */
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { randomUUID } from "crypto";

const email = process.argv[2] ?? "gianmaicon1@gmail.com";
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const CHINA_ORIGINS = [
  { city: "Shanghai", hub: "Porto Internacional de Shanghai" },
  { city: "Shenzhen", hub: "Aeroporto Internacional de Shenzhen" },
  { city: "Guangzhou", hub: "Porto de Nansha (Guangzhou)" },
];

function generateTrackingCode() {
  const year = new Date().getFullYear();
  const random = randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `BREX-${year}-${random}`;
}

function pickOrigin() {
  return CHINA_ORIGINS[Math.floor(Math.random() * CHINA_ORIGINS.length)];
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  const origin = pickOrigin();
  const now = new Date();
  const trackingCode = generateTrackingCode();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const from =
    process.env.EMAIL_FROM ?? "Brasil Express <noreply@brasilexpres.com>";
  const trackingUrl = `${appUrl}/rastreio?codigo=${encodeURIComponent(trackingCode)}`;

  const { data: shipment, error: insertError } = await supabase
    .from("shipments")
    .insert({
      tracking_code: null,
      external_order_id: `TEST-${Date.now()}`,
      customer_name: "Gian Maicon",
      customer_email: email,
      customer_phone: "+5511999999999",
      delivery_city: "São Paulo",
      delivery_state: "SP",
      order_description: "Pedido de teste — eletrônicos importados",
      origin_country: "China",
      status: "pending_internal",
      workflow_step: 0,
    })
    .select()
    .single();

  if (insertError || !shipment) {
    throw new Error(insertError?.message ?? "Falha ao criar pedido");
  }

  await supabase.from("shipment_events").insert({
    shipment_id: shipment.id,
    status: "pending_internal",
    title: "Pedido registrado",
    description: "Pedido recebido e em fila interna.",
    location: null,
  });

  const codeSentAt = now.toISOString();
  const nextAutomationAt = addDays(now, 2).toISOString();

  const { data: updated, error: updateError } = await supabase
    .from("shipments")
    .update({
      tracking_code: trackingCode,
      code_sent_at: codeSentAt,
      origin_city: origin.city,
      origin_hub: origin.hub,
      warehouse_city: "São Paulo",
      status: "posted_origin",
      workflow_step: 0,
      next_automation_at: nextAutomationAt,
      code_email_sent: false,
    })
    .eq("id", shipment.id)
    .select()
    .single();

  if (updateError || !updated) {
    throw new Error(updateError?.message ?? "Falha ao ativar rastreio");
  }

  await supabase.from("shipment_events").insert({
    shipment_id: shipment.id,
    status: "posted_origin",
    title: "Pedido postado",
    description: "Objeto postado e aceito na origem.",
    location: `${origin.city}, China`,
    occurred_at: codeSentAt,
  });

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data: mail, error: mailError } = await resend.emails.send({
    from,
    to: email,
    subject: `Brasil Express — Código de rastreio ${trackingCode}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
        <h1 style="color:#059669;font-size:22px">Brasil Express</h1>
        <p>Olá, <strong>${updated.customer_name}</strong>!</p>
        <p>Seu pedido foi postado e já pode ser rastreado.</p>
        <p style="font-size:18px"><strong>Código:</strong> <code>${trackingCode}</code></p>
        <p><a href="${trackingUrl}" style="display:inline-block;background:#059669;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Rastrear pedido</a></p>
        <p style="color:#64748b;font-size:13px">Ou acesse: ${trackingUrl}</p>
      </div>
    `,
    text: `Olá ${updated.customer_name}, seu código de rastreio é ${trackingCode}. Acompanhe em: ${trackingUrl}`,
  });

  if (mailError) {
    throw new Error(mailError.message);
  }

  await supabase
    .from("shipments")
    .update({ code_email_sent: true })
    .eq("id", shipment.id);

  console.log(JSON.stringify({
    success: true,
    order_id: shipment.id,
    tracking_code: trackingCode,
    email,
    from,
    resend_id: mail?.id,
    tracking_url: trackingUrl,
  }, null, 2));
}

main().catch((err) => {
  console.error("Erro:", err.message);
  process.exit(1);
});
