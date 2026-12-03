import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { SiteHeader } from "@/components/chrome";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/account");

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16">
        <p className="kicker">Account</p>
        <h1 className="display mt-3 text-5xl">Sign in</h1>
        <p className="mt-4 text-sm text-muted">
          GitHub keeps your ledger. The inspector still runs as a public demo without an account.
        </p>
        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("github", { redirectTo: "/account" });
          }}
        >
          <button type="submit" className="h-11 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">
            Continue with GitHub
          </button>
        </form>
        <Link href="/studio" className="mt-6 inline-flex text-sm text-muted">
          Stay in the demo
        </Link>
      </main>
    </div>
  );
}
