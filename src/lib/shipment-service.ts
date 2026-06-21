import type { SupabaseClient } from "@supabase/supabase-js";
import { sendTrackingCodeEmail } from "@/lib/email";
import { getWarehouseCity, pickRandomChinaOrigin } from "@/lib/locations";
import {
  buildWorkflowContext,
  getInitialNextAutomationAt,
  getStepScheduledDate,
  getWorkflowStep,
  isAutomationComplete,
  WORKFLOW_STEPS,
} from "@/lib/workflow";
import { generateTrackingCode, getDefaultEventTitle } from "@/lib/tracking";
import type { Shipment, ShipmentStatus } from "@/types/shipment";

export async function activateShipmentTracking(
  supabase: SupabaseClient,
  shipment: Shipment,
): Promise<{ ok: boolean; trackingCode?: string; error?: string }> {
  if (shipment.tracking_code) {
    return { ok: false, error: "Código já gerado" };
  }

  const trackingCode = generateTrackingCode();
  const origin = pickRandomChinaOrigin();
  const warehouseCity = getWarehouseCity(
    shipment.delivery_state,
    shipment.delivery_city,
  );
  const now = new Date();
  const codeSentAt = now.toISOString();
  const nextAutomationAt = getInitialNextAutomationAt(now).toISOString();
  const step = WORKFLOW_STEPS[0];
  const ctx = {
    originCity: origin.city,
    originHub: origin.hub,
    warehouseCity,
    deliveryCity: shipment.delivery_city,
  };

  const { data: updated, error: updateError } = await supabase
    .from("shipments")
    .update({
      tracking_code: trackingCode,
      code_sent_at: codeSentAt,
      origin_country: shipment.origin_country ?? "China",
      origin_city: origin.city,
      origin_hub: origin.hub,
      warehouse_city: warehouseCity,
      status: step.status,
      workflow_step: 0,
      next_automation_at: nextAutomationAt,
      code_email_sent: false,
    })
    .eq("id", shipment.id)
    .select()
    .single();

  if (updateError || !updated) {
    return { ok: false, error: "Falha ao ativar rastreio" };
  }

  await supabase.from("shipment_events").insert({
    shipment_id: shipment.id,
    status: step.status,
    title: step.title,
    description: step.description,
    location: step.location(ctx),
    occurred_at: codeSentAt,
  });

  const emailResult = await sendTrackingCodeEmail({
    shipment: updated as Shipment,
    trackingCode,
  });

  await supabase
    .from("shipments")
    .update({ code_email_sent: emailResult.ok })
    .eq("id", shipment.id);

  if (!emailResult.ok) {
    return {
      ok: true,
      trackingCode,
      error: `Código gerado, mas e-mail falhou: ${emailResult.error}`,
    };
  }

  return { ok: true, trackingCode };
}

export async function applyWorkflowStep(
  supabase: SupabaseClient,
  shipment: Shipment,
): Promise<boolean> {
  const nextIndex = shipment.workflow_step + 1;
  const step = getWorkflowStep(nextIndex);

  if (!step || !shipment.code_sent_at) return false;

  const ctx = buildWorkflowContext(shipment);
  const occurredAt = new Date().toISOString();
  const deliveryAttempts =
    step.status === "delivery_failed_1"
      ? 1
      : step.status === "delivery_failed_2"
        ? 2
        : step.status === "awaiting_reship"
          ? 3
          : shipment.delivery_attempts;

  const nextAutomationAt = isAutomationComplete(nextIndex)
    ? null
    : getStepScheduledDate(
        new Date(shipment.code_sent_at),
        nextIndex + 1,
      ).toISOString();

  const { error: updateError } = await supabase
    .from("shipments")
    .update({
      status: step.status,
      workflow_step: nextIndex,
      next_automation_at: nextAutomationAt,
      delivery_attempts: deliveryAttempts,
    })
    .eq("id", shipment.id);

  if (updateError) {
    console.error("Workflow update error:", updateError);
    return false;
  }

  await supabase.from("shipment_events").insert({
    shipment_id: shipment.id,
    status: step.status,
    title: step.title,
    description: step.description,
    location: step.location(ctx),
    occurred_at: occurredAt,
  });

  return true;
}

export async function runDueAutomations(
  supabase: SupabaseClient,
): Promise<{ processed: number; errors: number }> {
  const now = new Date().toISOString();

  const { data: due, error } = await supabase
    .from("shipments")
    .select("*")
    .not("code_sent_at", "is", null)
    .not("next_automation_at", "is", null)
    .lte("next_automation_at", now)
    .neq("status", "awaiting_reship");

  if (error || !due?.length) {
    return { processed: 0, errors: error ? 1 : 0 };
  }

  let processed = 0;
  let errors = 0;

  for (const shipment of due as Shipment[]) {
    const ok = await applyWorkflowStep(supabase, shipment);
    if (ok) processed++;
    else errors++;
  }

  return { processed, errors };
}

export function isTrackable(shipment: Shipment): boolean {
  return Boolean(shipment.tracking_code && shipment.code_sent_at);
}

export function getStatusLabel(status: ShipmentStatus): string {
  const step = WORKFLOW_STEPS.find((s) => s.status === status);
  if (step) return step.title;
  return getDefaultEventTitle(status);
}
