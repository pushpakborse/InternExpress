import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion.js';

const DURATION_MS = 900;

/** Counts from the previous value to the new one. */
export default function CountUp({ value }) {
  const [shown, setShown] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const from = latest.current;
    let frame;

    function step(now) {
      const progress = Math.min(1, Math.max(0, now - start) / DURATION_MS);
      const eased = 1 - (1 - progress) ** 3;
      latest.current = Math.round(from + (value - from) * eased);
      setShown(latest.current);
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    }

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return prefersReducedMotion() ? value : shown;
}
