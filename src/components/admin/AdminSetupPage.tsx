"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Loader2,
  Mail,
  Shield,
  XCircle,
} from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SetupResponse {
  projectRef: string;
  migration: {
    schemaReady: boolean;
    hasDbCredentials: boolean;
    applied: string[];
    pending: string[];
  };
  email: {
    configured: boolean;
    mode: string;
    from: string;
    hint: string;
  };
  cron: {
    configured: boolean;
    path: string;
  };
}

export function AdminSetupPage() {
  const [data, setData] = useState<SetupResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [migrating, setMigrating] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/setup");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao carregar");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleMigrate() {
    setMigrating(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ databasePassword: password || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Falha na migration");

      setMessage(json.message);
      setPassword("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao migrar");
    } finally {
      setMigrating(false);
    }
  }

  async function handleTestEmail() {
    setTestingEmail(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/admin/setup/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Falha no teste");

      setMessage(json.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro no teste de e-mail");
    } finally {
      setTestingEmail(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <AdminHeader
        title="Configuração"
        subtitle="Banco de dados, e-mail e automação do fluxo de pedidos"
      />

      {message && (
        <Card className="mb-6 border-emerald-500/30 bg-emerald-500/10">
          <CardContent className="py-4 text-sm text-emerald-700">{message}</CardContent>
        </Card>
      )}

      {error && (
        <Card className="mb-6 border-red-500/30 bg-red-500/10">
          <CardContent className="py-4 text-sm text-red-400">{error}</CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-white">
              <Database className="h-5 w-5 text-primary" />
              Banco de dados
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <StatusRow
              ok={data?.migration.schemaReady ?? false}
              label="Schema do fluxo automatizado"
            />

            {!data?.migration.schemaReady && (
              <>
                <p>
                  Cole a senha do Postgres do projeto{" "}
                  <strong className="text-white">{data?.projectRef}</strong> em
                  Supabase → Settings → Database → Database password.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="db-password" className="text-slate-400">
                    Senha do banco
                  </Label>
                  <Input
                    id="db-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Senha do Postgres"
                    className="border-white/10 bg-white/5 text-white"
                  />
                </div>
                <Button onClick={handleMigrate} disabled={migrating || !password}>
                  {migrating ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Aplicando...
                    </>
                  ) : (
                    "Aplicar migrations"
                  )}
                </Button>
              </>
            )}

            {!!data?.migration.applied.length && (
              <ul className="space-y-1 text-xs text-slate-500">
                {data.migration.applied.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-white">
              <Mail className="h-5 w-5 text-primary" />
              E-mail ao cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <StatusRow
              ok={data?.email.configured ?? false}
              label={
                data?.email.configured
                  ? "Resend configurado"
                  : "Modo desenvolvimento (log no terminal)"
              }
            />

            <div className="rounded-lg border border-white/10 bg-black/20 p-4 space-y-3">
              <p className="font-medium text-white">Como enviar e-mails de verdade</p>
              <ol className="list-decimal space-y-2 pl-4 text-slate-400">
                <li>
                  Crie conta em{" "}
                  <a
                    href="https://resend.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline"
                  >
                    resend.com
                  </a>{" "}
                  (grátis: 100 e-mails/dia).
                </li>
                <li>Em API Keys, crie uma chave e coloque em <code className="text-slate-300">RESEND_API_KEY</code> no <code className="text-slate-300">.env.local</code>.</li>
                <li>
                  Para testar rápido: use{" "}
                  <code className="text-slate-300">EMAIL_FROM=Brasil Express &lt;onboarding@resend.dev&gt;</code>{" "}
                  — só envia para o e-mail da sua conta Resend.
                </li>
                <li>
                  Em produção: verifique seu domínio no Resend e use{" "}
                  <code className="text-slate-300">EMAIL_FROM=Brasil Express &lt;noreply@seudominio.com.br&gt;</code>.
                </li>
              </ol>
            </div>

            <p className="text-xs text-slate-500">
              Remetente atual: {data?.email.from}
            </p>
            <p className="text-xs text-slate-500">{data?.email.hint}</p>

            {data?.email.configured && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="test-email" className="text-slate-400">
                    Testar envio
                  </Label>
                  <Input
                    id="test-email"
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="border-white/10 bg-white/5 text-white"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={handleTestEmail}
                  disabled={testingEmail || !testEmail}
                  className="border-white/10 text-white"
                >
                  {testingEmail ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Enviar teste"
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-white/5 lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-white">
              <Shield className="h-5 w-5 text-primary" />
              Automação de status
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-300 space-y-2">
            <StatusRow
              ok={data?.cron.configured ?? false}
              label="CRON_SECRET configurado (produção)"
            />
            <p>
              O cron chama <code className="text-slate-300">{data?.cron.path}</code>{" "}
              uma vez por dia para avançar os status automaticamente. Em
              desenvolvimento funciona sem secret; na Vercel defina{" "}
              <code className="text-slate-300">CRON_SECRET</code> e reinicie o app.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function StatusRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      {ok ? (
        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
      ) : (
        <XCircle className="h-5 w-5 text-amber-400" />
      )}
      <span className={ok ? "text-emerald-300" : "text-amber-200"}>{label}</span>
    </div>
  );
}
