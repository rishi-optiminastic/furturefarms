import Link from "next/link";
import { Bell } from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";
import { FarmerNav } from "./_nav";

export default function FarmerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 via-background to-background pb-24 md:pb-0 md:pl-64 dark:from-emerald-950/30">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-card/95 px-4 py-6 backdrop-blur md:flex">
        <Logo variant="block" subtitle="Farmer" className="mb-6" />
        <FarmerNav variant="sidebar" />
        <div className="mt-auto rounded-xl border bg-background p-3 text-xs">
          <div className="font-medium">Ravi Suthar</div>
          <div className="text-muted-foreground">Aravalli Hills Farm · Rajasthan</div>
          <Link href="/" className="mt-2 inline-block text-emerald-600 hover:underline">Switch role →</Link>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur md:px-8">
        <Link href="/" className="md:hidden">
          <div className="grid size-9 place-items-center rounded-xl bg-emerald-600 text-white">
            <LogoMark size={18} />
          </div>
        </Link>
        <div className="md:hidden">
          <div className="text-sm font-semibold">Hi, Ravi</div>
          <div className="text-[11px] text-muted-foreground">Aravalli Hills · Plot A · Rabi season</div>
        </div>
        <div className="hidden md:block">
          <div className="text-lg font-semibold">Aravalli Hills Farm</div>
          <div className="text-xs text-muted-foreground">38 ha · Millet + Pulses · Updated 12 May 08:24 IST</div>
        </div>
        <button className="ml-auto inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs">
          <Bell size={14} /> 3 alerts
        </button>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5 md:max-w-6xl md:px-8 md:py-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-2 py-2 backdrop-blur md:hidden">
        <FarmerNav variant="bottom" />
      </nav>
    </div>
  );
}
