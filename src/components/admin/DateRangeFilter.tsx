"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface DateFilterValue {
  period: string;
  from: string;
  to: string;
}

interface DateRangeFilterProps {
  value: DateFilterValue;
  onChange: (value: DateFilterValue) => void;
}

const PRESETS = [
  { id: "7d", label: "7 dias" },
  { id: "30d", label: "30 dias" },
  { id: "90d", label: "90 dias" },
  { id: "365d", label: "1 ano" },
  { id: "all", label: "Tudo" },
];

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  function selectPreset(period: string) {
    const to = todayISO();
    let from = daysAgoISO(29);

    if (period === "7d") from = daysAgoISO(6);
    else if (period === "90d") from = daysAgoISO(89);
    else if (period === "365d") from = daysAgoISO(364);
    else if (period === "all") from = "2020-01-01";

    onChange({ period, from, to });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Tabs value={value.period} onValueChange={selectPreset}>
        <TabsList className="h-auto flex-wrap bg-white/5">
          {PRESETS.map((preset) => (
            <TabsTrigger
              key={preset.id}
              value={preset.id}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              {preset.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex items-end gap-2">
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">De</Label>
          <Input
            type="date"
            value={value.from}
            onChange={(e) =>
              onChange({ period: "custom", from: e.target.value, to: value.to })
            }
            className="h-9 border-white/10 bg-white/5 text-white"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">Até</Label>
          <Input
            type="date"
            value={value.to}
            onChange={(e) =>
              onChange({ period: "custom", from: value.from, to: e.target.value })
            }
            className="h-9 border-white/10 bg-white/5 text-white"
          />
        </div>
      </div>
    </div>
  );
}

export function buildQueryParams(filter: DateFilterValue): string {
  const params = new URLSearchParams();
  params.set("period", filter.period);
  if (filter.period === "custom" || filter.from) params.set("from", filter.from);
  if (filter.period === "custom" || filter.to) params.set("to", filter.to);
  return params.toString();
}
