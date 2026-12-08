import { Component } from 'react';

// ErrorBoundary — a render crash in one subtree must never blank the whole PWA shell.
//
//   level="app" | "route" | "section"   how much UI to replace (and which actions to offer)
//   resetKey                            when it changes (e.g. the pathname) the boundary clears
//                                       itself, so navigating away from a crashed page recovers
//   fallback / onRetry                  optional overrides
//
// Boundaries only catch RENDER errors. Failed requests and event-handler errors are handled
// where they happen (apiClient → notifyError / ErrorState); this is the last safety net.
// The fallback never shows the exception text or a component stack — those go to the console only.
const CHUNK_RE = /dynamically imported module|importing a module script failed|chunk|Loading chunk/i;

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isChunkError: false };
  }

  static getDerivedStateFromError(error) {
    // Lazy-chunk failures (new deploy, stale PWA) can't be fixed by state reset.
    return { hasError: true, isChunkError: CHUNK_RE.test(String(error?.message || '')) };
  }

  componentDidCatch(error, info) {
    // Diagnostics for developers/support: console only, component stack in dev only.
    console.error('[ErrorBoundary]', this.props.level || 'route', error?.name, error?.message,
      import.meta.env.DEV ? info?.componentStack : '');
  }

  componentDidUpdate(prev) {
    if (this.state.hasError && prev.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isChunkError: false });
    }
  }

  handleRetry = () => {
    // Stale lazy chunk (new deploy) needs a hard reload, not a state reset.
    if (this.state.isChunkError) {
      try { window.location.reload(); } catch { /* noop */ }
      return;
    }
    this.setState({ hasError: false, isChunkError: false });
    this.props.onRetry?.();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    const level = this.props.level || 'route';
    const { isChunkError } = this.state;
    const compact = level === 'section';
    const title = isChunkError ? 'A new version is available' : 'Something went wrong';
    const text = isChunkError
      ? 'Reload VITALIS to get the latest version.'
      : compact
        ? 'Something went wrong while loading this section.'
        : 'Something went wrong while loading this page. Your data is safe.';

    return (
      <div
        role="alert"
        className={`flex flex-col items-center justify-center gap-3 text-center ${compact ? 'p-5 rounded-[var(--radius-lg)] border border-[var(--border-light)] bg-[var(--bg-card)]' : 'min-h-[40dvh] p-8'}`}
      >
        <span aria-hidden="true" className="material-symbols-outlined text-[length:var(--fs-36)] text-[var(--text-muted)]">
          {isChunkError ? 'system_update_alt' : 'error'}
        </span>
        <p className="text-sm font-bold text-[var(--text-primary)]">{title}</p>
        <p className="text-xs text-[var(--text-muted)] max-w-[36ch]">{text}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={this.handleRetry}
            className="px-4 py-2 min-h-[44px] rounded-xl bg-[var(--accent)] text-[var(--text-inverse)] text-xs font-black uppercase tracking-widest"
          >
            {isChunkError ? 'Reload' : 'Try again'}
          </button>
          {!compact && (
            <button
              type="button"
              onClick={() => { window.location.href = '/'; }}
              className="px-4 py-2 min-h-[44px] rounded-xl border border-[var(--border-light)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Go home
            </button>
          )}
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
