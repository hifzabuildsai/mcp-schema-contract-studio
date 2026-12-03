"use client";

import { useEffect, useState } from "react";
import { studio, type Snapshot, type TestRun } from "@/lib/api";

export default function Dashboard() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setError(null);
      const [s, r] = await Promise.all([studio.snapshots(), studio.runs()]);
      setSnapshots(s);
      setRuns(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="p-8 max-w-6xl">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-1">Schema contracts and silent-failure verification</p>
      </header>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          Backend unreachable: {error}. Connect API or use demo mode.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <Card label="Snapshots" value={loading ? "…" : snapshots.length} />
        <Card label="Test runs" value={loading ? "…" : runs.length} />
        <Card label="Last verdict" value={runs[0]?.verdict || "—"} accent={runs[0]?.verdict} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recent snapshots">
          {snapshots.length === 0 ? <Empty>No snapshots yet</Empty> : null}
        </Panel>
        <Panel title="Recent runs">
          {runs.length === 0 ? <Empty>No runs yet</Empty> : null}
        </Panel>
      </div>
    </div>
  );
}

function Card({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
      <div className="text-xs text-zinc-500">{label}</div>
      <div className={`mt-2 text-3xl font-semibold tracking-tight ${
        accent === "PASS" ? "text-emerald-400" : accent === "FAIL" ? "text-red-400" : accent === "UNKNOWN" ? "text-amber-400" : ""
      }`}>{value}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
      <h3 className="text-sm font-medium mb-4">{title}</h3>
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="py-10 text-center text-sm text-zinc-500">{children}</div>;
}
