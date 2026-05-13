import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Brand mark — a stylized sprouting seedling with two offset leaves.
 * Agricultural + forward-looking. Inherits `currentColor` so it works on any background.
 */
export function LogoMark({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
    >
      {/* Stem */}
      <path
        d="M16 29 L16 14"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      {/* Left leaf — sweeps up and left */}
      <path
        d="M15.5 21 C13 17 7 16 6 10 C10 9 16 14 15.5 21Z"
        fill="currentColor"
      />
      {/* Right leaf — sweeps up and right, offset higher */}
      <path
        d="M16.5 17 C19 13 25 12 26 6 C22 5 16 10 16.5 17Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Full logo lockup: green square with the seedling mark, plus the "FutureFarms" wordmark
 * and an optional subtitle (console label).
 *
 * `variant="inline"` is for top bars and landing headers.
 * `variant="block"` is for sidebars with a console name underneath.
 */
export function Logo({
  href = "/",
  subtitle,
  variant = "inline",
  tone = "light",
  className,
}: {
  href?: string;
  subtitle?: string;
  variant?: "inline" | "block";
  tone?: "light" | "dark";
  className?: string;
}) {
  const wordmark = tone === "dark" ? "text-zinc-100" : "text-zinc-900";
  const sublabel = tone === "dark" ? "text-zinc-400" : "text-muted-foreground";

  if (variant === "inline") {
    return (
      <Link href={href} className={cn("inline-flex items-center gap-2", className)}>
        <span className="grid size-7 place-items-center rounded-md bg-emerald-600 text-white">
          <LogoMark size={15} />
        </span>
        <span className={cn("font-serif text-xl leading-none tracking-tight", wordmark)}>
          Future<span className="text-emerald-600">Farms</span>
        </span>
      </Link>
    );
  }

  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-emerald-600 text-white">
        <LogoMark size={18} />
      </span>
      <span className="leading-tight">
        <span className={cn("block font-serif text-base", wordmark)}>
          Future<span className="text-emerald-600">Farms</span>
        </span>
        {subtitle && (
          <span className={cn("mt-0.5 block text-[10px] uppercase tracking-[0.18em]", sublabel)}>
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
