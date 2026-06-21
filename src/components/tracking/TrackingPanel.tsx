"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { TrackingSearch } from "./TrackingSearch";
import { TrackingResult } from "./TrackingResult";
import { Card, CardContent } from "@/components/ui/card";
import type { TrackingResponse } from "@/types/shipment";

interface TrackingPanelProps {
  initialCode?: string;
  compact?: boolean;
}

export function TrackingPanel({ initialCode = "", compact = false }: TrackingPanelProps) {
  const [code, setCode] = useState(initialCode);
  const [data, setData] = useState<TrackingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchTracking = useCallback(async (trackingCode: string) => {
    if (!trackingCode.trim()) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(
        `/api/rastreio?codigo=${encodeURIComponent(trackingCode.trim())}`,
      );
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Erro ao buscar rastreio");
        return;
      }

      setData(json as TrackingResponse);
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setCode(initialCode);
    if (initialCode.trim()) {
      fetchTracking(initialCode);
    }
  }, [initialCode, fetchTracking]);

  return (
    <div className="w-full">
      {!compact && (
        <div className="mb-8">
          <TrackingSearch initialCode={code} variant="light" />
        </div>
      )}

      {loading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Consultando envio...</p>
          </CardContent>
        </Card>
      )}

      {error && !loading && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <p className="font-semibold text-destructive">{error}</p>
            <p className="text-sm text-muted-foreground">
              Verifique se o código está correto e tente novamente.
            </p>
          </CardContent>
        </Card>
      )}

      {data && !loading && (
        <TrackingResult shipment={data.shipment} events={data.events} />
      )}
    </div>
  );
}
