"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, Cpu, FileCheck, LayoutDashboard, ShieldCheck, Umbrella } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/insurance", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/insurance/policies", label: "Policies", icon: Umbrella },
  { href: "/insurance/claims", label: "Trigger queue", icon: Activity },
  { href: "/twin", label: "Digital twins", icon: Cpu },
  { href: "/mrv", label: "MRV trail", icon: ShieldCheck },
  { href: "/docs/architecture", label: "Architecture", icon: BookOpen },
];

export function InsuranceNav() {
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
              active ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 font-medium" : "text-muted-foreground hover:bg-muted",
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
