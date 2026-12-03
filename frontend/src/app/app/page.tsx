"use client";

import { useEffect, useState } from "react";
import { studio, type Snapshot, type TestRun } from "@/lib/api";
import { Header } from "@/components/header";

export default function AppPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Header />
      <div className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Studio</h1>
        <p className="text-sm text-[var(--muted)] mt-1 mb-8">Demo mode — backend connection pending</p>

        {error && (
          <div className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            API offline. Showing empty state. Connect backend to load real data.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3 mb-8">
          <Stat label="Snapshots" value={snapshots.length} />
          <Stat label="Runs" value={runs.length} />
          <Stat label="Last" value={runs[0]?.verdict || "—"} />
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-center text-sm text-[var(--muted)]">
          Full interactive studio (scenarios, snapshots, runs) will load here once the backend is connected.
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="text-xs text-[var(--muted)]">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
