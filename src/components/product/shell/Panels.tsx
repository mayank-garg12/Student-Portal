import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Stagger, StaggerItem, easeOut } from "../../../motion/primitives";
import {
  attendanceSessions,
  courses,
  docs,
  timetableSlots,
  type AttendStatus,
} from "../data";
import { Badge, Icon, Meter } from "../ui";

export function CoursePanel({
  large = false,
  onOpen,
}: {
  large?: boolean;
  onOpen?: () => void;
}) {
  const list = large ? courses : courses.slice(0, 4);
  return (
    <Stagger className="courses" gap={0.06}>
      {list.map((c) => (
        <StaggerItem key={c.code}>
          <button
            type="button"
            className="course hover-lift course-btn"
            onClick={onOpen}
          >
            <div className="course-top">
              <div>
                <span className="course-code num">{c.code}</span>
                <b>{c.name}</b>
                <span className="course-prof">{c.prof}</span>
              </div>
              <Badge tone={c.attendance < 85 ? "warn" : "ok"}>{c.attendance}% attended</Badge>
            </div>
            <div className="course-progress">
              <Meter value={c.progress} />
              <span className="num">{c.progress}%</span>
            </div>
            <div className="course-foot">
              <span>
                <Icon name="clock" size={12} /> {c.next}
              </span>
            </div>
            {large ? (
              <div className="chips">
                {c.units.map((u) => (
                  <span className="chip is-static" key={u}>
                    {u}
                  </span>
                ))}
              </div>
            ) : null}
          </button>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

const statusBadge: Record<
  AttendStatus,
  { tone: "ok" | "warn" | "info" | "err"; label: string }
> = {
  present: { tone: "ok", label: "Present" },
  absent: { tone: "err", label: "Absent" },
  late: { tone: "warn", label: "Late" },
  upcoming: { tone: "info", label: "Upcoming" },
};

const courseAccent = ["a0", "a1", "a2", "a3", "a4"] as const;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function statusToHeat(status: AttendStatus, marked: boolean): string {
  if (status === "present") return "p";
  if (status === "absent") return "a";
  if (status === "late") return "w";
  return marked ? "p" : "w";
}

function dayTone(statuses: AttendStatus[], marked: boolean): string {
  if (statuses.length === 0) return "-";
  if (statuses.includes("absent")) return "a";
  if (statuses.includes("late")) return "w";
  if (statuses.includes("upcoming")) return marked ? "w" : "w";
  return "p";
}

function toIso(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function mondayOf(d: Date) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7; // Mon=0
  x.setDate(x.getDate() - day);
  x.setHours(12, 0, 0, 0);
  return x;
}

/** 6-week Mon–Sun calendar ending this week. */
function buildCalendarWeeks(anchor = new Date("2026-11-24T12:00:00")) {
  const endMonday = mondayOf(anchor);
  const start = new Date(endMonday);
  start.setDate(start.getDate() - 7 * 5);
  const cells: { iso: string; day: number; inMonth: boolean; monthLabel: string }[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({
      iso: toIso(d),
      day: d.getDate(),
      inMonth: d.getMonth() === anchor.getMonth(),
      monthLabel: d.toLocaleDateString(undefined, { month: "short" }),
    });
  }
  return cells;
}

function formatAttendDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatShortDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

function blockTimetable(code: string) {
  const weekly = timetableSlots.filter((s) => s.code === code);
  const dated = [...attendanceSessions]
    .filter((s) => s.code === code)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
    .slice(-4);
  return { weekly, dated };
}

function courseHeat(code: string, marked: boolean) {
  const sessions = attendanceSessions
    .filter((s) => s.code === code)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  const cells: { id: string; tone: string; session: (typeof attendanceSessions)[number] | null }[] =
    sessions.map((s) => ({
      id: s.id,
      tone: statusToHeat(s.status, marked),
      session: s,
    }));
  while (cells.length < 14) {
    cells.push({ id: `pad-${code}-${cells.length}`, tone: "-", session: null });
  }
  return cells.slice(0, 14);
}

export function AttendanceView({ tick }: { tick: number }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [focusSession, setFocusSession] = useState<string | null>(null);
  const [calDay, setCalDay] = useState<string | null>(null);
  const marked = tick % 2 === 1;

  const calendarCells = useMemo(() => buildCalendarWeeks(), []);
  const sessionsByDate = useMemo(() => {
    const map = new Map<string, typeof attendanceSessions>();
    for (const s of attendanceSessions) {
      const list = map.get(s.date) ?? [];
      list.push(s);
      map.set(s.date, list);
    }
    return map;
  }, []);

  const daySessions = calDay ? sessionsByDate.get(calDay) ?? [] : [];

  const course = selected ? courses.find((c) => c.code === selected) ?? null : null;

  const detailSessions = useMemo(() => {
    if (!selected) return [];
    return attendanceSessions
      .filter((s) => s.code === selected)
      .sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start));
  }, [selected]);

  const detailSlots = useMemo(() => {
    if (!selected || !course) return [];
    return timetableSlots
      .filter((s) => s.code === selected)
      .map((s) => ({ ...s, subject: course.name, teacher: course.prof }));
  }, [selected, course]);

  const presentCount = attendanceSessions.filter(
    (s) => s.status === "present" || s.status === "late",
  ).length;
  const totalDone = attendanceSessions.filter((s) => s.status !== "upcoming").length;

  function openCourse(code: string) {
    setSelected(code);
    setFocusSession(null);
  }

  function back() {
    setSelected(null);
    setFocusSession(null);
  }

  /* ── Detail: after clicking a colorful subject block ── */
  if (course) {
    const heatCells = courseHeat(course.code, marked);
    return (
      <div className="attend-page">
        <div className="card pad">
          <div className="card-head">
            <div>
              <button type="button" className="link-btn attend-back" onClick={back}>
                ← All subjects
              </button>
              <h3 className="card-title">{course.name}</h3>
              <p className="card-sub">
                {course.code} · {course.prof} · 75% policy
              </p>
            </div>
            <Badge tone={course.attendance < 85 ? "warn" : "ok"}>
              {course.attendance}% attended
            </Badge>
          </div>

          <div className="heat heat-lg attend-heat-clickable" role="list">
            {heatCells.map((cell) => (
              <button
                key={cell.id}
                type="button"
                role="listitem"
                className={`heat-cell heat-${cell.tone}${focusSession === cell.id ? " is-focus" : ""}`}
                disabled={!cell.session}
                aria-label={
                  cell.session
                    ? `${formatAttendDate(cell.session.date)} ${cell.session.start} ${cell.session.status}`
                    : "No session"
                }
                onClick={() => cell.session && setFocusSession(cell.session.id)}
              />
            ))}
          </div>
          <div className="legend">
            <span>
              <i className="heat-cell heat-p" /> Present
            </span>
            <span>
              <i className="heat-cell heat-a" /> Absent
            </span>
            <span>
              <i className="heat-cell heat-w" /> Late / in progress
            </span>
            <span>Click a block for details</span>
          </div>
        </div>

        <div className="grid-attend">
          <div className="card pad">
            <div className="card-head">
              <div>
                <h3 className="card-title">Sessions</h3>
                <p className="card-sub">Date · time · room · status</p>
              </div>
            </div>
            <ul className="attend-log">
              {detailSessions.map((s) => {
                const badge = statusBadge[s.status];
                return (
                  <li
                    key={s.id}
                    className={`attend-row${focusSession === s.id ? " is-focus" : ""}`}
                  >
                    <button
                      type="button"
                      className="attend-row-hit"
                      onClick={() => setFocusSession(s.id)}
                    >
                      <div className="attend-when">
                        <b>{formatAttendDate(s.date)}</b>
                        <span className="num">
                          {s.start} – {s.end}
                        </span>
                      </div>
                      <div className="attend-main">
                        <b>{s.room}</b>
                        <span className="attend-meta">
                          <span>{s.teacher}</span>
                        </span>
                      </div>
                      <Badge tone={badge.tone}>{badge.label}</Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card pad">
            <div className="card-head">
              <div>
                <h3 className="card-title">Timetable</h3>
                <p className="card-sub">{course.prof}</p>
              </div>
            </div>
            <ul className="attend-tt">
              {detailSlots.map((s) => (
                <li key={`${s.day}-${s.start}`}>
                  <span className="attend-tt-day">{s.day}</span>
                  <div className="attend-tt-body">
                    <b>{s.room}</b>
                    <span>{s.teacher}</span>
                  </div>
                  <span className="num attend-tt-time">
                    {s.start}–{s.end}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  /* ── Overview: calendar + subject blocks ── */
  return (
    <div className="attend-page">
      <div className="card pad">
        <div className="card-head">
          <div>
            <h3 className="card-title">Last 6 weeks</h3>
            <p className="card-sub">Calendar view · click a day for sessions</p>
          </div>
          <Badge tone={marked ? "ok" : "warn"}>
            {marked ? "Checked in 11:02" : "Waiting for check-in"}
          </Badge>
        </div>

        <div className="attend-cal" role="grid" aria-label="Attendance calendar">
          <div className="attend-cal-head" role="row">
            {WEEKDAYS.map((d) => (
              <span key={d} role="columnheader">
                {d}
              </span>
            ))}
          </div>
          <div className="attend-cal-grid">
            {calendarCells.map((cell) => {
              const sessions = sessionsByDate.get(cell.iso) ?? [];
              const tone = dayTone(
                sessions.map((s) => s.status),
                marked,
              );
              const has = sessions.length > 0;
              const isToday = cell.iso === "2026-11-24";
              const isActive = calDay === cell.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  role="gridcell"
                  className={`attend-cal-day heat-${tone}${has ? " has-sessions" : ""}${isToday ? " is-today" : ""}${isActive ? " is-active" : ""}`}
                  disabled={!has}
                  aria-label={
                    has
                      ? `${formatAttendDate(cell.iso)}, ${sessions.length} session${sessions.length === 1 ? "" : "s"}`
                      : formatAttendDate(cell.iso)
                  }
                  onClick={() => setCalDay(cell.iso)}
                >
                  <span className="attend-cal-num num">{cell.day}</span>
                  {cell.day === 1 || calendarCells[0]?.iso === cell.iso ? (
                    <span className="attend-cal-mo">{cell.monthLabel}</span>
                  ) : null}
                  {has ? <span className="attend-cal-dots" aria-hidden>{sessions.length}</span> : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="legend">
          <span>
            <i className="heat-cell heat-p" /> Present
          </span>
          <span>
            <i className="heat-cell heat-a" /> Absent
          </span>
          <span>
            <i className="heat-cell heat-w" /> Late / upcoming
          </span>
          <span>
            <i className="heat-cell heat--" /> No class
          </span>
        </div>

        <div className="attend-summary-stat">
          <b className="num">
            {marked ? presentCount + 1 : presentCount} / {totalDone}
          </b>
          <span>sessions present</span>
        </div>

        {calDay ? (
          <div className="attend-day-panel">
            <div className="card-head">
              <div>
                <h3 className="card-title">{formatAttendDate(calDay)}</h3>
                <p className="card-sub">
                  {daySessions.length} session{daySessions.length === 1 ? "" : "s"} · click to open subject
                </p>
              </div>
              <button type="button" className="link-btn" onClick={() => setCalDay(null)}>
                Close
              </button>
            </div>
            <ul className="attend-day-list">
              {daySessions.map((s) => {
                const badge = statusBadge[s.status];
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="attend-day-item"
                      onClick={() => openCourse(s.code)}
                    >
                      <span className="attend-day-time num">
                        {s.start}–{s.end}
                      </span>
                      <span className="attend-day-body">
                        <b>{s.subject}</b>
                        <span>
                          {s.teacher} · {s.room}
                        </span>
                      </span>
                      <Badge tone={badge.tone}>{badge.label}</Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="card pad">
        <div className="card-head">
          <div>
            <h3 className="card-title">By subject</h3>
            <p className="card-sub">Timetable and dated sessions · tap for full log</p>
          </div>
          <span className="card-sub">75% policy</span>
        </div>
        <div className="attend-blocks">
          {courses.map((c, i) => {
            const strip = courseHeat(c.code, marked).slice(0, 7);
            const { weekly, dated } = blockTimetable(c.code);
            return (
              <button
                key={c.code}
                type="button"
                className={`attend-block attend-block-${courseAccent[i % courseAccent.length]}`}
                onClick={() => openCourse(c.code)}
              >
                <div className="attend-block-top">
                  <span className="course-code num">{c.code}</span>
                  <Badge tone={c.attendance < 85 ? "warn" : "ok"}>{c.attendance}%</Badge>
                </div>
                <b>{c.name}</b>
                <span className="attend-block-teacher">{c.prof}</span>
                <div className="attend-block-heat" aria-hidden>
                  {strip.map((cell) => (
                    <span key={cell.id} className={`heat-cell heat-${cell.tone}`} />
                  ))}
                </div>

                <div className="attend-block-tt">
                  <span className="attend-block-tt-label">Weekly timetable</span>
                  <ul className="attend-tt-weekly">
                    {weekly.map((s) => (
                      <li key={`${s.day}-${s.start}`}>
                        <span className="attend-col-day">{s.day}</span>
                        <span className="attend-col-time num">
                          {s.start} – {s.end}
                        </span>
                        <span className="attend-col-room">{s.room}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="attend-block-tt">
                  <span className="attend-block-tt-label">Dated sessions</span>
                  <ul className="attend-tt-dated">
                    {dated.map((s) => (
                      <li key={s.id}>
                        <span className="attend-col-date">{formatShortDate(s.date)}</span>
                        <span className="attend-col-weekday">{s.day}</span>
                        <span className="attend-col-time num">
                          {s.start} – {s.end}
                        </span>
                        <span className={`attend-dot attend-dot-${s.status}`} title={s.status} />
                      </li>
                    ))}
                  </ul>
                </div>

                <span className="attend-block-cta">View full details →</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

type Doc = { id: number; name: string; meta: string; ready: boolean };

export function DocumentsView() {
  const reduce = useReducedMotion();
  const [items, setItems] = useState<Doc[]>(() =>
    docs.map((d, i) => ({ id: i, ...d })),
  );
  const nextId = useRef(docs.length);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  function request() {
    const id = nextId.current++;
    setItems((it) => [
      { id, name: "Character certificate", meta: "Requested just now", ready: false },
      ...it,
    ]);
    timers.current.push(
      window.setTimeout(
        () =>
          setItems((it) =>
            it.map((d) => (d.id === id ? { ...d, ready: true, meta: "Issued just now · PDF" } : d)),
          ),
        reduce ? 300 : 2400,
      ),
    );
  }

  return (
    <div className="card pad">
      <div className="card-head">
        <div>
          <h3 className="card-title">Your documents</h3>
          <p className="card-sub">Generated on demand and signed</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={request}>
          <Icon name="plus" size={14} /> Request document
        </button>
      </div>
      <ul className="doc-list">
        <AnimatePresence initial={false}>
          {items.map((d) => (
            <motion.li
              key={d.id}
              layout
              className="doc-row"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: easeOut }}
            >
              <span className="doc-icon">
                <Icon name="file" size={16} />
              </span>
              <div className="doc-main">
                <b>{d.name}</b>
                <span>{d.meta}</span>
              </div>
              {d.ready ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const blob = new Blob(
                      [
                        `${d.name}\nStudent Portal\nIssued: ${new Date().toLocaleString()}\n\nThis is a demo PDF placeholder.`,
                      ],
                      { type: "text/plain" },
                    );
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${d.name.replace(/\s+/g, "-").toLowerCase()}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Download
                </button>
              ) : (
                <span className="gen">
                  <span className="mini-spin" /> Generating
                </span>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
