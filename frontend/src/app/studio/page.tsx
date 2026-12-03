"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/chrome";
import { Player, VerdictBlock } from "@/components/protocol";
import { BASELINE, SCENARIOS, type Field, type Scenario } from "@/lib/contract";

type Snap = { label: string; hash: string; tools: number; drift: boolean; scenario?: string };
type RunRow = { id: string; scenario: Scenario["id"]; name: string; verdict: Scenario["expected"] };

export default function Studio() {
  const [active, setActive] = useState<Scenario["id"]>("C");
  const [token, setToken] = useState(0);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [snaps, setSnaps] = useState<Snap[]>([BASELINE]);
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState(false);

  const scenario = SCENARIOS.find((item) => item.id === active) ?? SCENARIOS[2];

  const onDone = useCallback(() => {
    setDone(true);
    setRuns((prev) => {
      const row: RunRow = {
        id: `${scenario.id}-${Date.now()}`,
        scenario: scenario.id,
        name: scenario.name,
        verdict: scenario.expected,
      };
      return [row, ...prev.filter((item) => item.scenario !== scenario.id)].slice(0, 6);
    });
    if (account) {
      void fetch("/api/runs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scenario: scenario.id, name: scenario.name, verdict: scenario.expected }),
      });
    }
    if (!scenario.snapshot) return;
    const next = { ...scenario.snapshot, scenario: scenario.id };
    setSnaps((prev) => {
      if (prev.some((snap) => snap.hash === next.hash && snap.label === next.label)) return prev;
      return [next, ...prev].slice(0, 6);
    });
    if (account) {
      void fetch("/api/snapshots", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(next),
      });
    }
  }, [scenario, account]);

  useEffect(() => {
    let cancel = false;
    async function load() {
      try {
        const session = (await fetch("/api/session").then((response) => response.json())) as {
          user: { id: string } | null;
        };
        if (cancel) return;
        if (session.user) {
          setAccount(true);
          const [runBody, snapBody] = await Promise.all([
            fetch("/api/runs").then((response) => response.json()),
            fetch("/api/snapshots").then((response) => response.json()),
          ]);
          if (cancel) return;
          if (Array.isArray(runBody.runs)) setRuns(runBody.runs as RunRow[]);
          if (Array.isArray(snapBody.snapshots) && snapBody.snapshots.length > 0) {
            setSnaps(snapBody.snapshots as Snap[]);
          }
          return;
        }
      } catch {
        /* demo mode */
      }
      try {
        const raw = localStorage.getItem("scs-runs");
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) setRuns(parsed as RunRow[]);
        }
      } catch {
        /* keep empty */
      }
      if (!cancel) setReady(true);
    }
    void load().finally(() => {
      if (!cancel) setReady(true);
    });
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    if (ready && !account) localStorage.setItem("scs-runs", JSON.stringify(runs));
  }, [runs, ready, account]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const hit = SCENARIOS.find((item) => item.id.toLowerCase() === event.key.toLowerCase());
      if (!hit) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea")) return;
      setActive(hit.id);
      setStarted(false);
      setDone(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const drift = useMemo(() => snaps.find((snap) => snap.drift), [snaps]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader active="inspector" />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">Inspector · ticket-tools</p>
            <h1 className="display mt-2 text-4xl">Watch the wire. Then the record.</h1>
          </div>
          <p className="font-mono text-xs text-subtle">Keys A–F</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)_18rem]">
          <nav className="panel h-fit p-2">
            <ul className="flex gap-2 overflow-x-auto lg:block lg:space-y-1">
              {SCENARIOS.map((item) => {
                const on = item.id === active;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActive(item.id);
                        setStarted(false);
                        setDone(false);
                      }}
                      className={`min-w-40 rounded-lg px-3 py-3 text-left lg:w-full ${on ? "bg-elevated" : ""}`}
                    >
                      <span className="font-mono text-xs text-subtle">{item.id}</span>
                      <span className="mt-1 block text-sm font-medium">{item.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <section className="panel overflow-hidden">
            {started ? (
              <Player key={`${scenario.id}-${token}`} scenario={scenario} autoplay onDone={onDone} />
            ) : (
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                  <div>
                    <p className="font-mono text-xs text-subtle">{scenario.id}</p>
                    <p className="text-sm font-medium">{scenario.name}</p>
                  </div>
                  <button
                    type="button"
                    className="h-11 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
                    onClick={() => {
                      setToken((n) => n + 1);
                      setStarted(true);
                      setDone(false);
                    }}
                  >
                    Run
                  </button>
                </div>
                <p className="px-4 py-16 text-sm text-muted">
                  {scenario.asserts} The transcript stays empty until you run it.
                </p>
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="panel">
              <VerdictBlock scenario={scenario} shown={done} />
            </div>
            {scenario.schema ? <SchemaDiff tool={scenario.schema.tool} before={scenario.schema.before} after={scenario.schema.after} live={done} /> : null}
          </aside>
        </div>

        <section className="mt-4 panel">
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="text-sm font-medium">Run ledger</h2>
            <span className="font-mono text-xs text-subtle">{runs.length === 0 ? "none yet" : account ? "account" : "this browser"}</span>
          </div>
          {runs.length === 0 ? (
            <p className="border-t border-line px-4 py-6 text-sm text-muted">
              {account
                ? "Finished contracts are stored on your account."
                : "Finished contracts stay in this browser until you sign in."}
            </p>
          ) : (
            <ul className="border-t border-line">
              {runs.map((run) => (
                <li key={run.id} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-t border-line px-4 py-3 first:border-t-0">
                  <span className="font-mono text-xs text-subtle">{run.scenario}</span>
                  <span className="text-sm">{run.name}</span>
                  <span className={`font-mono text-xs ${run.verdict === "PASS" ? "text-pass" : run.verdict === "FAIL" ? "text-fail" : "text-unk"}`}>{run.verdict}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-4 panel">
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="text-sm font-medium">Snapshots</h2>
            {drift ? <span className="font-mono text-xs text-fail">drift on {drift.hash}</span> : <span className="font-mono text-xs text-subtle">hash stable</span>}
          </div>
          <ul className="border-t border-line">
            {snaps.map((snap) => (
              <li key={`${snap.label}-${snap.hash}`} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-line px-4 py-3 first:border-t-0">
                <span className="text-sm">{snap.label}</span>
                <span className="font-mono text-xs text-muted">{snap.hash}</span>
                <span className={`font-mono text-xs ${snap.drift ? "text-fail" : "text-pass"}`}>{snap.drift ? "drift" : "held"}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

function SchemaDiff({
  tool,
  before,
  after,
  live,
}: {
  tool: string;
  before: Field[];
  after: Field[];
  live: boolean;
}) {
  return (
    <div className="panel px-4 py-4">
      <p className="kicker">{tool}</p>
      <p className="mt-2 text-sm text-muted">{live ? "Contract broke between snapshots." : "What this run will compare."}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <FieldList title="Before" fields={before} />
        <FieldList title="After" fields={after} />
      </div>
    </div>
  );
}

function FieldList({ title, fields }: { title: string; fields: Field[] }) {
  return (
    <div>
      <p className="font-mono text-xs text-subtle">{title}</p>
      <ul className="mt-2 space-y-2">
        {fields.map((field) => (
          <li key={field.name} className="font-mono text-xs">
            <span className={field.state === "removed" ? "text-fail line-through" : field.state === "added" ? "text-unk" : "text-fg"}>
              {field.name}
            </span>
            <span className="text-subtle"> {field.type}</span>
            {field.required ? <span className="text-muted"> req</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
