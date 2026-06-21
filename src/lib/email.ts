import { Resend } from "resend";
import { COMPANY } from "@/lib/constants";
import type { Shipment } from "@/types/shipment";

interface SendTrackingEmailParams {
  shipment: Shipment;
  trackingCode: string;
}

function buildEmailContent(shipment: Shipment, trackingCode: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const trackingUrl = `${appUrl}/rastreio?codigo=${encodeURIComponent(trackingCode)}`;

  const subject = `${COMPANY.name} — Código de rastreio ${trackingCode}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
      <h1 style="color:#059669;font-size:22px">${COMPANY.name}</h1>
      <p>Olá, <strong>${shipment.customer_name}</strong>!</p>
      <p>Seu pedido foi postado e já pode ser rastreado.</p>
      <p style="font-size:18px"><strong>Código:</strong> <code>${trackingCode}</code></p>
      <p><a href="${trackingUrl}" style="display:inline-block;background:#059669;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Rastrear pedido</a></p>
      <p style="color:#64748b;font-size:13px">Ou acesse: ${trackingUrl}</p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0" />
      <p style="color:#64748b;font-size:12px">${COMPANY.name} · ${COMPANY.email}</p>
    </div>
  `;
  const text = `Olá ${shipment.customer_name}, seu código de rastreio é ${trackingCode}. Acompanhe em: ${trackingUrl}`;

  return { subject, html, text, trackingUrl };
}

export async function sendTrackingCodeEmail({
  shipment,
  trackingCode,
}: SendTrackingEmailParams): Promise<{ ok: boolean; error?: string }> {
  if (!shipment.customer_email?.trim()) {
    return { ok: false, error: "Cliente sem e-mail cadastrado" };
  }

  const { subject, html, text, trackingUrl } = buildEmailContent(
    shipment,
    trackingCode,
  );

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.EMAIL_FROM?.trim() ??
    `${COMPANY.name} <onboarding@resend.dev>`;

  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const { error } = await resend.emails.send({
        from,
        to: shipment.customer_email.trim(),
        subject,
        html,
        text,
      });

      if (error) {
        console.error("Resend error:", error);
        return { ok: false, error: error.message ?? "Falha ao enviar e-mail" };
      }

      return { ok: true };
    } catch (error) {
      console.error("Email send error:", error);
      return { ok: false, error: "Falha ao enviar e-mail" };
    }
  }

  console.log("=== E-MAIL (modo dev — configure RESEND_API_KEY) ===");
  console.log("Para:", shipment.customer_email);
  console.log("De:", from);
  console.log("Assunto:", subject);
  console.log("Código:", trackingCode);
  console.log("URL:", trackingUrl);
  return { ok: true };
}

export async function sendTestEmail(to: string): Promise<{ ok: boolean; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.EMAIL_FROM?.trim() ??
    `${COMPANY.name} <onboarding@resend.dev>`;

  if (!resendKey) {
    return { ok: false, error: "RESEND_API_KEY não configurada" };
  }

  const resend = new Resend(resendKey);
  const { error } = await resend.emails.send({
    from,
    to,
    subject: `${COMPANY.name} — Teste de e-mail`,
    html: `<p>Se você recebeu isto, o envio de códigos de rastreio está funcionando.</p>`,
    text: "Se você recebeu isto, o envio de códigos de rastreio está funcionando.",
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
