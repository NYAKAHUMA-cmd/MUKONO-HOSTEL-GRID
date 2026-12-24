'use client';

import { useEffect } from 'react';

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-navy-sm border border-navy/5">
        <h1 className="font-display font-light text-navy text-2xl">This panel failed to load</h1>
        <p className="mt-3 text-sm text-graphite">
          Something in the dashboard threw. The rest of the app is unaffected.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-3xl bg-navy px-6 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white hover:bg-navy-mid"
        >
          Try again
        </button>
        {error.digest ? <p className="mt-4 text-xs text-graphite/60">Digest: {error.digest}</p> : null}
      </div>
    </main>
  );
}
