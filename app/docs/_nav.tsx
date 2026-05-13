"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/docs/architecture", label: "System architecture" },
  { href: "/docs/ml", label: "AI / ML pipeline" },
  { href: "/docs/database", label: "Database schema" },
  { href: "/docs/api", label: "API & engine logic" },
  { href: "/docs/strategy", label: "Moat & roadmap" },
];

export function DocsNav() {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1 text-sm">
      <div className="mb-2 text-[11px] uppercase tracking-wider text-muted-foreground">On this site</div>
      {items.map((i) => {
        const active = path.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            className={cn(
              "rounded-md px-3 py-1.5 transition",
              active ? "bg-emerald-500/15 font-medium text-emerald-700 dark:text-emerald-300" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
