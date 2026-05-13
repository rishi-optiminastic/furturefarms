import Link from "next/link";
import { Logo } from "@/components/logo";
import { DocsNav } from "./_nav";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
          <Logo variant="block" subtitle="Architecture · Docs" />
          <nav className="text-sm">
            <Link href="/farmer" className="text-muted-foreground hover:text-foreground mr-3">Farmer</Link>
            <Link href="/buyer" className="text-muted-foreground hover:text-foreground mr-3">Buyer</Link>
            <Link href="/mrv" className="text-muted-foreground hover:text-foreground">MRV</Link>
          </nav>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-8 px-6 py-8">
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="sticky top-20">
            <DocsNav />
          </div>
        </aside>
        <article className="prose prose-zinc max-w-none flex-1 dark:prose-invert">{children}</article>
      </div>
    </div>
  );
}
