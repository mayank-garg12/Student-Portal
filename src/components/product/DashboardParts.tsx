import { useReducedMotion } from "framer-motion";
import { CountUp, Magnetic, TypeText } from "../../motion/primitives";
import type { Kpi, RoleData } from "./data";
import { Badge, Bars, Icon, Meter, Ring, Spark } from "./ui";

export function KpiCard({ kpi, tick }: { kpi: Kpi; tick: number }) {
  const value = kpi.ring ? kpi.value + Math.sin(tick * 1.3) * 0.3 : kpi.value;
  return (
    <div className="card kpi hover-lift">
      <div className="kpi-top">
        <span className="kpi-label">{kpi.label}</span>
        {kpi.ring ? (
          <Ring value={Math.min(100, value)} size={44} stroke={5} tone={kpi.tone === "ok" ? "ok" : "accent"} />
        ) : kpi.spark ? (
          <Spark values={kpi.spark} />
        ) : (
          <span className={`pip pip-${kpi.tone ?? "neutral"}`} />
        )}
      </div>
      <div className="kpi-value">
        <CountUp value={value} decimals={kpi.decimals} suffix={kpi.suffix} />
      </div>
      <div className={`kpi-note tone-${kpi.tone ?? "neutral"}`}>{kpi.note}</div>
    </div>
  );
}

export function ChartCard({ d, tick }: { d: RoleData; tick: number }) {
  const series = d.series.map((v, i) =>
    i === d.todayIdx ? v + Math.sin(tick * 1.7) * (d.chartUnit === "%" ? 1.2 : d.chartUnit === "h" ? 0.35 : 3) : v,
  );
  return (
    <div className="card pad hover-lift">
      <div className="card-head">
        <div>
          <h3 className="card-title">{d.chartTitle}</h3>
          <p className="card-sub">Updating live · today highlighted</p>
        </div>
        <Badge tone="info">This week</Badge>
      </div>
      <Bars
        values={series}
        labels={d.chartLabels}
        activeIndex={d.todayIdx}
        max={Math.max(...d.series) * 1.2}
        format={(v) => (d.chartUnit === "h" ? v.toFixed(1) : String(Math.round(v)))}
      />
    </div>
  );
}

export function ScheduleCard({
  d,
  tick,
  onOpen,
}: {
  d: RoleData;
  tick: number;
  onOpen?: () => void;
}) {
  const progress = Math.min(96, 36 + tick * 4);
  return (
    <div className="card pad hover-lift">
      <div className="card-head">
        <div>
          <h3 className="card-title">Today</h3>
          <p className="card-sub">Schedule synced from timetable</p>
        </div>
        <button type="button" className="icon-btn" aria-label="Open courses" onClick={onOpen}>
          <Icon name="clock" size={16} />
        </button>
      </div>
      <ul className="schedule">
        {d.schedule.map((s) => (
          <li key={s.time} className={`sched sched-${s.state}`}>
            <button type="button" className="sched-hit" onClick={onOpen}>
            <span className="sched-time num">{s.time}</span>
            <span className="sched-rail" aria-hidden />
            <div className="sched-body">
              <b>{s.title}</b>
              <span>{s.room}</span>
              {s.state === "live" ? (
                <div className="sched-live">
                  <Meter value={progress} />
                  <span>In session</span>
                </div>
              ) : null}
            </div>
            {s.state === "done" ? (
              <Badge tone="ok">Done</Badge>
            ) : s.state === "next" ? (
              <Badge tone="info">Next</Badge>
            ) : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AgentCard({ d, tick }: { d: RoleData; tick: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="card pad agent-card hover-lift">
      <div className="card-head">
        <div className="agent-title">
          <span className="agent-badge">
            <Icon name="sparkles" size={14} />
          </span>
          <h3 className="card-title">{d.agentTitle}</h3>
        </div>
        <Badge tone="ok">Live</Badge>
      </div>
      <p className="agent-text">
        <TypeText text={d.insight} speed={18} delay={300} />
      </p>
      <ul className="runs">
        {d.runs.map((r, i) => {
          const p = reduce ? 100 : Math.max(8, (tick * 33 + i * 37 + 20) % 100);
          const done = p > 88;
          return (
            <li key={r}>
              <span className="run-name">{r}</span>
              <Meter value={p} tone={done ? "ok" : "accent"} />
              <span className="run-state">{done ? "Done" : `${p}%`}</span>
            </li>
          );
        })}
      </ul>
      <div className="agent-actions">
        <Magnetic className="inline">
          <button type="button" className="btn btn-primary btn-sm">
            Plan it for me
          </button>
        </Magnetic>
        <button type="button" className="btn btn-ghost btn-sm">
          Not now
        </button>
      </div>
    </div>
  );
}
