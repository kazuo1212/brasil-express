import { TrendingDown, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  trend?: number | null;
  accent?: "emerald" | "blue" | "amber" | "red" | "slate";
}

const accentStyles = {
  emerald: "border-emerald-500/20 bg-emerald-500/5",
  blue: "border-blue-500/20 bg-blue-500/5",
  amber: "border-amber-500/20 bg-amber-500/5",
  red: "border-red-500/20 bg-red-500/5",
  slate: "border-white/10 bg-white/5",
};

export function MetricCard({
  label,
  value,
  sublabel,
  trend,
  accent = "slate",
}: MetricCardProps) {
  return (
    <Card className={cn("border", accentStyles[accent])}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-slate-400">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold tracking-tight text-white">{value}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          {sublabel && <p className="text-xs text-slate-500">{sublabel}</p>}
          {trend != null && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs font-semibold",
                trend >= 0 ? "text-emerald-400" : "text-red-400",
              )}
            >
              {trend >= 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {Math.abs(trend)}%
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
