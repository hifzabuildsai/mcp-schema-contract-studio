import postgres from "postgres";
import { auth } from "@/auth";

const globalSql = globalThis as unknown as { __studioSql?: ReturnType<typeof postgres> };

function connectionString() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return url;
}

export function sqlClient() {
  const url = connectionString();
  if (!url) return null;
  if (!globalSql.__studioSql) {
    globalSql.__studioSql = postgres(url, {
      prepare: false,
      max: 1,
      ssl: { rejectUnauthorized: false },
      connect_timeout: 10,
    });
  }
  return globalSql.__studioSql;
}

let ready: Promise<void> | null = null;

export async function ensureSchema() {
  const sql = sqlClient();
  if (!sql) throw new Error("DATABASE_URL is not set");
  if (!ready) {
    ready = (async () => {
      await sql`
        create table if not exists studio_runs (
          id text primary key,
          user_id text not null,
          scenario text not null,
          name text not null,
          verdict text not null,
          created_at timestamptz not null default now()
        )
      `;
      await sql`
        create table if not exists studio_snapshots (
          id text primary key,
          user_id text not null,
          label text not null,
          hash text not null,
          tools integer not null,
          drift boolean not null,
          created_at timestamptz not null default now()
        )
      `;
      await sql`create index if not exists studio_runs_user_idx on studio_runs (user_id, created_at desc)`;
      await sql`create index if not exists studio_snapshots_user_idx on studio_snapshots (user_id, created_at desc)`;
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
}

export async function requireUser() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  return { id, name: session.user.name ?? "", email: session.user.email ?? "" };
}
