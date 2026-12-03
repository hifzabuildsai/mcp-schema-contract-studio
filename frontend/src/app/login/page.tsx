import Link from "next/link";
import { Header } from "@/components/header";

export default function Login() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Header />
      <div className="mx-auto max-w-sm px-6 py-24">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-[var(--muted)] mt-1 mb-8">Continue with GitHub or try the public demo.</p>

        <button className="w-full rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-2.5 text-sm font-medium">
          Continue with GitHub
        </button>

        <div className="my-6 text-center text-xs text-[var(--muted)]">or</div>

        <Link href="/app" className="block w-full text-center rounded-lg border border-[var(--border)] py-2.5 text-sm">
          Enter demo mode
        </Link>

        <p className="mt-6 text-xs text-[var(--muted)] text-center">
          Auth.js + GitHub OAuth will be wired next. Demo mode is available now.
        </p>
      </div>
    </div>
  );
}
