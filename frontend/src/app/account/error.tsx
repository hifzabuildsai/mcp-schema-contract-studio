"use client";

import { useEffect } from "react";

export default function AccountError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <main className="mx-auto max-w-md px-4 py-16">
        <p className="kicker">Error</p>
        <h1 className="display mt-3 text-4xl">Could not load account</h1>
        <p className="mt-4 text-sm text-muted">{error.message}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 h-11 rounded-md border border-line px-4 text-sm"
        >
          Try again
        </button>
      </main>
    </div>
  );
}
