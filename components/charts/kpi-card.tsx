import { cn } from "@/lib/utils";
import { Sparkline } from "./sparkline";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { ReactNode } from "react";

interface KpiCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: number;
  trend?: number[];
  tone?: "neutral" | "good" | "warn" | "bad";
  hint?: string;
  className?: string;
  icon?: ReactNode;
}

const toneClasses = {
  neutral: "text-foreground",
  good: "text-emerald-600 dark:text-emerald-400",
  warn: "text-amber-600 dark:text-amber-400",
  bad: "text-red-600 dark:text-red-400",
};

export function KpiCard({ label, value, unit, delta, trend, tone = "neutral", hint, className, icon }: KpiCardProps) {
  return (
    <div className={cn("rounded-xl border bg-card p-4 shadow-xs", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {icon}
            <span>{label}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={cn("text-2xl font-semibold tabular-nums", toneClasses[tone])}>{value}</span>
            {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
          </div>
          {(delta !== undefined || hint) && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {delta !== undefined && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-medium",
                    delta > 0 ? "text-emerald-600 dark:text-emerald-400" : delta < 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground",
                  )}
                >
                  {delta > 0 ? <ArrowUpRight size={12} /> : delta < 0 ? <ArrowDownRight size={12} /> : <Minus size={12} />}
                  {Math.abs(delta).toFixed(1)}%
                </span>
              )}
              {hint && <span>{hint}</span>}
            </div>
          )}
        </div>
        {trend && trend.length > 0 && (
          <Sparkline data={trend} width={84} height={36} className={toneClasses[tone]} />
        )}
      </div>
    </div>
  );
}
