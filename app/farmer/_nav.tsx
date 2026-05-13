"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Map, Lightbulb, Target, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/farmer", label: "Home", icon: Home, exact: true },
  { href: "/farmer/farm", label: "Farm", icon: Map },
  { href: "/farmer/recommendations", label: "Advice", icon: Lightbulb },
  { href: "/farmer/score", label: "Score", icon: Star },
  { href: "/farmer/targets", label: "Targets", icon: Target },
];

export function FarmerNav({ variant }: { variant: "bottom" | "sidebar" }) {
  const path = usePathname();
  if (variant === "bottom") {
    return (
      <div className="grid grid-cols-5 gap-1">
        {items.map((it) => {
          const active = it.exact ? path === it.href : path.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl py-2 text-[11px]",
                active ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "text-muted-foreground",
              )}
            >
              <it.icon size={20} strokeWidth={active ? 2.4 : 1.8} />
              <span>{it.label}</span>
            </Link>
          );
        })}
      </div>
    );
  }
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
              active ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium" : "text-muted-foreground hover:bg-muted",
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
