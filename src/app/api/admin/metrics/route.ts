import { NextRequest, NextResponse } from "next/server";
import { computeMetrics } from "@/lib/admin-metrics";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { resolveDateRange } from "@/lib/admin-date";

export async function GET(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const params = request.nextUrl.searchParams;
  const range = resolveDateRange(
    params.get("period"),
    params.get("from"),
    params.get("to"),
  );

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .gte("created_at", range.from.toISOString())
      .lte("created_at", range.to.toISOString())
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao buscar métricas:", error);
      return NextResponse.json(
        { error: "Falha ao carregar métricas" },
        { status: 500 },
      );
    }

    const metrics = computeMetrics(data ?? [], range);
    return NextResponse.json(metrics);
  } catch (error) {
    console.error("Erro no painel admin:", error);
    return NextResponse.json(
      { error: "Serviço indisponível" },
      { status: 503 },
    );
  }
}
