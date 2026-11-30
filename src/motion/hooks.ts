import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * Integer tick that advances every `ms` while `enabled`.
 * With prefers-reduced-motion the tick stays at 0, so every live demo must
 * render a sensible static state at tick 0.
 */
export function useTicker(ms: number, enabled = true) {
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reduce || !enabled) return;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [ms, enabled, reduce]);
  return tick;
}

/** Ticker that only runs while the attached element is on screen. */
export function useVisibleTicker(ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "0px 0px 0px 0px" });
  const tick = useTicker(ms, visible);
  return { ref, tick, visible };
}

/**
 * Milliseconds elapsed since mount (while `enabled`), capped at `max`.
 * With prefers-reduced-motion it returns Infinity, i.e. the final state.
 */
export function useElapsed(
  enabled = true,
  max = Number.POSITIVE_INFINITY,
  interval = 80,
) {
  const reduce = useReducedMotion();
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (reduce || !enabled) return;
    const start = performance.now();
    const id = window.setInterval(() => {
      const e = performance.now() - start;
      setMs(Math.min(e, max));
      if (e >= max) window.clearInterval(id);
    }, interval);
    return () => window.clearInterval(id);
  }, [reduce, enabled, max, interval]);
  return reduce ? Number.POSITIVE_INFINITY : ms;
}

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
