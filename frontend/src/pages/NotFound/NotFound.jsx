import { Link, useLocation, useNavigate } from 'react-router-dom';

// pages/NotFound — real 404 so broken links don't silently mask as home
export default function NotFound() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <main className="relative min-h-dvh flex items-center justify-center overflow-hidden p-6 bg-[var(--bg-primary)]">
      {/* Soft accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-3xl bg-[var(--accent)]"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-5 text-center">
        <div className="relative select-none" aria-hidden="true">
          <span className="block text-[clamp(7rem,32vw,11rem)] font-black leading-none tracking-tighter text-[var(--accent)] opacity-90">
            404
          </span>
          <span className="material-symbols-outlined absolute -right-2 -top-1 rotate-12 text-[length:var(--fs-48)] text-[var(--text-muted)]">
            directions_run
          </span>
        </div>

        <h1 className="text-2xl font-black text-[var(--text-primary)]">
          404 — Page not found
        </h1>
        <p className="max-w-[38ch] text-sm text-[var(--text-muted)]">
          Looks like you ran off the route. The page you&apos;re looking for doesn&apos;t
          exist or may have been moved.
        </p>

        <code className="max-w-full truncate rounded-lg border border-[var(--border-light)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
          {pathname}
        </code>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-black uppercase tracking-widest text-[var(--text-inverse)] transition hover:opacity-90"
          >
            <span className="material-symbols-outlined text-base">home</span>
            Dashboard
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-light)] px-5 py-2.5 text-xs font-bold text-[var(--text-secondary)] transition hover:bg-[var(--bg-secondary,transparent)]"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Go back
          </button>
        </div>
      </div>
    </main>
  );
}
