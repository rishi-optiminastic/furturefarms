import Link from "next/link";
import { Logo, LogoMark } from "@/components/logo";
import { MrvNav } from "./_nav";

export default function MrvLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a14] text-zinc-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/10 bg-black/60 px-4 py-6 backdrop-blur md:flex">
        <Logo variant="block" subtitle="MRV Console" tone="dark" className="mb-6" />
        <MrvNav />
        <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
          <div className="font-medium">Sentinel Auditor</div>
          <div className="text-zinc-400">12 farms in scope · 4 alerts</div>
          <Link href="/" className="mt-2 inline-block text-violet-300 hover:underline">Switch role →</Link>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/10 bg-black/50 px-4 py-3 backdrop-blur md:ml-60 md:px-8">
        <div className="text-sm">
          <span className="text-zinc-400">Engine:</span> <span className="font-mono">mrv@3.2.0-edge</span>
          <span className="ml-3 text-zinc-400">SLA:</span> <span className="font-mono">99.94%</span>
          <span className="ml-3 text-zinc-400">Heartbeat:</span> <span className="font-mono text-emerald-400">12ms</span>
        </div>
        <div className="ml-auto flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300">
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse" /> ingest streaming
          </span>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 hover:bg-white/5">
            <LogoMark size={11} className="text-emerald-400" /> FutureFarms
          </Link>
        </div>
      </header>

      <main className="px-4 py-6 md:ml-60 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
