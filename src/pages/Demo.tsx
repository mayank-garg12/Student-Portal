import { AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ActivityFeed } from "../components/product/ActivityFeed";
import { ChartCard, KpiCard, ScheduleCard } from "../components/product/DashboardParts";
import { Logo } from "../components/product/Logo";
import { ThemeToggle } from "../components/product/Nav";
import { AttendanceView, CoursePanel, DocumentsView } from "../components/product/shell/Panels";
import { AssistantThread } from "../components/product/shell/Thread";
import { Avatar, Badge, Dot, Icon, type IconName } from "../components/product/ui";
import { roleData } from "../components/product/data";
import {
  COURSE_OPTIONS,
  batchOptions,
  clearAccount,
  clearSession,
  isLoggedIn,
  loadProfile,
  providerLabel,
  saveProfile,
  type UserProfile,
} from "../lib/profile";
import { useTicker } from "../motion/hooks";
import { FadeSwap, Reveal } from "../motion/primitives";

type View =
  | "overview"
  | "courses"
  | "attendance"
  | "assistant"
  | "inbox"
  | "documents"
  | "profile"
  | "search"
  | "notifications";

const nav: { id: View; label: string; icon: IconName; group: "Workspace" | "Services" }[] = [
  { id: "overview", label: "Overview", icon: "grid", group: "Workspace" },
  { id: "courses", label: "Courses", icon: "book", group: "Workspace" },
  { id: "attendance", label: "Attendance", icon: "calcheck", group: "Workspace" },
  { id: "assistant", label: "AI Assistant", icon: "sparkles", group: "Services" },
  { id: "inbox", label: "Inbox & activity", icon: "inbox", group: "Services" },
  { id: "documents", label: "Documents", icon: "file", group: "Services" },
  { id: "profile", label: "Profile", icon: "users", group: "Services" },
];

const titles: Record<View, string> = {
  overview: "Overview",
  courses: "Courses",
  attendance: "Attendance",
  assistant: "AI Assistant",
  inbox: "Inbox & activity",
  documents: "Documents",
  profile: "Profile",
  search: "Search",
  notifications: "Notifications",
};

const filters = [
  { id: "all", label: "All" },
  { id: "action", label: "Needs action" },
  { id: "academics", label: "Academics" },
  { id: "campus", label: "Campus" },
  { id: "admin", label: "Admin" },
] as const;

type Filter = (typeof filters)[number]["id"];

