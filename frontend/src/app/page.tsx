import Link from "next/link";
import { Header } from "@/components/header";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Header />
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)] mb-6">
          MCP Schema Contract Studio
        </div>
        <h1 className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
          Catch silent failures<br />before they ship.
        </h1>
        <p className="mt-6 text-lg text-[var(--muted)] max-w-2xl mx-auto">
          Schema contracts, independent read-back verification, and real PASS / FAIL / UNKNOWN verdicts for MCP tools.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3">
          <Link href="/app" className="rounded-lg bg-zinc-900 dark:bg-zinc-100 px-5 py-2.5 text-sm font-medium text-white dark:text-zinc-900">
            Open Studio
          </Link>
          <Link href="/architecture" className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm">
            How it works
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24 grid gap-6 md:grid-cols-3">
        {[
          { t: "Schema snapshots", d: "Capture and hash tool schemas. Detect drift automatically." },
          { t: "Silent failures", d: "Success responses that never persist. Independent read-back." },
          { t: "Real verdicts", d: "PASS, FAIL, or UNKNOWN. Never a false green." },
        ].map((c) => (
          <div key={c.t} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <div className="font-medium">{c.t}</div>
            <div className="mt-2 text-sm text-[var(--muted)]">{c.d}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
