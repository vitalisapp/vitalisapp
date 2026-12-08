import { useEffect, useState } from 'react';
import { measureSource } from '../../../../lib/imageQualityDom.js';
import { assessQuality, createQualityStabilizer, smoothMetrics } from '../../../../lib/imageQuality.js';

const SAMPLE_MS = 300; // ~3 measurements/s on a 320px copy: cheap, and plenty for guidance

/**
 * Live camera guidance. Measures the <video> on a small canvas a few times per second, smooths the
 * numbers, and debounces the verdict so the overlay does not flicker. Runs only while `active`
 * and the tab is visible; the interval is cleared on unmount. Each capture mode gets a fresh
 * stabilizer, and a verdict from another mode is never returned. null until the first reading.
 *
 * @param {{ current: HTMLVideoElement|null }} videoRef
 * @param {boolean} active
 * @param {'single'|'wide'} mode
 */
export default function useLiveQuality(videoRef, active, mode) {
  const [reading, setReading] = useState({ mode, verdict: null });

  useEffect(() => {
    if (!active) return undefined;
    const stabilizer = createQualityStabilizer();
    let smooth = null;
    let shown = null;
    const tick = () => {
      const video = videoRef.current;
      if (document.hidden || !video || video.readyState < 2 || !video.videoWidth) return;
      const m = measureSource(video, video.videoWidth, video.videoHeight);
      if (!m) return;
      smooth = smoothMetrics(smooth, m);
      const next = stabilizer.push(assessQuality(smooth, {
        width: video.videoWidth,
        height: video.videoHeight,
        mode,
      }));
      if (next !== shown) { shown = next; setReading({ mode, verdict: next }); }
    };
    const id = setInterval(tick, SAMPLE_MS);
    return () => clearInterval(id);
  }, [active, mode, videoRef]);

  return active && reading.mode === mode ? reading.verdict : null;
}
