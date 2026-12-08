import { useEffect, useId, useRef, useState } from 'react';
import { ASPECT_RATIOS } from '../../../../lib/cameraFraming.js';
import Icon from '../../../../components/Icon.jsx';

// Tiny outline drawn at the ratio's own proportions (max 14px side), so the choice reads at a glance.
function RatioGlyph({ ratio }) {
  if (ratio.fill) return <Icon name="fullscreen" className="shrink-0 text-[length:var(--fs-18)]" />;
  const k = 14 / Math.max(ratio.w, ratio.h);
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-[3px] border-2 border-current"
      style={{ width: Math.round(ratio.w * k) + 4, height: Math.round(ratio.h * k) + 4 }}
    />
  );
}

/**
 * Compact aspect-ratio picker: one button showing the current ratio, a small menu with the rest.
 * Controlled (`value` = ratio id). Escape / outside click close the menu; Escape is swallowed
 * while it is open so it does not also close the camera.
 *
 * @param {{ value: string, onChange: (id: string) => void, disabled?: boolean }} props
 */
export default function AspectRatioMenu({ value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuId = useId();
  const current = ASPECT_RATIOS.find((r) => r.id === value) || ASPECT_RATIOS[0];

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      e.stopImmediatePropagation();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey, true); // capture: runs before the camera's own Escape handler
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative justify-self-end">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Aspect ratio: ${current.label}${current.fill ? '' : ` ${current.id}`}`}
        onClick={() => setOpen((o) => !o)}
        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 text-white text-xs font-semibold tabular-nums transition-colors hover:bg-white/20 active:scale-95 disabled:opacity-40"
      >
        <RatioGlyph ratio={current} />
        {current.short || current.id}
      </button>
      {open && (
        <div
          id={menuId}
          role="radiogroup"
          aria-label="Camera aspect ratio"
          className="absolute right-0 top-full mt-2 w-56 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl bg-neutral-900 p-1.5 shadow-xl ring-1 ring-white/10"
        >
          {ASPECT_RATIOS.map((r) => {
            const selected = r.id === value;
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => { onChange(r.id); setOpen(false); }}
                className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3 text-left transition-colors ${selected ? 'bg-white text-black' : 'text-white/90 hover:bg-white/10'}`}
              >
                <RatioGlyph ratio={r} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold">{r.fill ? r.label : `${r.label} · ${r.id}`}</span>
                  <span className={`block truncate text-[11px] ${selected ? 'text-black/60' : 'text-white/50'}`}>{r.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
