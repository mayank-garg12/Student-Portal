import { Reveal } from "../../motion/primitives";
import { useVisibleTicker } from "../../motion/hooks";
import { heroServices } from "./data";
import { Dot } from "./ui";

/** Tiny live system-status strip shown under the hero sign-in card. */
export function StatusStrip() {
  const { ref, tick } = useVisibleTicker(1800);
  return (
    <Reveal delay={0.25}>
      <div ref={ref} className="status-strip" aria-label="Live system status">
        <div className="status-head">
          <span className="status-all">
            <Dot tone="ok" pulse /> All systems operational
          </span>
          <span className="status-age">
            Updated {tick === 0 ? "now" : `${(tick % 5) + 1}s ago`}
          </span>
        </div>
        <ul className="status-list">
          {heroServices.map((s, i) => {
            const wobble = Math.sin(tick * 1.4 + i * 2) * (s.unit === "s" ? 0.15 : s.base * 0.09);
            const v = s.base + wobble;
            return (
              <li key={s.name}>
                <span>{s.name}</span>
                <span className="status-val num">
                  {s.unit === "s" ? v.toFixed(1) : Math.round(v)}
                  {s.unit}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </Reveal>
  );
}
