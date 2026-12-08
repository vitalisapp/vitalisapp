import { KIND, errorKind, getUserFriendlyError, isRetryable } from '../../lib/errorMessages.js';

// ErrorState — "this section/page failed to load" with a recovery action.
//
//   <ErrorState message="…" onRetry={load} />                    (original API, unchanged)
//   <ErrorState error={err} context="dashboard" onRetry={load} /> (message + icon derived)
//   variant: 'section' (default, card-sized) | 'page' (centred, full area) | 'inline' (one line)
//
// Always safe copy: pass an `error` and the central layer picks the words; a raw `message`
// string is shown as given (callers hand it text that already came from the same layer).
const ICON_BY_KIND = {
  [KIND.OFFLINE]: 'wifi_off',
  [KIND.NETWORK]: 'cloud_off',
  [KIND.UNAVAILABLE]: 'cloud_off',
  [KIND.TIMEOUT]: 'hourglass_empty',
  [KIND.SESSION]: 'lock',
  [KIND.FORBIDDEN]: 'lock',
};

export default function ErrorState({
  message = undefined,
  error = undefined,
  context = undefined,
  title = undefined,
  onRetry = null,
  retryLabel = 'Try again',
  variant = 'section',
}) {
  const kind = error ? errorKind(error) : KIND.UNKNOWN;
  const text = message || (error ? getUserFriendlyError(error, { context, action: 'load' }) : null) || 'Something went wrong. Please try again.';
  const icon = ICON_BY_KIND[kind] || 'error';
  // Offering a retry for a non-retryable failure (e.g. forbidden) only frustrates.
  const canRetry = onRetry && (!error || isRetryable(error));
  const retry = canRetry ? (
    <button
      type="button"
      onClick={onRetry}
      className="px-4 py-2.5 min-h-[44px] rounded-[var(--radius-md)] bg-[var(--error)] text-white text-[length:var(--fs-13)] font-semibold hover:brightness-110 transition-[filter] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {retryLabel}
    </button>
  ) : null;

  if (variant === 'page') {
    return (
      <div role="alert" className="min-h-[40dvh] flex flex-col items-center justify-center gap-3 p-8 text-center">
        <span aria-hidden="true" className="material-symbols-outlined text-[length:var(--fs-36)] text-[var(--text-muted)]">{icon}</span>
        {title && <p className="text-sm font-bold text-[var(--text-primary)]">{title}</p>}
        <p className="text-[length:var(--fs-14)] text-[var(--text-secondary)] max-w-[40ch]">{text}</p>
        {retry}
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <p role="alert" className="flex items-center gap-2 text-[length:var(--fs-13)] text-[var(--error)]">
        <span aria-hidden="true" className="material-symbols-outlined text-[length:var(--fs-18)]">{icon}</span>
        <span>{text}</span>
        {canRetry && (
          <button type="button" onClick={onRetry} className="underline underline-offset-2 font-semibold min-h-[44px] px-1">
            {retryLabel}
          </button>
        )}
      </p>
    );
  }

  return (
    <div role="alert" className="p-5 rounded-[var(--radius-lg)] bg-[var(--error-bg)] border border-[var(--error)]/25 text-[var(--error)] text-[length:var(--fs-14)] flex flex-col gap-3 items-start">
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="material-symbols-outlined text-[length:var(--fs-18)]">{icon}</span>
        {title ? <span><strong className="block">{title}</strong>{text}</span> : text}
      </span>
      {retry}
    </div>
  );
}
