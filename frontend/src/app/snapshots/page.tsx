export default function Snapshots() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Snapshots</h1>
      <p className="text-sm text-zinc-500 mt-1">Schema snapshots captured from your MCP servers</p>
      <div className="mt-10 rounded-xl border border-zinc-800 bg-zinc-900/40 p-12 text-center text-zinc-500">
        No snapshots yet. Take one from the Dashboard.
      </div>
    </div>
  );
}
