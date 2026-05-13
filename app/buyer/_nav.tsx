"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Store, FileText, Target, ShieldCheck, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/buyer", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/buyer/marketplace", label: "Marketplace", icon: Store },
  { href: "/buyer/contracts", label: "Contracts", icon: FileText },
  { href: "/buyer/targets", label: "Targets", icon: Target },
  { href: "/mrv", label: "MRV trail", icon: ShieldCheck },
  { href: "/docs/architecture", label: "Architecture", icon: BookOpen },
];

export function BuyerNav() {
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
              active ? "bg-sky-500/15 text-sky-700 dark:text-sky-300 font-medium" : "text-muted-foreground hover:bg-muted",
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
