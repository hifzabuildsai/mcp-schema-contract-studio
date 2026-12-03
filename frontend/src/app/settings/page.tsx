export default function Settings() {
  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="text-sm text-zinc-500 mt-1 mb-8">Workspace and connection configuration</p>
      <div className="space-y-4">
        <div className="rounded-xl border border-zinc-800 p-5">
          <div className="text-sm font-medium">API Base</div>
          <div className="text-xs text-zinc-500 mt-1">Environment-based. Currently pointing to configured backend.</div>
        </div>
        <div className="rounded-xl border border-zinc-800 p-5">
          <div className="text-sm font-medium">Authentication</div>
          <div className="text-xs text-zinc-500 mt-1">GitHub OAuth + demo mode (coming next)</div>
        </div>
      </div>
    </div>
  );
}
