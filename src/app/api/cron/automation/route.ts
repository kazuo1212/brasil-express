import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { runDueAutomations } from "@/lib/shipment-service";

function verifyCronSecret(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";

  const header =
    request.headers.get("x-cron-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  return header === secret;
}

export async function GET(request: NextRequest) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const result = await runDueAutomations(supabase);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Cron automation error:", error);
    return NextResponse.json({ error: "Falha na automação" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
