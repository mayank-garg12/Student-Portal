import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useState } from "react";
import { useVisibleTicker } from "../../motion/hooks";
import { FadeSwap, Parallax, Reveal } from "../../motion/primitives";
import { ActivityFeed } from "./ActivityFeed";
import { AgentCard, ChartCard, KpiCard, ScheduleCard } from "./DashboardParts";
import { roleData, type Role } from "./data";
import { Avatar, Dot, Frame, SectionHead } from "./ui";

const roles: Role[] = ["student", "faculty", "admin"];

export function DashboardDemo() {
  const [role, setRole] = useState<Role>("student");
  const { ref, tick } = useVisibleTicker(3000);
  const d = roleData[role];
  const synced = tick === 0 ? 0 : (tick % 3) + 1;

  return (
    <section id="demo" className="section">
      <div className="container">
        <SectionHead
          n="02"
          label="See it working"
          title={
            <>
              Your whole campus,
              <br />
              <span className="muted">in one live view.</span>
            </>
          }
          lead="This isn't a screenshot. Attendance syncs, agents work, approvals land and charts move in real time — switch roles to see the same system through each lens."
        />

        <Reveal delay={0.1} className="role-switch-wrap">
          <LayoutGroup id="role-switch">
            <div className="segmented" role="tablist" aria-label="View as role">
              {roles.map((r) => (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={role === r}
                  className={`seg${role === r ? " is-active" : ""}`}
                  onClick={() => setRole(r)}
                >
                  {role === r ? (
                    <motion.span layoutId="seg-pill" className="seg-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  ) : null}
                  <span className="seg-label">{roleData[r].label}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </Reveal>

        <Parallax strength={10}>
          <Reveal delay={0.15}>
            <div ref={ref}>
              <Frame
                className="frame-lg"
                url="portal / overview"
                status={
                  <span className="live-pill">
                    <Dot tone="ok" pulse /> Live · synced {synced === 0 ? "now" : `${synced}s ago`}
                  </span>
                }
              >
                <AnimatePresence mode="wait" initial={false}>
                  <FadeSwap key={role} id={role} className="dash">
                    <div className="dash-head">
                      <div className="dash-who">
                        <Avatar name={d.name} size={36} />
                        <div>
                          <h3>{d.greeting}</h3>
                          <p>{d.sub}</p>
                        </div>
                      </div>
                    </div>
                    <div className="grid-4">
                      {d.kpis.map((k) => (
                        <KpiCard key={k.label} kpi={k} tick={tick} />
                      ))}
                    </div>
                    <div className="grid-chart">
                      <ChartCard d={d} tick={tick} />
                      <ScheduleCard d={d} tick={tick} />
                    </div>
                    <div className="grid-2">
                      <div className="card pad hover-lift">
                        <div className="card-head">
                          <div>
                            <h3 className="card-title">Activity</h3>
                            <p className="card-sub">Every action across agents and people</p>
                          </div>
                          <span className="live-pill">
                            <Dot tone="ok" pulse /> Live
                          </span>
                        </div>
                        <ActivityFeed events={d.events} tick={tick} filterKey={role} />
                      </div>
                      <AgentCard d={d} tick={tick} />
                    </div>
                  </FadeSwap>
                </AnimatePresence>
              </Frame>
            </div>
          </Reveal>
        </Parallax>
        <p className="fine">Switch roles above — the product adapts to who is looking.</p>
      </div>
    </section>
  );
}
