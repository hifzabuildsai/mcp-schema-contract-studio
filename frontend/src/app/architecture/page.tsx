import { Header } from "@/components/header";

export default function Architecture() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Header />
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">How MCP Schema Studio works</h1>
        <p className="mt-3 text-[var(--muted)]">System design for schema contracts and silent-failure detection.</p>

        <div className="mt-12 space-y-8">
          {[
            { n: "01", t: "Snapshot", d: "Capture the current tool list and schemas from an MCP server. Hash and store." },
            { n: "02", t: "Contract", d: "Define expected behavior: discovery, writes, read-back, error shapes." },
            { n: "03", t: "Scenario", d: "Run controlled tests (healthy, drift, silent fail, protocol error, verifier down)." },
            { n: "04", t: "Verify", d: "Independent read-back against the real system. Never trust the tool response alone." },
            { n: "05", t: "Verdict", d: "PASS, FAIL, or UNKNOWN. UNKNOWN when the verifier itself is unavailable." },
          ].map((s) => (
            <div key={s.n} className="flex gap-5">
              <div className="font-mono text-sm text-emerald-500 pt-0.5">{s.n}</div>
              <div>
                <div className="font-medium">{s.t}</div>
                <div className="text-sm text-[var(--muted)] mt-1">{s.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
