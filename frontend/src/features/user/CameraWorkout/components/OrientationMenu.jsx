import { useEffect, useRef, useState } from 'react';
import Icon from '../../../../components/Icon.jsx';

const OPTIONS = [
  { id: 'auto', label: 'Auto', icon: 'screen_rotation' },
  { id: 'portrait', label: 'Portrait', icon: 'stay_current_portrait' },
  { id: 'landscape', label: 'Landscape', icon: 'stay_current_landscape' },
];

// Compact fullscreen control: one glass button opening a 3-choice menu.
export default function OrientationMenu({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const current = OPTIONS.find((o) => o.id === value) ?? OPTIONS[0];

  return (
    <div ref={ref} className="relative pointer-events-auto">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Screen orientation: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-transform active:scale-95"
      >
        <Icon name={current.icon} className="text-lg" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-50 w-40 overflow-hidden rounded-2xl border border-white/15 bg-black/80 p-1 backdrop-blur-xl"
        >
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              role="menuitemradio"
              aria-checked={o.id === value}
              onClick={() => { onChange(o.id); setOpen(false); }}
              className={`flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 text-left text-[13px] font-semibold ${
                o.id === value ? 'bg-white/15 text-[var(--accent)]' : 'text-white/85'
              }`}
            >
              <Icon name={o.icon} className="text-lg" />
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
