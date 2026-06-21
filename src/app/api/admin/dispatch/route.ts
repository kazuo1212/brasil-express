import { NextRequest, NextResponse } from "next/server";
import {
  countBrazilBusinessDays,
  getCodeEligibleAt,
  isEligibleForCodeSend,
} from "@/lib/business-days";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { activateShipmentTracking, runDueAutomations } from "@/lib/shipment-service";
import type { DispatchQueue, DispatchShipment, Shipment } from "@/types/shipment";

function classifyShipment(shipment: Shipment): {
  queue: DispatchQueue;
  readyAt: string | null;
  businessDaysElapsed: number;
} {
  if (shipment.tracking_code) {
    return {
      queue: "sent",
      readyAt: shipment.code_sent_at,
      businessDaysElapsed: countBrazilBusinessDays(
        new Date(shipment.created_at),
        new Date(shipment.code_sent_at ?? new Date()),
      ),
    };
  }

  const readyAt = getCodeEligibleAt(shipment.created_at);
  const eligible = isEligibleForCodeSend(shipment.created_at);

  return {
    queue: eligible ? "ready" : "waiting",
    readyAt: readyAt.toISOString(),
    businessDaysElapsed: countBrazilBusinessDays(
      new Date(shipment.created_at),
      new Date(),
    ),
  };
}

export async function GET(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const queue = request.nextUrl.searchParams.get("queue") as DispatchQueue | null;

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Falha ao carregar fila" }, { status: 500 });
    }

    const classified = (data ?? []).map((s) => {
      const info = classifyShipment(s as Shipment);
      return {
        ...(s as Shipment),
        dispatch_queue: info.queue,
        ready_at: info.readyAt,
        business_days_elapsed: info.businessDaysElapsed,
      } satisfies DispatchShipment;
    });

    const filtered = queue
      ? classified.filter((s) => s.dispatch_queue === queue)
      : classified;

    const summary = {
      waiting: classified.filter((s) => s.dispatch_queue === "waiting").length,
      ready: classified.filter((s) => s.dispatch_queue === "ready").length,
      sent: classified.filter((s) => s.dispatch_queue === "sent").length,
    };

    return NextResponse.json({ shipments: filtered, summary });
  } catch (error) {
    console.error("Dispatch GET error:", error);
    return NextResponse.json({ error: "Serviço indisponível" }, { status: 503 });
  }
}

export async function POST() {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .is("tracking_code", null)
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Falha ao buscar pedidos" }, { status: 500 });
    }

    const ready = (data ?? []).filter((s) =>
      isEligibleForCodeSend((s as Shipment).created_at),
    ) as Shipment[];

    if (ready.length === 0) {
      return NextResponse.json({
        success: true,
        processed: 0,
        message: "Nenhum pedido elegível para envio de código",
      });
    }

    const results: Array<{
      id: string;
      tracking_code?: string;
      error?: string;
    }> = [];

    for (const shipment of ready) {
      const result = await activateShipmentTracking(supabase, shipment);
      results.push({
        id: shipment.id,
        tracking_code: result.trackingCode,
        error: result.error,
      });
    }

    const successCount = results.filter((r) => r.tracking_code).length;

    await runDueAutomations(supabase);

    return NextResponse.json({
      success: true,
      processed: successCount,
      total: ready.length,
      results,
    });
  } catch (error) {
    console.error("Dispatch POST error:", error);
    return NextResponse.json({ error: "Serviço indisponível" }, { status: 503 });
  }
}
