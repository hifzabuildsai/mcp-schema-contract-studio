export default function Scenarios() {
  const scenarios = [
    { id: "A", name: "Healthy discovery", desc: "List tools from a clean server" },
    { id: "B", name: "Schema drift", desc: "Breaking change on next snapshot" },
    { id: "C", name: "Silent failure", desc: "Success response, no persist" },
    { id: "D", name: "Read-back", desc: "Independent verification" },
    { id: "E", name: "Protocol error", desc: "isError vs raised exception" },
    { id: "F", name: "Verifier down", desc: "UNKNOWN instead of wrong verdict" },
  ];

  return (
    <div className="p-8 max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight mb-2">Scenarios</h1>
      <p className="text-sm text-zinc-500 mb-8">Contract test scenarios for MCP tools</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {scenarios.map((s) => (
          <div key={s.id} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 hover:border-zinc-700 transition">
            <div className="font-mono text-xs text-zinc-500 mb-2">{s.id}</div>
            <div className="font-medium">{s.name}</div>
            <div className="text-sm text-zinc-500 mt-1">{s.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
