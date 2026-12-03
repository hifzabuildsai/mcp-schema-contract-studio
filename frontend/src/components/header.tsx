"use client";

import Link from "next/link";
import { useTheme } from "./theme-provider";

export function Header() {
  const { dark, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/20 grid place-items-center text-emerald-500 font-mono text-xs">MCP</div>
          <span className="font-semibold tracking-tight">Schema Studio</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm text-[var(--muted)]">
          <Link href="/architecture" className="hover:text-[var(--fg)]">Architecture</Link>
          <Link href="/app" className="hover:text-[var(--fg)]">App</Link>
          <Link href="/login" className="hover:text-[var(--fg)]">Login</Link>
        </nav>
        <button onClick={toggle} className="text-xs px-3 py-1.5 rounded-md border border-[var(--border)]">
          {dark ? "Light" : "Dark cinematic"}
        </button>
      </div>
    </header>
  );
}
