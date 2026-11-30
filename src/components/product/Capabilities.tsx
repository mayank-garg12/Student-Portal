import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useVisibleTicker } from "../../motion/hooks";
import { Stagger, StaggerItem, TypeText, easeOut } from "../../motion/primitives";
import { Badge, Icon, Meter, SectionHead, type IconName } from "./ui";

/* ───────── facets: pure functions of the card's tick ───────── */

function AcademicsFacet({ tick }: { tick: number }) {
  const rows = [
    { s: "Databases", g: 88, l: "A" },
    { s: "Operating Systems", g: 90, l: "A+" },
    { s: "Networks", g: 76, l: "B+" },
  ];
  return (
    <ul className="facet-rows">
      {rows.map((r, i) => {
        const g = Math.round(r.g + Math.sin(tick * 1.2 + i * 2) * 1.5);
        return (
          <li key={r.s}>
            <span>{r.s}</span>
            <Meter value={g} tone={g < 80 ? "warn" : "accent"} />
            <b className="num">{r.l}</b>
          </li>
        );
      })}
    </ul>
  );
}

const heat = [
  "ppppapp",
  "pppppap",
  "ppapppp",
  "pppppp-",
  "ppp??--",
];

function AttendanceFacet({ tick }: { tick: number }) {
  const marked = tick % 2 === 1;
  return (
    <div className="facet-attend">
      <div className="heat" aria-hidden>
        {heat.flatMap((row, r) =>
          row.split("").map((c, i) => {
            const live = c === "?";
            const tone = live ? (marked ? "p" : "w") : c;
            return <span key={`${r}-${i}`} className={`heat-cell heat-${tone}`} />;
          }),
        )}
      </div>
      <div className="facet-attend-side">
        <b className="num">{marked ? "31 / 36" : "30 / 36"}</b>
        <span>present now</span>
        <Badge tone={marked ? "ok" : "warn"}>{marked ? "Aditya ✓ checked in" : "Waiting for check-in"}</Badge>
      </div>
    </div>
  );
}

function TutorFacet() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <div ref={ref} className="facet-chat">
      <div className="msg msg-user">
        <div className="msg-bubble">Explain B-trees simply</div>
      </div>
      <div className="msg msg-ai">
        <span className="msg-avatar" aria-hidden>
          <Icon name="sparkles" size={12} />
        </span>
        <div className="msg-bubble">
          <TypeText
            text="Think of a library index: each level narrows the search, so finding any book takes only a few steps."
            speed={20}
            delay={700}
            enabled={inView}
          />
        </div>
      </div>
    </div>
  );
}

function CampusFacet({ tick }: { tick: number }) {
  const eta = 360 - ((tick * 2) % 360);
  const mm = Math.floor(eta / 60);
  const ss = String(eta % 60).padStart(2, "0");
  const rooms = [
    { n: "Lab 3", v: 72 },
    { n: "Library 2F", v: 54 },
    { n: "Auditorium", v: 31 },
  ];
  return (
    <div className="facet-campus">
      <div className="eta">
        <span>Shuttle 4 · arriving in</span>
        <b className="num">
          {mm}:{ss}
        </b>
      </div>
      <ul className="facet-rows">
        {rooms.map((r, i) => {
          const v = Math.round(r.v + Math.sin(tick * 1.1 + i * 2.4) * 6);
          return (
            <li key={r.n}>
              <span>{r.n}</span>
              <Meter value={v} tone={v > 85 ? "warn" : "accent"} />
              <b className="num">{v}%</b>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AdminFacet({ tick }: { tick: number }) {
  const items = ["Hostel change", "Fee waiver", "Lab access"];
  return (
    <ul className="facet-list">
      {items.map((it, i) => {
        const approved = (tick + i) % 4 < 2;
        return (
          <li key={it}>
            <span>{it}</span>
            <Badge tone={approved ? "ok" : "warn"}>{approved ? "Approved" : "Pending"}</Badge>
          </li>
        );
      })}
    </ul>
  );
}

function DocumentsFacet({ tick }: { tick: number }) {
  const items = ["Bonafide certificate", "Marksheet · Sem 4", "No-dues form"];
  return (
    <ul className="facet-list">
      {items.map((it, i) => {
        const generating = (tick + i) % 3 === 0;
        return (
          <li key={it}>
            <span className="facet-doc">
              <Icon name="file" size={14} />
              {it}
            </span>
            {generating ? (
              <span className="gen">
                <span className="mini-spin" /> Generating
              </span>
            ) : (
              <Badge tone="ok">Ready</Badge>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ───────── card ───────── */

type Module = {
  icon: IconName;
  title: string;
  body: string;
  ms: number;
  facet: (tick: number) => ReactNode;
};

const modules: Module[] = [
  { icon: "book", title: "Academics", body: "Grades, courses and progress, always current — with trends, not just numbers.", ms: 2200, facet: (t) => <AcademicsFacet tick={t} /> },
  { icon: "calcheck", title: "Attendance", body: "Check-ins sync live from class. Policy thresholds are tracked for you.", ms: 2000, facet: (t) => <AttendanceFacet tick={t} /> },
  { icon: "sparkles", title: "AI Tutor", body: "Course-grounded explanations, revision cards and study plans, any time.", ms: 3000, facet: () => <TutorFacet /> },
  { icon: "building", title: "Campus Ops", body: "Rooms, shuttles and labs with live occupancy and change notices.", ms: 1000, facet: (t) => <CampusFacet tick={t} /> },
  { icon: "shield", title: "Admin", body: "Requests are routed, checked against policy and approved with a signed trail.", ms: 2000, facet: (t) => <AdminFacet tick={t} /> },
  { icon: "file", title: "Documents", body: "Certificates and records generated on demand, verified and downloadable.", ms: 1800, facet: (t) => <DocumentsFacet tick={t} /> },
];

function ModuleCard({ m }: { m: Module }) {
  const { ref, tick } = useVisibleTicker(m.ms);
  const reduce = useReducedMotion();
  return (
    <motion.div
      ref={ref}
      className="card module hover-lift"
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ duration: 0.3, ease: easeOut }}
    >
      <div className="module-head">
        <span className="module-icon">
          <Icon name={m.icon} size={17} />
        </span>
        <h3>{m.title}</h3>
      </div>
      <p>{m.body}</p>
      <div className="facet">{m.facet(tick)}</div>
    </motion.div>
  );
}

export function Capabilities() {
  return (
    <section id="capabilities" className="section">
      <div className="container">
        <SectionHead
          n="04"
          label="Capabilities"
          title={
            <>
              Six modules.
              <br />
              <span className="muted">One shared memory.</span>
            </>
          }
          lead="Each module is useful on its own and smarter together — the tutor knows your timetable, the registrar knows your attendance, and nothing is entered twice."
        />
        <Stagger className="modules" gap={0.07}>
          {modules.map((m) => (
            <StaggerItem key={m.title}>
              <ModuleCard m={m} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
