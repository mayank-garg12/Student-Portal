import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { clamp01, useElapsed } from "../../motion/hooks";
import { FadeSwap, Reveal, Stagger, StaggerItem, easeOut } from "../../motion/primitives";
import { Avatar, Badge, Frame, Icon, Meter, SectionHead, type IconName } from "./ui";

const STEP_MS = 7000;

/* ───────── panels (each mounts fresh per step so its timeline restarts) ───────── */

const REQUEST =
  "Request my bonafide certificate and extend my library loan by a week.";

function AskPanel() {
  const ms = useElapsed(true, 4600);
  const n = Math.max(0, Math.min(REQUEST.length, Math.floor((ms - 250) / 28)));
  const typed = n >= REQUEST.length;
  const intents = [
    { icon: "file" as const, label: "Document", detail: "Bonafide certificate" },
    { icon: "book" as const, label: "Library", detail: "Extend loan +7 days" },
    { icon: "shield" as const, label: "Policy", detail: "Eligible · no holds" },
  ];
  return (
    <div className="wf-panel">
      <div className="wf-label">New request</div>
      <div className="ask-box">
        <span className="ask-text">
          {REQUEST.slice(0, n)}
          {!typed ? <span className="caret" aria-hidden /> : null}
        </span>
        <span className={`send${typed ? " is-ready" : ""}`}>
          <Icon name="send" size={14} />
        </span>
      </div>
      <div className="wf-label">Understood as</div>
      <ul className="intents">
        {intents.map((it, i) =>
          ms >= 2400 + i * 380 ? (
            <motion.li
              key={it.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: easeOut }}
            >
              <span className="intent-icon">
                <Icon name={it.icon} size={15} />
              </span>
              <div>
                <b>{it.label}</b>
                <span>{it.detail}</span>
              </div>
              <Icon name="check" size={14} />
            </motion.li>
          ) : null,
        )}
      </ul>
    </div>
  );
}

const agents = [
  { name: "Records agent", task: "Verify enrolment · generate certificate", start: 300, dur: 2400 },
  { name: "Library agent", task: "Check holds · extend loan to 3 Dec", start: 800, dur: 1900 },
  { name: "Finance agent", task: "Confirm no pending dues", start: 1200, dur: 1400 },
];

const logs = [
  { at: 500, text: "records.verify_enrolment", out: "active · sem 5" },
  { at: 1100, text: "finance.check_dues", out: "₹0 pending" },
  { at: 1700, text: "library.check_holds", out: "none" },
  { at: 2300, text: "library.extend_loan", out: "due 03 Dec" },
  { at: 2900, text: "records.render_template", out: "bonafide_v3.pdf" },
];

function AgentsPanel() {
  const ms = useElapsed(true, 3600);
  return (
    <div className="wf-panel">
      <div className="wf-label">3 agents working in parallel</div>
      <ul className="agent-rows">
        {agents.map((a) => {
          const p = clamp01((ms - a.start) / a.dur);
          const state = p >= 1 ? "done" : p > 0 ? "running" : "queued";
          return (
            <li key={a.name} className="agent-row">
              <div className="agent-row-top">
                <b>{a.name}</b>
                <Badge tone={state === "done" ? "ok" : state === "running" ? "info" : "neutral"}>
                  {state === "done" ? "Done" : state === "running" ? "Running" : "Queued"}
                </Badge>
              </div>
              <span className="agent-task">{a.task}</span>
              <Meter value={Math.round(p * 100)} tone={state === "done" ? "ok" : "accent"} />
            </li>
          );
        })}
      </ul>
      <div className="logbox" aria-label="Agent log">
        {logs.map((l) =>
          ms >= l.at ? (
            <motion.div
              key={l.text}
              className="log-line"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, ease: easeOut }}
            >
              <span className="log-ok">›</span> {l.text} <em>{l.out}</em>
            </motion.div>
          ) : null,
        )}
      </div>
    </div>
  );
}

const checks = [
  { at: 400, text: "Enrolment active" },
  { at: 900, text: "No pending dues" },
  { at: 1400, text: "Template bonafide_v3 · approved by policy" },
];

function ApprovalsPanel() {
  const ms = useElapsed(true, 4200);
  const approved = ms >= 3000;
  return (
    <div className="wf-panel">
      <div className="wf-label">Needs a human decision</div>
      <div className={`approval${approved ? " is-approved" : ""}`}>
        <div className="approval-top">
          <div>
            <b>Bonafide certificate</b>
            <span>Requested by Aditya Goyal · B.Tech CSE</span>
          </div>
          <Badge tone={approved ? "ok" : "warn"}>{approved ? "Approved" : "Awaiting Registrar"}</Badge>
        </div>
        <ul className="checks">
          {checks.map((c) =>
            ms >= c.at ? (
              <motion.li
                key={c.text}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: easeOut }}
              >
                <Icon name="check" size={13} /> {c.text}
              </motion.li>
            ) : null,
          )}
        </ul>
        <div className="approval-who">
          <Avatar name="Kabir Malhotra" size={26} />
          <span>
            Kabir Malhotra · Registrar
            <em>{approved ? "Signed just now" : "SLA 2h · responding"}</em>
          </span>
          <div className="approval-actions">
            <span className="btn btn-sm btn-ghost is-static">Reject</span>
            <span className={`btn btn-sm btn-primary is-static${approved ? " is-pressed" : ""}`}>
              {approved ? "Approved ✓" : "Approve"}
            </span>
          </div>
        </div>
      </div>
      {ms >= 3400 ? (
        <motion.div
          className="audit-line"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: easeOut }}
        >
          <Icon name="shield" size={13} /> audit #a91f3c · signed · immutable
        </motion.div>
      ) : null}
    </div>
  );
}

