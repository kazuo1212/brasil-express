import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  buildDatabaseUrl,
  getMigrationStatus,
  getProjectRefFromEnv,
  runPendingMigrations,
} from "@/lib/db-migrate";
import { getSupabaseAdmin } from "@/lib/supabase";

async function checkColumnsViaApi(): Promise<boolean> {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("shipments")
      .select("code_sent_at")
      .limit(1);

    return !error;
  } catch {
    return false;
  }
}

function getEmailStatus() {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const from = process.env.EMAIL_FROM ?? "Brasil Express <onboarding@resend.dev>";

  return {
    configured: hasResend,
    mode: hasResend ? "resend" : "dev_log",
    from,
    hint: hasResend
      ? "E-mails reais via Resend."
      : "Sem RESEND_API_KEY: o código é gerado e o e-mail aparece no log do servidor (terminal).",
  };
}

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const schemaViaApi = await checkColumnsViaApi();
  const email = getEmailStatus();
  const projectRef = getProjectRefFromEnv();

  let migration = {
    schemaReady: schemaViaApi,
    hasDbCredentials: Boolean(
      process.env.DATABASE_URL || process.env.SUPABASE_DB_PASSWORD,
    ),
    applied: [] as string[],
    pending: [] as string[],
  };

  if (process.env.DATABASE_URL || process.env.SUPABASE_DB_PASSWORD) {
    try {
      const url =
        process.env.DATABASE_URL ??
        buildDatabaseUrl(process.env.SUPABASE_DB_PASSWORD!, projectRef);
      const status = await getMigrationStatus(url);
      migration = {
        schemaReady: schemaViaApi || status.ready,
        hasDbCredentials: true,
        applied: status.applied,
        pending: status.pending,
      };
    } catch {
      // mantém status via API
    }
  }

  return NextResponse.json({
    projectRef,
    migration,
    email,
    cron: {
      configured: Boolean(process.env.CRON_SECRET?.trim()),
      path: "/api/cron/automation",
    },
  });
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  let body: { databasePassword?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const password =
    body.databasePassword?.trim() || process.env.SUPABASE_DB_PASSWORD?.trim();

  if (!password && !process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        error:
          "Informe a senha do banco (Supabase → Project Settings → Database → Database password)",
      },
      { status: 400 },
    );
  }

  try {
    const url =
      process.env.DATABASE_URL ??
      buildDatabaseUrl(password!, getProjectRefFromEnv());
    const result = await runPendingMigrations(url);
    const schemaReady = await checkColumnsViaApi();

    return NextResponse.json({
      success: true,
      applied: result.applied,
      schemaReady,
      message:
        result.applied.length > 0
          ? `${result.applied.length} migration(s) aplicada(s).`
          : "Nenhuma migration pendente.",
    });
  } catch (error) {
    console.error("Migration error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Falha ao aplicar migrations",
      },
      { status: 500 },
    );
  }
}
