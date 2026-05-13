"use client";

import dynamic from "next/dynamic";
import type { AtlasClientProps } from "./_client";

const AtlasClient = dynamic(
  () => import("./_client").then((m) => ({ default: m.AtlasClient })),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-screen place-items-center bg-zinc-50">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
          Loading map…
        </div>
      </div>
    ),
  },
);

export function AtlasShell(props: AtlasClientProps) {
  return <AtlasClient {...props} />;
}
