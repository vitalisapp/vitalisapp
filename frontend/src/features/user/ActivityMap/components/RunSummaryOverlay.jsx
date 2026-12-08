import React, { Suspense, useState } from 'react';
import { lazyWithReload as lazy } from '../../../../lib/lazyWithReload.js';

// Loaded on first open only: image/share code stays out of the run screen's bundle.
const ShareActivityModal = lazy(() => import('./ShareActivityModal.jsx'));

// Post-run card: floating white summary sheet over the replayed route, accent Save.
// After a successful save the same sheet turns into "Run saved" with Share / Done.
const RunSummaryOverlay = ({ metrics = undefined, splits = undefined, formatTime = undefined, savedRun = null, onSave = undefined, onDiscard = undefined, onDone = undefined, isSaving = undefined }) => {
  const [shareOpen, setShareOpen] = useState(false);
  const shareActivity = savedRun && {
    id: savedRun.id,
    created_at: savedRun.created_at,
    distance: metrics.distance,
    duration: metrics.time,
    pace: metrics.pace,
  };

  return (
  <div className="absolute inset-0 z-[500] pointer-events-none">
    {/* Top badge */}
    <div className="absolute top-0 left-0 right-0 pointer-events-auto">
      <div className="flex items-start justify-center pt-3 sm:pt-4 px-4">
        <div className="bg-[var(--bg-card)] border border-[var(--border-light)] shadow-[var(--shadow-lg)] rounded-full px-4 sm:px-5 py-2 text-center">
          <p className="text-[length:var(--fs-11)] sm:text-[length:var(--fs-12)] font-bold text-[var(--text-primary)]">
            {savedRun ? 'Run saved' : 'Nice work — run complete'}
          </p>
        </div>
      </div>
    </div>

    {/* Bottom sheet */}
    <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
      <div
        className="px-3 sm:px-4 md:px-6"
        style={{ paddingBottom: 'max(5rem, calc(env(safe-area-inset-bottom, 0px) + 5rem))' }}
      >
        <div className="mx-auto w-full max-w-[560px] glass-panel border border-[var(--border-light)] rounded-2xl p-4 sm:p-5">
          <div className="flex">
            <div className="flex-1 min-w-0">
              <p className="text-[length:var(--fs-11)] text-[var(--text-muted)]">Distance</p>
              <p className="text-[length:var(--fs-22)] sm:text-2xl font-semibold tabular-nums tracking-tight text-[var(--text-primary)] leading-tight">
                {(metrics.distance || 0).toFixed(2)}
                <span className="text-[length:var(--fs-12)] font-normal text-[var(--text-muted)] ml-0.5">km</span>
              </p>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[length:var(--fs-11)] text-[var(--text-muted)]">Moving Time</p>
              <p className="text-[length:var(--fs-22)] sm:text-2xl font-semibold tabular-nums tracking-tight text-[var(--text-primary)] leading-tight">
                {formatTime(metrics.time)}
              </p>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[length:var(--fs-11)] text-[var(--text-muted)]">Pace</p>
              <p className="text-[length:var(--fs-22)] sm:text-2xl font-semibold tabular-nums tracking-tight text-[var(--accent-dark)] dark:text-[var(--accent)] leading-tight">
                {metrics.pace || '–'}
              </p>
            </div>
          </div>

          {splits.length > 0 && (
            <div className="mt-3 max-h-[72px] sm:max-h-[80px] overflow-y-auto no-scrollbar border-t border-[var(--border-light)] pt-1">
              {splits.map((s) => (
                <div key={s.km} className="flex justify-between items-center py-1">
                  <span className="text-[length:var(--fs-12)] font-semibold text-[var(--text-muted)]">{s.km} km</span>
                  <span className="text-[length:var(--fs-13)] font-bold tabular-nums text-[var(--text-primary)]">{s.pace}</span>
                </div>
              ))}
            </div>
          )}

          {savedRun ? (
            <div className="flex gap-2 sm:gap-3 mt-4">
              <button
                onClick={() => setShareOpen(true)}
                className="flex-1 bg-[var(--accent)] text-[var(--text-inverse)] rounded-full py-3 text-[length:var(--fs-14)] font-bold hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[length:var(--fs-20)]" aria-hidden="true">ios_share</span>
                Share activity
              </button>
              <button
                onClick={onDone}
                className="px-5 py-3 rounded-full border border-[var(--border-light)] text-[length:var(--fs-13)] font-bold text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <div className="flex gap-2 sm:gap-3 mt-4">
              <button
                onClick={onDiscard}
                disabled={isSaving}
                className="px-5 py-3 rounded-full text-[length:var(--fs-13)] font-bold text-[var(--text-muted)] hover:text-[var(--error)] transition-colors disabled:opacity-40"
              >
                Discard
              </button>
              <button
                onClick={onSave}
                disabled={isSaving}
                className="flex-1 bg-[var(--accent)] text-[var(--text-inverse)] rounded-full py-3 text-[length:var(--fs-14)] font-bold hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSaving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {isSaving ? 'Saving…' : 'Save Activity'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
    {shareOpen && shareActivity && (
      <Suspense fallback={null}>
        <ShareActivityModal activity={shareActivity} isOpen={shareOpen} onClose={() => setShareOpen(false)} />
      </Suspense>
    )}
  </div>
  );
};

export default RunSummaryOverlay;
