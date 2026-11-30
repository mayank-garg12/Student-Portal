import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { Reveal, easeOut } from "../../motion/primitives";
import type { Tone } from "./data";

const paths = {
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7",
  calcheck: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  sparkles:
    "M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z",
  building: "M4 21V8l8-5 8 5v13M9 21v-6h6v6M8 11h.01M12 11h.01M16 11h.01",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  file: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  inbox: "M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5",
  bell: "M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "M5 12l5 5 9-10",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  moon: "M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z",
  monitor: "M3 5h18v12H3zM8 21h8M12 17v4",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  users:
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-3.5 3-6 7-6s7 2.5 7 6M17 5a3 3 0 0 1 0 6M22 19c0-2.5-1.5-4.5-4-5.3",
  cap: "M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  send: "M4 12l16-8-6 16-2.5-6.5z",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  pulse: "M3 12h4l2-6 4 12 2-6h6",
  plus: "M12 5v14M5 12h14",
  chev: "M9 6l6 6-6 6",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function MsLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 21 21" aria-hidden>
      <rect x="1" y="1" width="9" height="9" fill="#f25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
      <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
    </svg>
  );
}

export function GoogleLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Dot({ tone = "ok", pulse }: { tone?: Tone; pulse?: boolean }) {
  return <span className={`dot dot-${tone}${pulse ? " is-pulse" : ""}`} />;
}

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .filter((p) => /^[A-Za-z]/.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

export function Ring({
  value,
  size = 56,
  stroke = 6,
  tone = "accent",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: "accent" | "ok" | "warn" | "err";
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const r = (size - stroke) / 2;
  const c = size / 2;
  return (
    <div ref={ref} className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle
          className="ring-track"
          cx={c}
          cy={c}
          r={r}
          strokeWidth={stroke}
          fill="none"
        />
        <g transform={`rotate(-90 ${c} ${c})`}>
          <motion.circle
            className={`ring-bar ring-${tone}`}
            cx={c}
            cy={c}
            r={r}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: inView || reduce ? value / 100 : 0 }}
            transition={{ duration: reduce ? 0 : 1.2, ease: easeOut }}
          />
        </g>
      </svg>
      {children ? <div className="ring-label">{children}</div> : null}
    </div>
  );
}

export function Bars({
  values,
  labels,
  activeIndex,
  max,
  format = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1)),
}: {
  values: number[];
  labels: string[];
  activeIndex?: number;
  max?: number;
  format?: (v: number) => string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const m = max ?? Math.max(...values) * 1.15;
  return (
    <div ref={ref} className="bars">
      {values.map((v, i) => (
        <div className="bar-col" key={labels[i] + i}>
          <span className={`bar-val${i === activeIndex ? " is-active" : ""}`}>
            {format(v)}
          </span>
          <div className="bar-track">
            <motion.div
              className={`bar${i === activeIndex ? " is-active" : ""}`}
              initial={reduce ? false : { height: 0 }}
              animate={{ height: inView || reduce ? `${(v / m) * 100}%` : 0 }}
              transition={{
                duration: reduce ? 0 : 0.8,
                delay: reduce || !inView ? 0 : i * 0.04,
                ease: easeOut,
              }}
            />
          </div>
          <span className="bar-label">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function Spark({
  values,
  width = 88,
  height = 30,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;
  const d = values
    .map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (width - pad * 2);
      const y = height - pad - ((v - min) / span) * (height - pad * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg ref={ref} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <motion.path
        d={d}
        fill="none"
        className="spark-line"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: inView || reduce ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 1.2, ease: easeOut }}
      />
    </svg>
  );
}

/** Horizontal progress bar that animates to `value` percent. */
export function Meter({
  value,
  tone = "accent",
}: {
  value: number;
  tone?: "accent" | "ok" | "warn" | "err";
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <div ref={ref} className="meter">
      <motion.span
        className={`meter-fill meter-${tone}`}
        initial={reduce ? false : { width: 0 }}
        animate={{ width: inView || reduce ? `${value}%` : 0 }}
        transition={{ duration: reduce ? 0 : 0.9, ease: easeOut }}
      />
    </div>
  );
}

export function Frame({
  url,
  status,
  children,
  className = "",
}: {
  url: string;
  status?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`frame ${className}`}>
      <div className="frame-bar">
        <span className="frame-dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="frame-url">
          <Icon name="lock" size={11} />
          {url}
        </span>
        <span className="frame-status">{status}</span>
      </div>
      <div className="frame-body">{children}</div>
    </div>
  );
}

export function SectionHead({
  n,
  label,
  title,
  lead,
}: {
  n: string;
  label: string;
  title: ReactNode;
  lead: ReactNode;
}) {
  return (
    <Reveal className="sec-head">
      <div className="sec-eyebrow">
        <span className="sec-n">{n}</span>
        {label}
      </div>
      <h2 className="sec-title">{title}</h2>
      <p className="sec-lead">{lead}</p>
    </Reveal>
  );
}
