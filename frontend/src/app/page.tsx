"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/chrome";
import { Player, VerdictBlock } from "@/components/protocol";
import { SCENARIOS } from "@/lib/contract";

const silent = SCENARIOS[2];

export default function Home() {
  const [shown, setShown] = useState(false);
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader active="home" />
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:py-20">
          <div>
            <p className="kicker">MCP schema contracts</p>
            <h1 className="display mt-4 max-w-xl text-5xl sm:text-6xl">Success is not evidence.</h1>
            <p className="mt-5 max-w-md text-base text-muted">
              A tool can return ok and still leave nothing behind. This inspector runs the call, then asks a
              witness that does not trust the tool.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/studio"
                className="inline-flex h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
              >
                Open the inspector
              </Link>
              <Link
                href="/architecture"
                className="inline-flex h-11 items-center rounded-md border border-line px-4 text-sm"
              >
                Read the system
              </Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              <Stat k="Contracts" v="6" />
              <Stat k="Verdicts" v="3" />
              <Stat k="False greens" v="0" />
            </dl>
          </div>
          <div className="panel overflow-hidden">
            <Player scenario={silent} autoplay onDone={() => setShown(true)} />
            <div className="border-t border-line">
              <VerdictBlock scenario={silent} shown={shown} />
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="display text-3xl">Six contracts. One rule.</h2>
              <p className="hidden max-w-xs text-sm text-muted sm:block">
                Every row is a run you can play in the inspector.
              </p>
            </div>
            <div className="panel overflow-hidden">
              <ul>
                {SCENARIOS.map((scenario) => (
                  <li key={scenario.id} className="grid gap-2 border-t border-line px-4 py-4 first:border-t-0 sm:grid-cols-[4rem_1fr_auto] sm:items-baseline sm:gap-6">
                    <span className="font-mono text-xs text-subtle">{scenario.id}</span>
                    <div>
                      <p className="text-sm font-medium">{scenario.name}</p>
                      <p className="text-sm text-muted">{scenario.asserts}</p>
                    </div>
                    <span className={`font-mono text-xs ${tone(scenario.expected)}`}>{scenario.expected}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
            <Principle n="01" title="Snapshot the schema" body="Hash the tool list. A missing required field is a break, not a refresh." />
            <Principle n="02" title="Run the call" body="Keep tool errors inside the result. A dropped session is a different failure." />
            <Principle n="03" title="Ask a witness" body="Read the system of record yourself. If the witness is down, the verdict is unknown." />
          </div>
        </section>
      </main>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{k}</dt>
      <dd className="mt-1 font-mono text-lg tabular-nums">{v}</dd>
    </div>
  );
}

function Principle({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <p className="font-mono text-xs text-subtle">{n}</p>
      <h3 className="mt-2 text-lg font-medium">{title}</h3>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </div>
  );
}

function tone(verdict: string) {
  if (verdict === "PASS") return "text-pass";
  if (verdict === "FAIL") return "text-fail";
  return "text-unk";
}
