"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, ListChecks, ShieldCheck, Workflow } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/mrv", label: "Live ledger", icon: Activity, exact: true },
  { href: "/mrv/queue", label: "Audit queue", icon: ListChecks },
  { href: "/mrv/pipeline", label: "Pipeline", icon: Workflow },
  { href: "/docs/architecture", label: "Architecture", icon: BookOpen },
];

export function MrvNav() {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {items.map((it) => {
        const active = it.exact ? path === it.href : path.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
              active ? "bg-violet-500/20 text-violet-200 font-medium" : "text-zinc-400 hover:bg-white/5",
            )}
          >
            <it.icon size={16} />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
