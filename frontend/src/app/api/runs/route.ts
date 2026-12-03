import { ensureSchema, requireUser, sqlClient } from "@/lib/db";

const VERDICTS = new Set(["PASS", "FAIL", "UNKNOWN"]);
const SCENARIOS = new Set(["A", "B", "C", "D", "E", "F"]);

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const sql = sqlClient();
  if (!sql) return Response.json({ error: "Database is not configured" }, { status: 503 });
  await ensureSchema();
  const rows = await sql<
    { id: string; scenario: string; name: string; verdict: "PASS" | "FAIL" | "UNKNOWN" }[]
  >`
    select id, scenario, name, verdict
    from studio_runs
    where user_id = ${user.id}
    order by created_at desc
    limit 12
  `;
  return Response.json({ runs: rows });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const sql = sqlClient();
  if (!sql) return Response.json({ error: "Database is not configured" }, { status: 503 });
  const body = (await request.json()) as { scenario?: string; name?: string; verdict?: string };
  const scenario = body.scenario ?? "";
  const verdict = body.verdict ?? "";
  const name = (body.name ?? "").slice(0, 80);
  if (!SCENARIOS.has(scenario) || !VERDICTS.has(verdict) || !name) {
    return Response.json({ error: "Invalid run" }, { status: 400 });
  }
  await ensureSchema();
  const id = `${user.id}-${scenario}`;
  await sql`
    insert into studio_runs (id, user_id, scenario, name, verdict)
    values (${id}, ${user.id}, ${scenario}, ${name}, ${verdict})
    on conflict (id) do update set name = excluded.name, verdict = excluded.verdict, created_at = now()
  `;
  return Response.json({ run: { id, scenario, name, verdict } });
}
