"use client";

import { useEffect, useState } from "react";
import { studio, type Snapshot, type TestRun } from "@/lib/api";

const SCENARIOS = [
  { id: "A", name: "Healthy discovery", desc: "List tools from a clean server" },
  { id: "B", name: "Schema drift", desc: "Breaking change on next snapshot" },
  { id: "C", name: "Silent failure", desc: "Success response, no persist" },
  { id: "D", name: "Read-back", desc: "Independent verification" },
  { id: "E", name: "Protocol error", desc: "isError vs raised exception" },
  { id: "F", name: "Verifier down", desc: "UNKNOWN instead of wrong verdict" },
];

function Verdict({ v }: { v: string }) {
  const map: Record<string, string> = {
    PASS: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    FAIL: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
    UNKNOWN: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  };
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${map[v] || "border-zinc-300 dark:border-zinc-700 text-zinc-500"}`}>
      {v}
    </span>
  );
}

export default function Home() {
  const [dark, setDark] = useState(true);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  async function load() {
    try {
      setError(null);
      const [s, r] = await Promise.all([studio.snapshots(), studio.runs()]);
      setSnapshots(s);
      setRuns(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    }
  }

  useEffect(() => { load(); }, []);

  async function take() {
    setLoading(true);
    try { await studio.takeSnapshot(); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Snapshot failed"); }
    finally { setLoading(false); }
  }

  async function run(id: string) {
    setLoading(true);
    try { await studio.runScenario(id); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Scenario failed"); }
    finally { setLoading(false); }
  }

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] transition-colors">
        <header className="border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur sticky top-0 z-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/20 grid place-items-center text-emerald-500 font-mono text-sm">MCP</div>
              <div>
                <div className="font-semibold tracking-tight">Schema Studio</div>
                <div className="text-xs text-[var(--muted)]">contracts · silent failures · real verification</div>
              </div>
            </div>
            <button
              onClick={() => setDark(!dark)}
              className="text-xs px-3 py-1.5 rounded-md border border-[var(--border)] hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              {dark ? "Light" : "Dark cinematic"}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-8 space-y-8">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">{error}</div>
          )}

          <section className="grid gap-4 sm:grid-cols-3">
            <Stat label="Snapshots" value={snapshots.length} />
            <Stat label="Test runs" value={runs.length} />
            <Stat label="Last verdict" value={runs[0]?.verdict || "—"} accent={runs[0]?.verdict} />
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium">Contract scenarios</h2>
              <button onClick={take} disabled={loading} className="rounded-md bg-zinc-900 dark:bg-zinc-100 px-3 py-1.5 text-xs font-medium text-white dark:text-zinc-900 hover:opacity-90 disabled:opacity-50">
                {loading ? "Working…" : "Take snapshot"}
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SCENARIOS.map((s) => (
                <button key={s.id} onClick={() => run(s.id)} disabled={loading} className="group rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-left transition hover:border-zinc-400 dark:hover:border-zinc-600 disabled:opacity-50">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[var(--muted)]">{s.id}</span>
                    <span className="text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300">→</span>
                  </div>
                  <div className="mt-2 font-medium">{s.name}</div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{s.desc}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <Panel title="Recent snapshots">
              {snapshots.length === 0 ? (
                <Empty>No snapshots yet. Take one to capture the current schema.</Empty>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {snapshots.slice(0, 6).map((s) => (
                    <li key={s.id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <div className="mono text-xs text-[var(--muted)]">#{s.id}</div>
                        <div>{s.tool_count} tools</div>
                      </div>
                      <div className="text-right">
                        <div className="mono text-xs text-[var(--muted)]">{s.schema_hash}</div>
                        <div className="text-xs text-zinc-500">{s.token_estimate} est. tokens</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Recent runs">
              {runs.length === 0 ? (
                <Empty>No runs yet. Trigger a scenario above.</Empty>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {runs.slice(0, 6).map((r) => (
                    <li key={r.id} className="py-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[var(--muted)]">Scenario {r.scenario}</span>
                        <Verdict v={r.verdict} />
                      </div>
                      <p className="mt-1 text-xs text-[var(--muted)] line-clamp-2">{r.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>
        </main>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="text-xs text-[var(--muted)]">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tracking-tight ${
        accent === "PASS" ? "text-emerald-500" : accent === "FAIL" ? "text-red-500" : accent === "UNKNOWN" ? "text-amber-500" : ""
      }`}>{value}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
      <h3 className="text-sm font-medium mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="py-8 text-center text-sm text-[var(--muted)]">{children}</div>;
}