function DonePanel() {
  const ms = useElapsed(true, 2400);
  const items = [
    { at: 200, text: "Certificate issued", meta: "00:41" },
    { at: 600, text: "Library loan extended to 3 Dec", meta: "00:19" },
    { at: 1000, text: "Aditya notified on web and email", meta: "00:41" },
  ];
  return (
    <div className="wf-panel">
      <div className="done-top">
        <span className="done-mark">
          <Icon name="check" size={22} />
        </span>
        <div>
          <b>Completed in 41 seconds</b>
          <span>Would have taken 2 offices and about 2 days.</span>
        </div>
      </div>
      <ul className="done-list">
        {items.map((it) =>
          ms >= it.at ? (
            <motion.li
              key={it.text}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: easeOut }}
            >
              <Icon name="check" size={13} />
              <span>{it.text}</span>
              <time className="num">{it.meta}</time>
            </motion.li>
          ) : null,
        )}
      </ul>
      {ms >= 1500 ? (
        <motion.div
          className="doc-card"
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: easeOut }}
        >
          <span className="doc-icon">
            <Icon name="file" size={18} />
          </span>
          <div>
            <b>Bonafide_Certificate.pdf</b>
            <span>Digitally signed · 84 KB</span>
          </div>
          <span className="btn btn-sm btn-primary is-static">Download</span>
        </motion.div>
      ) : null}
    </div>
  );
}

/* ───────── section ───────── */

const steps: {
  title: string;
  body: string;
  icon: IconName;
  url: string;
  panel: () => ReactNode;
}[] = [
  { title: "Ask", body: "Say what you need in plain language. Student Portal turns it into structured intent.", icon: "sparkles", url: "portal / assistant", panel: () => <AskPanel /> },
  { title: "Agents", body: "Specialised agents run the work across records, library and finance — in parallel.", icon: "pulse", url: "portal / runs / 8F2A", panel: () => <AgentsPanel /> },
  { title: "Approvals", body: "People only decide what policy says people should. Every decision is signed and audited.", icon: "shield", url: "portal / approvals", panel: () => <ApprovalsPanel /> },
  { title: "Done", body: "The outcome lands where you work, with a full trail of what happened.", icon: "check", url: "portal / requests / done", panel: () => <DonePanel /> },
];

export function WorkflowDemo() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const running = auto && !reduce;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => setActive((a) => (a + 1) % steps.length),
      STEP_MS,
    );
    return () => window.clearTimeout(id);
  }, [active, running]);

  const step = steps[active];

  return (
    <section id="flow" className="section">
      <div className="container">
        <SectionHead
          n="03"
          label="How work flows"
          title={
            <>
              Ask once. Agents do the rest.
              <br />
              <span className="muted">People approve what matters.</span>
            </>
          }
          lead="Every request follows the same transparent path — so students always know where things stand and staff only see work that needs them."
        />
        <div className="wf">
          <Stagger className="wf-steps" gap={0.07}>
            {steps.map((s, i) => (
              <StaggerItem key={s.title}>
                <button
                  type="button"
                  className={`wf-step${i === active ? " is-active" : ""}${i < active ? " is-past" : ""}`}
                  onClick={() => {
                    setActive(i);
                    setAuto(false);
                  }}
                  aria-current={i === active ? "step" : undefined}
                >
                  <span className="wf-step-n num">{i + 1}</span>
                  <span className="wf-step-main">
                    <b>{s.title}</b>
                    <span>{s.body}</span>
                  </span>
                  {i === active ? (
                    <span className="wf-bar" aria-hidden>
                      <span
                        key={`${active}-${running}`}
                        className={`wf-bar-fill${running ? " is-running" : ""}`}
                        style={{ animationDuration: `${STEP_MS}ms` }}
                      />
                    </span>
                  ) : null}
                </button>
              </StaggerItem>
            ))}
            <StaggerItem>
              <button type="button" className="wf-auto" onClick={() => setAuto((a) => !a)} disabled={!!reduce}>
                <span className={`switch${running ? " is-on" : ""}`} aria-hidden />
                Auto-play {running ? "on" : "off"}
              </button>
            </StaggerItem>
          </Stagger>

          <Reveal delay={0.1} className="wf-stage">
            <Frame
              url={step.url}
              status={
                <span className="step-tag">
                  Step {active + 1} / {steps.length}
                </span>
              }
            >
              <AnimatePresence mode="wait" initial={false}>
                <FadeSwap key={active} id={String(active)}>
                  {step.panel()}
                </FadeSwap>
              </AnimatePresence>
            </Frame>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
