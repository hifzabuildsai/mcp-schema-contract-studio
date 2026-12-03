import { ensureSchema, requireUser, sqlClient } from "@/lib/db";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const sql = sqlClient();
  if (!sql) return Response.json({ error: "Database is not configured" }, { status: 503 });
  await ensureSchema();
  const rows = await sql<{ label: string; hash: string; tools: number; drift: boolean }[]>`
    select label, hash, tools, drift
    from studio_snapshots
    where user_id = ${user.id}
    order by created_at desc
    limit 8
  `;
  return Response.json({ snapshots: rows });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const sql = sqlClient();
  if (!sql) return Response.json({ error: "Database is not configured" }, { status: 503 });
  const body = (await request.json()) as { label?: string; hash?: string; tools?: number; drift?: boolean };
  const label = (body.label ?? "").slice(0, 80);
  const hash = (body.hash ?? "").slice(0, 64);
  const tools = Number(body.tools);
  const drift = Boolean(body.drift);
  if (!label || !hash || !Number.isFinite(tools)) {
    return Response.json({ error: "Invalid snapshot" }, { status: 400 });
  }
  await ensureSchema();
  const id = `${user.id}-${hash}-${label}`;
  await sql`
    insert into studio_snapshots (id, user_id, label, hash, tools, drift)
    values (${id}, ${user.id}, ${label}, ${hash}, ${tools}, ${drift})
    on conflict (id) do nothing
  `;
  return Response.json({ snapshot: { label, hash, tools, drift } });
}
