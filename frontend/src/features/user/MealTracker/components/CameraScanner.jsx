import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../../../components/Icon.jsx';
import useLiveQuality from '../hooks/useLiveQuality.js';
import { measureSource } from '../../../../lib/imageQualityDom.js';
import { assessQuality } from '../../../../lib/imageQuality.js';

// Guide colour per verdict. Always paired with a text message, never colour alone.
const GUIDE = {
  ready: { corner: 'border-emerald-400', pill: 'bg-emerald-500/90 text-white', icon: 'check_circle' },
  improve: { corner: 'border-amber-400', pill: 'bg-amber-400/95 text-black', icon: 'info' },
  unsuitable: { corner: 'border-red-500', pill: 'bg-red-500/95 text-white', icon: 'warning' },
};
// Capture long side. 1600 px keeps small dishes legible on wide shots (the server downsizes to the same).
const CAPTURE_MAX = 1600;

// Live "Scan a Meal" camera: viewfinder + corner frame + capture.
// Capture snapshots to canvas and hands a JPEG dataURL to the parent,
// which feeds the existing AI analyze pipeline.
export default function CameraScanner({ onCapture = undefined, onClose = undefined }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(true);
  const [mode, setMode] = useState('single'); // 'single' = one plate, 'wide' = a whole table
  const [blocked, setBlocked] = useState(null); // { message, dataUrl } after a severe capture
  const ready = !error && !starting;
  const verdict = useLiveQuality(videoRef, ready && !blocked, mode);
  const guide = verdict ? GUIDE[verdict.state] : null;

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('UNSUPPORTED');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStarting(false);
      } catch (err) {
        if (cancelled) return;
        setStarting(false);
        if (err?.name === 'NotAllowedError') {
          setError('Camera blocked — allow camera access in your browser settings, then try again.');
        } else if (err?.message === 'UNSUPPORTED' || err?.name === 'NotFoundError') {
          setError('No camera found on this device. Use Gallery upload instead.');
        } else if (window.isSecureContext === false) {
          setError('Camera needs HTTPS or localhost. Open the app via https:// or use Gallery upload.');
        } else {
          setError('Could not start the camera. Use Gallery upload instead.');
        }
      }
    };
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    };
  }, []);

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const capture = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0) return;
    const longSide = Math.max(video.videoWidth, video.videoHeight);
    const scale = longSide > CAPTURE_MAX ? CAPTURE_MAX / longSide : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    // Judge the frame actually being sent (not the smoothed preview). Only severe problems stop it,
    // and the user can always send it anyway.
    const m = measureSource(canvas, canvas.width, canvas.height);
    const check = m ? assessQuality(m, { width: canvas.width, height: canvas.height, mode }) : null;
    if (check?.state === 'unsuitable') {
      setBlocked({ message: check.message, dataUrl });
      return;
    }
    onCapture?.(dataUrl);
  };

  // Portal to <body>: the page wrapper's fade-in animation creates a stacking
  // context, which would trap z-[100] beneath the mobile BottomNav.
  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black flex flex-col" role="dialog" aria-modal="true" aria-label="Scan a meal">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
        <button onClick={onClose} aria-label="Close camera" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
          <Icon name="close" className="text-[length:var(--fs-20)]" />
        </button>
        <p className="text-white text-[length:var(--fs-15)] font-semibold">Scan a Meal</p>
        <span className="w-10" />
      </div>

      {/* Viewfinder */}
      <div className="flex-1 relative min-h-0 bg-black overflow-hidden">
        {!error && (
          <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 w-full h-full object-cover" />
        )}
        {starting && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/70">
            <span className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            <p className="text-xs font-semibold tracking-widest uppercase">Starting camera…</p>
          </div>
        )}
        {/* Scan frame */}
        {!error && !starting && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={`relative aspect-[4/3] transition-[width] duration-300 ${mode === 'wide' ? 'w-[94%]' : 'w-[78%]'}`}>
              {['top-0 left-0 border-t-4 border-l-4 rounded-tl-2xl', 'top-0 right-0 border-t-4 border-r-4 rounded-tr-2xl', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl', 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl'].map(c => (
                <span key={c} className={`absolute w-10 h-10 transition-colors duration-300 ${guide ? guide.corner : 'border-[var(--accent)]'} ${c}`} />
              ))}
            </div>
          </div>
        )}
        {/* Live guidance: one short, plain sentence. aria-live so it is announced, not just coloured. */}
        {ready && !blocked && guide && (
          <div className="absolute left-0 right-0 top-3 flex justify-center pointer-events-none px-4">
            <p role="status" aria-live="polite" className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow ${guide.pill}`}>
              <Icon name={guide.icon} className="text-[length:var(--fs-16)]" />
              {verdict.message}
            </p>
          </div>
        )}
        {blocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center bg-black/70" role="alertdialog" aria-label="Photo needs a retake">
            <Icon name="warning" className="text-[length:var(--fs-40)] text-red-400" />
            <p className="text-white text-sm font-semibold leading-relaxed">{blocked.message}</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setBlocked(null)} className="min-h-[44px] px-5 rounded-full text-sm font-semibold bg-[var(--accent)] text-[var(--text-inverse)] active:scale-95 transition-all">
                Retake
              </button>
              <button type="button" onClick={() => onCapture?.(blocked.dataUrl)} className="min-h-[44px] px-5 rounded-full text-sm font-semibold bg-white/10 text-white hover:bg-white/20 active:scale-95 transition-all">
                Use anyway
              </button>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="material-symbols-outlined text-[length:var(--fs-40)] text-white/40">videocam_off</span>
            <p className="text-white/80 text-sm leading-relaxed">{error}</p>
          </div>
        )}
      </div>

      {/* Capture bar */}
      <div className="shrink-0 px-6 pt-4 text-center" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
        {ready && (
          <div className="mb-3 flex justify-center">
            <div role="group" aria-label="Capture mode" className="inline-flex rounded-full bg-white/10 p-1">
              {[['single', 'Single meal'], ['wide', 'Whole table']].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mode === id}
                  onClick={() => setMode(id)}
                  className={`min-h-[36px] px-4 rounded-full text-xs font-semibold transition-colors ${mode === id ? 'bg-white text-black' : 'text-white/80'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {ready && (
          <p className="text-white/60 text-xs mb-4">
            {mode === 'wide' ? 'Fit the whole table in view, then tap to detect each dish' : 'Point at your meal, then tap to detect items with AI'}
          </p>
        )}
        {/* Cancel | Capture | spacer — keeps the shutter centred */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            className="justify-self-start min-h-[44px] px-4 rounded-full text-white text-sm font-semibold bg-white/10 hover:bg-white/20 active:scale-95 transition-all"
          >
            Cancel
          </button>
          {ready ? (
            <button
              type="button"
              onClick={capture}
              disabled={Boolean(blocked)}
              aria-label="Capture meal photo"
              className="w-[72px] h-[72px] rounded-full bg-[var(--accent)] flex items-center justify-center ring-4 ring-[var(--accent)]/30 hover:brightness-110 active:scale-95 transition-all"
            >
              <Icon name="photo_camera" className="text-[length:var(--fs-28)] text-[var(--text-inverse)]" />
            </button>
          ) : (
            <span className="w-[72px] h-[72px]" aria-hidden="true" />
          )}
          <span aria-hidden="true" />
        </div>
      </div>
    </div>,
    document.body,
  );
}