export function Demo() {
  const navigate = useNavigate();
  const [view, setView] = useState<View>("overview");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(() => loadProfile());
  const tick = useTicker(3000);
  const d = roleData.student;

  useEffect(() => {
    if (!isLoggedIn()) {
      navigate("/sign-in", { replace: true });
      return;
    }
    setProfile(loadProfile());
  }, [navigate]);

  useEffect(() => {
    const prev = document.title;
    document.title = "Student Portal · Workspace";
    return () => {
      document.title = prev;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setView("search");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(
    () => d.events.filter((e) => filter === "all" || e.tag === filter),
    [d.events, filter],
  );

  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const courseHits = roleData.student.schedule
      .filter((s) => s.title.toLowerCase().includes(q) || s.room.toLowerCase().includes(q))
      .map((s) => ({ kind: "Schedule" as const, title: s.title, meta: `${s.time} · ${s.room}` }));
    const eventHits = d.events
      .filter((e) => e.text.toLowerCase().includes(q) || e.who.toLowerCase().includes(q))
      .map((e) => ({ kind: "Activity" as const, title: e.text, meta: e.who }));
    return [...courseHits, ...eventHits].slice(0, 12);
  }, [query, d.events]);

  if (!profile) return null;

  const synced = tick === 0 ? 0 : (tick % 3) + 1;

  function logout() {
    clearSession();
    navigate("/sign-in");
  }

  function go(next: View) {
    setView(next);
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link to="/" className="sidebar-brand" aria-label="Student Portal home">
          <Logo />
        </Link>
        <nav className="sidebar-nav" aria-label="Workspace">
          {(["Workspace", "Services"] as const).map((g) => (
            <div className="sidebar-group" key={g}>
              <span className="sidebar-label">{g}</span>
              {nav
                .filter((n) => n.group === g)
                .map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={`side-item${view === n.id ? " is-active" : ""}`}
                    onClick={() => go(n.id)}
                    aria-current={view === n.id ? "page" : undefined}
                  >
                    <Icon name={n.icon} size={16} />
                    <span>{n.label}</span>
                    {n.id === "inbox" ? <span className="side-count num">3</span> : null}
                  </button>
                ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button
            type="button"
            className={`side-item${view === "profile" ? " is-active" : ""}`}
            onClick={() => go("profile")}
          >
            <Icon name="users" size={16} />
            <span>Profile</span>
          </button>
          <button type="button" className="side-item" onClick={logout}>
            <Icon name="logout" size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-title">
            <h1>{titles[view]}</h1>
            <Badge tone="info">Workspace</Badge>
          </div>
          <button
            type="button"
            className="topbar-search is-button"
            onClick={() => go("search")}
            aria-label="Open search"
          >
            <Icon name="search" size={14} />
            <span>Search courses, people, documents…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <div className="topbar-actions">
            <span className="live-pill">
              <Dot tone="ok" pulse /> Synced {synced === 0 ? "now" : `${synced}s ago`}
            </span>
            <button
              type="button"
              className="icon-btn has-dot"
              aria-label="Notifications"
              onClick={() => go("notifications")}
            >
              <Icon name="bell" size={16} />
            </button>
            <ThemeToggle />
          </div>
        </header>

        <nav className="mobile-tabs" aria-label="Workspace sections">
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`chip${view === n.id ? " is-active" : ""}`}
              onClick={() => go(n.id)}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <main className="shell-content">
          <AnimatePresence mode="wait" initial={false}>
            <FadeSwap key={view} id={view} className="view">
              {view === "overview" ? (
                <>
                  <Reveal className="dash-head">
                    <div className="dash-who">
                      <div>
                        <h2>Welcome back</h2>
                        <p>Thursday · Week 12 of 16 · Campus workspace</p>
                      </div>
                      <div className="dash-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => go("assistant")}
                        >
                          Ask AI
                        </button>
                      </div>
                    </div>
                  </Reveal>
                  <div className="grid-4">
                    {d.kpis.map((k) => (
                      <button
                        key={k.label}
                        type="button"
                        className="kpi-hit"
                        onClick={() =>
                          go(
                            k.label === "Attendance"
                              ? "attendance"
                              : k.label.toLowerCase().includes("due")
                                ? "inbox"
                                : "courses",
                          )
                        }
                      >
                        <KpiCard kpi={k} tick={tick} />
                      </button>
                    ))}
                  </div>
                  <div className="grid-chart">
                    <ChartCard d={d} tick={tick} />
                    <ScheduleCard d={d} tick={tick} onOpen={() => go("courses")} />
                  </div>
                  <div className="grid-3">
                    <div className="card pad hover-lift">
                      <div className="card-head">
                        <h3 className="card-title">Courses</h3>
                        <button type="button" className="link-btn" onClick={() => go("courses")}>
                          View all
                        </button>
                      </div>
                      <CoursePanel onOpen={() => go("courses")} />
                    </div>
                    <div className="card pad hover-lift">
                      <div className="card-head">
                        <div>
                          <h3 className="card-title">Inbox & activity</h3>
                          <p className="card-sub">Agents and people, live</p>
                        </div>
                        <button type="button" className="link-btn" onClick={() => go("inbox")}>
                          Open
                        </button>
                      </div>
                      <ActivityFeed
                        events={d.events}
                        tick={tick}
                        count={5}
                        onSelect={() => go("inbox")}
                      />
                    </div>
                    <div className="card pad hover-lift">
                      <div className="card-head">
                        <div className="agent-title">
                          <span className="agent-badge">
                            <Icon name="sparkles" size={14} />
                          </span>
                          <h3 className="card-title">Portal AI</h3>
                        </div>
                        <button type="button" className="link-btn" onClick={() => go("assistant")}>
                          Expand
                        </button>
                      </div>
                      <AssistantThread />
                    </div>
                  </div>
                </>
              ) : null}

              {view === "courses" ? (
                <div className="card pad">
                  <div className="card-head">
                    <div>
                      <h3 className="card-title">This semester</h3>
                      <p className="card-sub">5 courses · 22 credits</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => go("attendance")}
                    >
                      Attendance
                    </button>
                  </div>
                  <CoursePanel large />
                </div>
              ) : null}

              {view === "attendance" ? <AttendanceView tick={tick} /> : null}

              {view === "assistant" ? (
                <div className="card pad assistant-view">
                  <div className="card-head">
                    <div className="agent-title">
                      <span className="agent-badge">
                        <Icon name="sparkles" size={14} />
                      </span>
                      <div>
                        <h3 className="card-title">Portal AI</h3>
                        <p className="card-sub">Ask about timetable, records and course material</p>
                      </div>
                    </div>
                    <Badge tone="ok">Online</Badge>
                  </div>
                  <AssistantThread large />
                </div>
              ) : null}

              {view === "inbox" || view === "notifications" ? (
                <div className="card pad">
                  <div className="card-head">
                    <div>
                      <h3 className="card-title">
                        {view === "notifications" ? "Notifications" : "Inbox & activity"}
                      </h3>
                      <p className="card-sub">Everything that happened on your behalf</p>
                    </div>
                    <span className="live-pill">
                      <Dot tone="ok" pulse /> Live
                    </span>
                  </div>
                  <div className="chips filter-row">
                    {filters.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`chip${filter === f.id ? " is-active" : ""}`}
                        onClick={() => setFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <ActivityFeed
                    events={filtered}
                    tick={tick}
                    count={Math.min(7, filtered.length)}
                    filterKey={filter}
                  />
                </div>
              ) : null}

              {view === "documents" ? <DocumentsView /> : null}

              {view === "search" ? (
                <div className="card pad">
                  <div className="card-head">
                    <div>
                      <h3 className="card-title">Search</h3>
                      <p className="card-sub">Find courses, rooms and activity</p>
                    </div>
                  </div>
                  <label className="field">
                    <span>Query</span>
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Try Database, Library, fee…"
                      autoFocus
                    />
                  </label>
                  <ul className="search-hits">
                    {query.trim() && searchHits.length === 0 ? (
                      <li className="muted">No matches.</li>
                    ) : null}
                    {searchHits.map((h) => (
                      <li key={`${h.kind}-${h.title}`}>
                        <button
                          type="button"
                          className="search-hit"
                          onClick={() => go(h.kind === "Schedule" ? "courses" : "inbox")}
                        >
                          <Badge tone="info">{h.kind}</Badge>
                          <div>
                            <b>{h.title}</b>
                            <span>{h.meta}</span>
                          </div>
                          <Icon name="chev" size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="dash-actions" style={{ marginTop: 16 }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => go("courses")}>
                      Browse courses
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => go("documents")}>
                      Documents
                    </button>
                  </div>
                </div>
              ) : null}

              {view === "profile" ? (
                <ProfileEditor
                  profile={profile}
                  onSaved={(p) => setProfile(p)}
                  onDeleted={() => {
                    clearAccount();
                    navigate("/sign-in", { replace: true });
                  }}
                />
              ) : null}
            </FadeSwap>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function ProfileEditor({
  profile,
  onSaved,
  onDeleted,
}: {
  profile: UserProfile;
  onSaved: (p: UserProfile) => void;
  onDeleted: () => void;
}) {
  const [form, setForm] = useState({
    name: profile.name,
    rollNumber: profile.rollNumber,
    course: profile.course,
    batch: profile.batch,
    phone: profile.phone,
    email: profile.email,
    password: "",
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const batches = batchOptions();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const rollNumber = form.rollNumber.trim();
    const course = form.course.trim();
    const batch = form.batch.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    if (!name || !rollNumber || !course || !batch || !phone || !email) {
      setError("Please fill in every field.");
      setSaved(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      setSaved(false);
      return;
    }
    if (form.password && form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      setSaved(false);
      return;
    }
    const next = saveProfile({
      ...profile,
      name,
      rollNumber,
      course,
      batch,
      phone,
      email,
      password: form.password ? form.password : profile.password,
    });
    setError("");
    setSaved(true);
    setForm((f) => ({ ...f, password: "" }));
    onSaved(next);
  }

  return (
    <div className="card pad profile-card">
      <div className="card-head">
        <div>
          <h3 className="card-title">Your profile</h3>
          <p className="card-sub">
            Signed in with {providerLabel(profile.provider)} · visible only here
          </p>
        </div>
        <Avatar name={form.name || "Student"} size={44} />
      </div>
      <form className="signin-form profile-form" onSubmit={onSubmit} noValidate>
        <label className="field">
          <span>Full name</span>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </label>
        <label className="field">
          <span>Roll number</span>
          <input
            value={form.rollNumber}
            onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
            required
          />
        </label>
        <label className="field">
          <span>Course</span>
          <select
            value={form.course}
            onChange={(e) => setForm({ ...form, course: e.target.value })}
            required
          >
            <option value="" disabled>
              Select B.Tech course
            </option>
            {COURSE_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            {form.course &&
            !(COURSE_OPTIONS as readonly string[]).includes(form.course) ? (
              <option value={form.course}>{form.course}</option>
            ) : null}
          </select>
        </label>
        <label className="field">
          <span>Batch</span>
          <select
            value={form.batch}
            onChange={(e) => setForm({ ...form, batch: e.target.value })}
            required
          >
            <option value="" disabled>
              Select batch
            </option>
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
            {form.batch && !batches.includes(form.batch) ? (
              <option value={form.batch}>{form.batch}</option>
            ) : null}
          </select>
        </label>
        <label className="field">
          <span>Phone number</span>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            inputMode="tel"
            required
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </label>
        <label className="field">
          <span>New password</span>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Leave blank to keep current"
            autoComplete="new-password"
          />
        </label>
        {error ? <p className="signin-error">{error}</p> : null}
        {saved ? <p className="profile-saved">Profile updated.</p> : null}
        <button type="submit" className="btn btn-primary">
          Save changes
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            if (window.confirm("Delete this account from this browser?")) onDeleted();
          }}
        >
          Delete account
        </button>
      </form>
    </div>
  );
}
