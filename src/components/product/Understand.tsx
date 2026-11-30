import { motion, useReducedMotion } from "framer-motion";
import { useVisibleTicker } from "../../motion/hooks";
import { CountUp, Reveal, Stagger, StaggerItem } from "../../motion/primitives";
import { Badge, Dot, Icon, Meter, SectionHead } from "./ui";

const scattered = [
  { app: "LMS", state: "Session expired", tone: "err" as const },
  { app: "Attendance sheet", state: "attendance_v7_final.xlsx", tone: "warn" as const },
  { app: "Fee portal", state: "Password reset needed", tone: "err" as const },
  { app: "Timetable", state: "PDF · last updated Aug", tone: "warn" as const },
  { app: "Library", state: "Separate login", tone: "neutral" as const },
  { app: "Email", state: "214 unread", tone: "neutral" as const },
];

const stats = [
  { value: 11, suffix: " → 1", label: "Logins per student", note: "One Microsoft sign-in" },
  { value: 68, prefix: "−", suffix: "%", label: "Time on admin requests", note: "Agents handle routine work" },
  { value: 24, suffix: "/7", label: "AI tutor availability", note: "Grounded in course material" },
];

export function Understand() {
  const reduce = useReducedMotion();
  const { ref, tick } = useVisibleTicker(2600);
  const lines = [
    "Timetable synced · 3 changes",
    "Attendance 92.4% · on track",
    "2 deadlines this week",
    "Fee receipt filed",
  ];
  return (
    <section id="product" className="section">
      <div className="container">
        <SectionHead
          n="01"
          label="Understand"
          title={
            <>
              Universities run on a dozen systems.
              <br />
              <span className="muted">Students shouldn't have to.</span>
            </>
          }
          lead="Marks in one place, attendance in another, documents by email, approvals on paper. Student Portal replaces the maze with a single intelligent portal that knows who you are and what you need next."
        />

        <div className="compare" ref={ref}>
          <Reveal className="compare-col">
            <div className="card pad compare-card is-before">
              <div className="card-head">
                <h3 className="card-title">Today</h3>
                <Badge tone="err">6 tabs open</Badge>
              </div>
              <Stagger className="scatter" gap={0.07}>
                {scattered.map((s) => (
                  <StaggerItem key={s.app}>
                    <div className="scatter-row">
                      <Dot tone={s.tone} />
                      <b>{s.app}</b>
                      <span>{s.state}</span>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </Reveal>

          <div className="compare-arrow" aria-hidden>
            <motion.span
              animate={reduce ? undefined : { x: [0, 6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Icon name="arrow" size={22} />
            </motion.span>
          </div>

          <Reveal delay={0.15} className="compare-col">
            <div className="card pad compare-card is-after hover-lift">
              <div className="card-head">
                <h3 className="card-title">With Student Portal</h3>
                <Badge tone="ok">One portal</Badge>
              </div>
              <div className="unified">
                <div className="unified-top">
                  <span className="agent-badge">
                    <Icon name="sparkles" size={14} />
                  </span>
                  <div>
                    <b>Today for Aditya</b>
                    <span>Everything that needs you, ranked</span>
                  </div>
                </div>
                <ul className="unified-lines">
                  {lines.map((l, i) => {
                    const active = tick % lines.length === i;
                    return (
                      <li key={l} className={active ? "is-active" : ""}>
                        <Icon name="check" size={13} />
                        <span>{l}</span>
                      </li>
                    );
                  })}
                </ul>
                <Meter value={74} />
                <span className="unified-foot">Semester progress · 74%</span>
              </div>
            </div>
          </Reveal>
        </div>

        <Stagger className="stats" gap={0.1}>
          {stats.map((s) => (
            <StaggerItem key={s.label}>
              <div className="card pad stat hover-lift">
                <div className="stat-value">
                  <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <b>{s.label}</b>
                <span>{s.note}</span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="fine">Typical campus workload without a unified portal.</p>
      </div>
    </section>
  );
}
