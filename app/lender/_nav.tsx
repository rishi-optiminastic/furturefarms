"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Banknote, FileSpreadsheet, LayoutDashboard, ShieldCheck, BookOpen, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/lender", label: "Portfolio", icon: LayoutDashboard, exact: true },
  { href: "/lender/applications", label: "Applications", icon: FileSpreadsheet },
  { href: "/lender/servicing", label: "Servicing", icon: Banknote },
  { href: "/twin", label: "Digital twins", icon: Cpu },
  { href: "/mrv", label: "MRV trail", icon: ShieldCheck },
  { href: "/docs/strategy", label: "Moat & roadmap", icon: BookOpen },
];

export function LenderNav() {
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
              active ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 font-medium" : "text-muted-foreground hover:bg-muted",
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
