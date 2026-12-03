import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { SiteHeader } from "@/components/chrome";
import { ensureSchema, sqlClient } from "@/lib/db";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  let runs: { scenario: string; name: string; verdict: string }[] = [];
  let notice = "";
  const sql = sqlClient();
  if (!sql) {
    notice = "Database is not configured on this deployment.";
  } else {
    try {
      await ensureSchema();
      runs = await sql<{ scenario: string; name: string; verdict: string }[]>`
        select scenario, name, verdict from studio_runs
        where user_id = ${session.user.id}
        order by created_at desc
        limit 12
      `;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      notice = `Ledger error: ${msg.slice(0, 180)}`;
    }
  }

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="kicker">Protected</p>
        <h1 className="display mt-3 text-5xl">{session.user.name ?? "Account"}</h1>
        <p className="mt-4 text-sm text-muted">Runs saved after you sign in. The public inspector does not require this.</p>
        <form
          className="mt-6"
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button type="submit" className="h-11 rounded-md border border-line px-4 text-sm">
            Sign out
          </button>
        </form>
        <section className="panel mt-10">
          <div className="px-4 py-3 text-sm font-medium">Saved runs</div>
          {notice ? <p className="border-t border-line px-4 py-6 text-sm text-muted">{notice}</p> : null}
          {!notice && runs.length === 0 ? (
            <p className="border-t border-line px-4 py-6 text-sm text-muted">No saved runs yet. Finish a contract in the inspector.</p>
          ) : null}
          {runs.length > 0 ? (
            <ul className="border-t border-line">
              {runs.map((run) => (
                <li key={run.scenario} className="grid grid-cols-[2rem_1fr_auto] gap-3 border-t border-line px-4 py-3 first:border-t-0">
                  <span className="font-mono text-xs text-subtle">{run.scenario}</span>
                  <span className="text-sm">{run.name}</span>
                  <span className={`font-mono text-xs ${run.verdict === "PASS" ? "text-pass" : run.verdict === "FAIL" ? "text-fail" : "text-unk"}`}>
                    {run.verdict}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </main>
    </div>
  );
}
