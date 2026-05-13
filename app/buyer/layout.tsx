import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { Logo } from "@/components/logo";
import { BuyerNav } from "./_nav";

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-card/95 px-4 py-6 backdrop-blur md:flex">
        <Logo variant="block" subtitle="Buyer Console" className="mb-6" />
        <BuyerNav />
        <div className="mt-auto rounded-xl border bg-background p-3 text-xs">
          <div className="font-medium">Origo Foods</div>
          <div className="text-muted-foreground">CPG · EU + NA · 18,000t/yr</div>
          <Link href="/" className="mt-2 inline-block text-sky-600 hover:underline">Switch role →</Link>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur md:ml-60 md:px-8">
        <div className="flex flex-1 items-center gap-2 rounded-lg border bg-card px-3 py-1.5 max-w-md">
          <Search size={14} className="text-muted-foreground" />
          <input
            placeholder="Search farms, regions, crops…"
            className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
            disabled
          />
          <kbd className="hidden rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">⌘K</kbd>
        </div>
        <button className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs">
          <Bell size={14} /> 2 supply alerts
        </button>
      </header>

      <main className="px-4 py-6 md:ml-60 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
