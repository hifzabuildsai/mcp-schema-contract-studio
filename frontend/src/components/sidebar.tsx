"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/scenarios", label: "Scenarios" },
  { href: "/snapshots", label: "Snapshots" },
  { href: "/runs", label: "Runs" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-zinc-800 bg-zinc-950/95 p-5 flex flex-col">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-9 w-9 rounded-lg bg-emerald-500/20 grid place-items-center text-emerald-400 font-mono text-xs font-medium">MCP</div>
        <div>
          <div className="font-semibold text-sm">Schema Studio</div>
          <div className="text-[11px] text-zinc-500">contracts · failures · verify</div>
        </div>
      </div>

      <nav className="space-y-1 flex-1">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`block rounded-lg px-3 py-2 text-sm transition ${
              path === n.href
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
            }`}
          >
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="pt-4 border-t border-zinc-800 text-[11px] text-zinc-600">
        v0.2 · dark cinematic
      </div>
    </aside>
  );
}
