import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Subtle "what this page is" banner. Translucent emerald — readable on both
 * light and dark backgrounds without needing per-theme variants.
 */
export function PageIntro({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-6 flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-[13px] leading-relaxed",
        className,
      )}
    >
      <Info size={14} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
      <p>{children}</p>
    </div>
  );
}
