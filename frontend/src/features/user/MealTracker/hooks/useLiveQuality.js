import { useEffect, useState } from 'react';
import { measureSource } from '../../../../lib/imageQualityDom.js';
import { assessQuality, createQualityStabilizer, smoothMetrics } from '../../../../lib/imageQuality.js';
import { cropRect } from '../../../../lib/cameraFraming.js';

const SAMPLE_MS = 300; // ~3 measurements/s on a 320px copy: cheap, and plenty for guidance

/**
 * Live camera guidance. Measures the selected framing region of the <video> on a small canvas a
 * few times per second, smooths the numbers, and debounces the verdict so the overlay does not
 * flicker. Runs only while `active` and the tab is visible; the interval is cleared on unmount.
 * Each capture mode / framing gets a fresh stabilizer, and a verdict from another mode or
 * framing is never returned (no stale feedback after switching). null until the first reading.
 * This measures IMAGE QUALITY only; it never claims food was detected.
 *
 * @param {{ current: HTMLVideoElement|null }} videoRef
 * @param {boolean} active
 * @param {'single'|'wide'} mode
 * @param {{ w:number, h:number, id?:string }|null} [ratio] selected framing; null = whole frame
 */
export default function useLiveQuality(videoRef, active, mode, ratio = null) {
  const key = `${mode}|${ratio?.id ?? 'full'}`;
  const [reading, setReading] = useState({ key, verdict: null });

  useEffect(() => {
    if (!active) return undefined;
    const stabilizer = createQualityStabilizer();
    let smooth = null;
    let shown = null;
    const tick = () => {
      const video = videoRef.current;
      if (document.hidden || !video || video.readyState < 2 || !video.videoWidth) return;
      const crop = ratio ? cropRect(video.videoWidth, video.videoHeight, ratio) : null;
      const m = measureSource(video, video.videoWidth, video.videoHeight, crop);
      if (!m) return;
      smooth = smoothMetrics(smooth, m);
      const next = stabilizer.push(assessQuality(smooth, {
        width: crop ? crop.sw : video.videoWidth,
        height: crop ? crop.sh : video.videoHeight,
        mode,
      }));
      if (next !== shown) { shown = next; setReading({ key, verdict: next }); }
    };
    const id = setInterval(tick, SAMPLE_MS);
    return () => clearInterval(id);
  }, [active, mode, key, ratio, videoRef]);

  return active && reading.key === key ? reading.verdict : null;
}
