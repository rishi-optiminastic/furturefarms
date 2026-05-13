import { severityClasses } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import type { Severity } from "@/lib/types";

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider", severityClasses(severity), className)}>
      <span className="inline-block size-1.5 rounded-full bg-current" />
      {severity}
    </span>
  );
}
