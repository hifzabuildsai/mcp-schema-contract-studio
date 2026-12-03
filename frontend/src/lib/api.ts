const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export type Snapshot = {
  id: number;
  taken_at: string;
  schema_hash: string;
  token_estimate: number;
  tool_count: number;
};

export type TestRun = {
  id: number;
  run_at: string;
  scenario: string;
  verdict: "PASS" | "FAIL" | "UNKNOWN";
  explanation: string;
};

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const studio = {
  health: () => api<{ status: string }>("/api/health"),
  snapshots: () => api<Snapshot[]>("/api/snapshots"),
  takeSnapshot: () => api<Snapshot>("/api/snapshots", { method: "POST" }),
  runs: () => api<TestRun[]>("/api/test-runs"),
  runScenario: (s: string) => api<TestRun>(`/api/scenarios/${s}`, { method: "POST" }),
  report: () => api<Record<string, unknown>>("/api/report"),
};
