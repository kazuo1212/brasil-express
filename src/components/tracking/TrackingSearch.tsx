"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { normalizeTrackingCode } from "@/lib/tracking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TrackingSearchProps {
  initialCode?: string;
  compact?: boolean;
  variant?: "light" | "dark";
}

export function TrackingSearch({
  initialCode = "",
  compact = false,
  variant = "light",
}: TrackingSearchProps) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isDark = variant === "dark";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalized = normalizeTrackingCode(code);
    if (!normalized) return;

    setLoading(true);
    router.push(`/rastreio?codigo=${encodeURIComponent(normalized)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-full ${compact ? "max-w-xl" : ""}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-2">
          <Label
            htmlFor="tracking-code"
            className={isDark ? "text-slate-200" : undefined}
          >
            Código de rastreio
          </Label>
          <Input
            id="tracking-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Ex: BREX-2026-A1B2C3D4"
            className={
              isDark
                ? "h-11 border-white/20 bg-white/10 text-white placeholder:text-slate-400"
                : "h-11 font-mono"
            }
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="h-11 w-full sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" />
              Buscando...
            </>
          ) : (
            <>
              <Search />
              Rastrear
            </>
          )}
        </Button>
      </div>
      {!compact && (
        <p
          className={`mt-2 text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}
        >
          Código enviado por e-mail ou WhatsApp após confirmação do pedido.
        </p>
      )}
    </form>
  );
}
