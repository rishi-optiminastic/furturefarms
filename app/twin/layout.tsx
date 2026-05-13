import Link from "next/link";
import { ArrowLeft, Cpu, Layers3 } from "lucide-react";
import { Logo } from "@/components/logo";

export default function TwinLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-[#070b09]/85 px-6 py-3 backdrop-blur">
        <Logo variant="block" subtitle="Digital Twin Engine" tone="dark" />
        <nav className="hidden items-center gap-5 text-xs uppercase tracking-wider text-zinc-400 md:flex">
          <Link href="/twin" className="inline-flex items-center gap-1.5 hover:text-emerald-300"><Layers3 size={12} /> Fleet</Link>
          <Link href="/docs/architecture" className="inline-flex items-center gap-1.5 hover:text-emerald-300"><Cpu size={12} /> Architecture</Link>
        </nav>
        <Link href="/" className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs hover:bg-white/5">
          <ArrowLeft size={12} /> Exit twin
        </Link>
      </header>
      <main className="px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
