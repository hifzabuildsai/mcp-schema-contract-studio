import Link from "next/link";
import { SiteHeader } from "@/components/chrome";

const RULES = [
  ["Tool ok, witness matches", "PASS", "text-pass"],
  ["Tool ok, witness finds nothing", "FAIL", "text-fail"],
  ["Tool ok, witness times out", "UNKNOWN", "text-unk"],
  ["Result isError, wire intact", "Tool error", "text-fg"],
  ["Session dropped", "Protocol FAIL", "text-fail"],
] as const;

export default function Architecture() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader active="system" />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="kicker">System</p>
        <h1 className="display mt-3 text-5xl">Three actors. One honest verdict.</h1>
        <p className="mt-5 text-base text-muted">
          The host asks a tool to do something. The tool answers. A witness, which is not the tool, checks the
          system of record. The verdict comes from that check.
        </p>

        <ol className="mt-12 space-y-8">
          <Actor n="01" name="Host" body="Sends JSON-RPC. initialize, tools/list, tools/call. It does not grade its own request." />
          <Actor n="02" name="Tool" body="Returns a result. isError means the tool rejected the call. That is not a broken connection." />
          <Actor n="03" name="Witness" body="Reads the database, the file, the API — anywhere the write was supposed to land. If it cannot read, it says so." />
        </ol>

        <section className="mt-14">
          <h2 className="display text-3xl">The rule</h2>
          <div className="panel mt-5 overflow-hidden">
            <ul>
              {RULES.map(([when, verdict, tone]) => (
                <li key={when} className="grid gap-1 border-t border-line px-4 py-4 first:border-t-0 sm:grid-cols-[1fr_auto] sm:items-baseline">
                  <span className="text-sm">{when}</span>
                  <span className={`font-mono text-xs ${tone}`}>{verdict}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="display text-3xl">What this refuses</h2>
          <ul className="mt-5 space-y-4 text-sm text-muted">
            <li>A green badge because the model said the tool worked.</li>
            <li>Treating isError as a crashed process.</li>
            <li>Scoring a silent write as success because the payload looked happy.</li>
            <li>Turning a dead witness into PASS so the report stays pretty.</li>
          </ul>
        </section>

        <Link
          href="/studio"
          className="mt-12 inline-flex h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
        >
          Run a contract
        </Link>
      </main>
    </div>
  );
}

function Actor({ n, name, body }: { n: string; name: string; body: string }) {
  return (
    <li className="grid grid-cols-[3rem_1fr] gap-4">
      <span className="font-mono text-xs text-subtle">{n}</span>
      <div>
        <h2 className="text-lg font-medium">{name}</h2>
        <p className="mt-1 text-sm text-muted">{body}</p>
      </div>
    </li>
  );
}
