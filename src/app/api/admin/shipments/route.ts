import { NextRequest, NextResponse } from "next/server";
import { filterShipments } from "@/lib/admin-metrics";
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
  const status = params.get("status");
  const search = params.get("search");
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(50, Math.max(10, Number(params.get("limit") ?? 20)));

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .gte("created_at", range.from.toISOString())
      .lte("created_at", range.to.toISOString())
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao listar pedidos:", error);
      return NextResponse.json(
        { error: "Falha ao carregar pedidos" },
        { status: 500 },
      );
    }

    const filtered = filterShipments(data ?? [], { range, status, search });
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const shipments = filtered.slice(offset, offset + limit);

    return NextResponse.json({
      shipments,
      pagination: { page, limit, total, totalPages },
      range: {
        from: range.from.toISOString().slice(0, 10),
        to: range.to.toISOString().slice(0, 10),
        period: range.period,
      },
    });
  } catch (error) {
    console.error("Erro ao listar pedidos:", error);
    return NextResponse.json(
      { error: "Serviço indisponível" },
      { status: 503 },
    );
  }
}
