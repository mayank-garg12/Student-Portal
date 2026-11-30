import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useElapsed } from "./hooks";

export const easeOut = [0.16, 1, 0.3, 1] as const;

/** Scroll-linked fade + translate reveal. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once, margin: "-8% 0px" }}
      transition={{ duration: 0.7, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({
  children,
  className,
  delay = 0,
  gap = 0.08,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  gap?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView={reduce ? undefined : "show"}
      viewport={{ once: true, margin: "-10% 0px" }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: gap, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={
        reduce
          ? undefined
          : {
              hidden: { opacity: 0, y: 16 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.55, ease: easeOut },
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

/** Use with a `key` on the element so AnimatePresence can swap content. */
export function FadeSwap({
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={reduce ? undefined : { opacity: 0, y: -6, filter: "blur(3px)" }}
      transition={{ duration: 0.32, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

/** Extremely subtle scroll parallax. */
export function Parallax({
  children,
  className,
  strength = 10,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [0, 0] : [strength, -strength],
  );
  const smooth = useSpring(y, { stiffness: 80, damping: 26 });
  return (
    <motion.div ref={ref} className={className} style={{ y: smooth }}>
      {children}
    </motion.div>
  );
}

/** Wrapper that elevates and scales slightly on hover / press. */
export function Magnetic({
  children,
  className,
  ...rest
}: HTMLMotionProps<"div">) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Counts up when first on screen and tweens on later value changes. */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [shown, setShown] = useState(reduce ? value : 0);
  const from = useRef(0);

  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    if (!inView) return;
    const controls = animate(from.current, value, {
      duration: 1.1,
      ease: easeOut,
      onUpdate: (v) => {
        from.current = v;
        setShown(v);
      },
    });
    return () => controls.stop();
  }, [value, inView, reduce]);

  return (
    <span ref={ref} className="num">
      {prefix}
      {shown.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/** Types text out character by character; static under reduced motion. */
export function TypeText({
  text,
  speed = 22,
  delay = 0,
  enabled = true,
  caret = true,
}: {
  text: string;
  speed?: number;
  delay?: number;
  enabled?: boolean;
  caret?: boolean;
}) {
  const total = delay + text.length * speed;
  const ms = useElapsed(enabled, total + 80);
  const n = Math.max(
    0,
    Math.min(text.length, Math.floor((ms - delay) / speed)),
  );
  const done = n >= text.length;
  return (
    <span>
      {text.slice(0, n)}
      {caret && !done && enabled ? <span className="caret" aria-hidden /> : null}
    </span>
  );
}

/**
 * Writes text character-by-character into the DOM (typewriter).
 * Uses interval state so the effect is visible even when CSS transitions
 * are disabled by prefers-reduced-motion.
 */
export function LetterReveal({
  text,
  className,
  delay = 0,
  speed = 38,
  caret = true,
  onDone,
}: {
  text: string;
  className?: string;
  delay?: number;
  /** ms between characters */
  speed?: number;
  caret?: boolean;
  onDone?: () => void;
}) {
  const [n, setN] = useState(0);
  const [started, setStarted] = useState(false);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    setN(0);
    setStarted(false);
    doneRef.current = false;
    let intervalId = 0;
    const startId = window.setTimeout(() => {
      setStarted(true);
      let i = 0;
      intervalId = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) {
          window.clearInterval(intervalId);
          if (!doneRef.current) {
            doneRef.current = true;
            onDoneRef.current?.();
          }
        }
      }, speed);
    }, delay);
    return () => {
      window.clearTimeout(startId);
      window.clearInterval(intervalId);
    };
  }, [text, delay, speed]);

  const done = n >= text.length;
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{text.slice(0, n)}</span>
      {caret && started && !done ? <span className="caret" aria-hidden /> : null}
    </span>
  );
}

/** Thin vertical line + node that draws between sections. */
export function Connector() {
  const reduce = useReducedMotion();
  return (
    <div className="connector" aria-hidden>
      <motion.span
        className="connector-line"
        initial={reduce ? false : { scaleY: 0 }}
        whileInView={reduce ? undefined : { scaleY: 1 }}
        viewport={{ once: true, margin: "-5% 0px" }}
        transition={{ duration: 0.9, ease: easeOut }}
      />
      <motion.span
        className="connector-node"
        initial={reduce ? false : { scale: 0, opacity: 0 }}
        whileInView={reduce ? undefined : { scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-5% 0px" }}
        transition={{ duration: 0.4, delay: 0.7, ease: easeOut }}
      />
    </div>
  );
}
