// Sample campus data for Student Portal dashboards and demos.

export type Tone = "ok" | "warn" | "err" | "info" | "neutral";
export type Role = "student" | "faculty" | "admin";

export type Kpi = {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  note: string;
  tone?: Tone;
  ring?: boolean;
  spark?: number[];
};

export type ScheduleItem = {
  time: string;
  title: string;
  room: string;
  state: "done" | "live" | "next" | "later";
};

export type FeedEvent = {
  who: string;
  text: string;
  tone: Tone;
  tag: "academics" | "campus" | "admin" | "action";
};

export type RoleData = {
  label: string;
  name: string;
  sub: string;
  greeting: string;
  kpis: Kpi[];
  chartTitle: string;
  chartUnit: string;
  chartLabels: string[];
  series: number[];
  todayIdx: number;
  schedule: ScheduleItem[];
  events: FeedEvent[];
  agentTitle: string;
  insight: string;
  runs: string[];
};

const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const roleData: Record<Role, RoleData> = {
  student: {
    label: "Student",
    name: "Aditya Goyal",
    sub: "B.Tech CSE · Semester 5",
    greeting: "Good morning, Aditya",
    kpis: [
      {
        label: "Attendance",
        value: 92.4,
        decimals: 1,
        suffix: "%",
        note: "+1.2 vs last month",
        tone: "ok",
        ring: true,
      },
      {
        label: "CGPA",
        value: 8.42,
        decimals: 2,
        note: "Top 12% of cohort",
        tone: "ok",
        spark: [7.8, 7.9, 8.1, 8.0, 8.3, 8.4, 8.42],
      },
      {
        label: "Due this week",
        value: 3,
        note: "Next: DBMS lab · Thu 17:00",
        tone: "warn",
      },
      {
        label: "Credits",
        value: 112,
        suffix: " / 160",
        note: "On track for 2027",
        tone: "neutral",
        spark: [60, 72, 80, 92, 100, 106, 112],
      },
    ],
    chartTitle: "Study hours this week",
    chartUnit: "h",
    chartLabels: week,
    series: [3.2, 4.1, 2.8, 5.0, 3.6, 1.9, 0.8],
    todayIdx: 4,
    schedule: [
      { time: "09:00", title: "Operating Systems", room: "LH-204", state: "done" },
      { time: "11:00", title: "Database Systems", room: "Lab 3", state: "live" },
      { time: "14:00", title: "Mentor check-in", room: "Online", state: "next" },
      { time: "16:30", title: "Hackathon team sync", room: "Library 2F", state: "later" },
    ],
    events: [
      { who: "Attendance agent", text: "Marked present · Database Systems", tone: "ok", tag: "academics" },
      { who: "Records", text: "Internal assessment 2 published · OS 18/20", tone: "info", tag: "academics" },
      { who: "AI Tutor", text: "Generated 12 revision cards for Normalization", tone: "neutral", tag: "academics" },
      { who: "Library", text: "“Designing Data-Intensive Applications” due in 2 days", tone: "warn", tag: "action" },
      { who: "Finance", text: "Semester fee receipt issued · ₹84,500", tone: "ok", tag: "admin" },
      { who: "Campus Ops", text: "Lab 3 moved to Block C · 11:00 session", tone: "warn", tag: "campus" },
      { who: "Mentor", text: "Dr. Iyer approved your project topic", tone: "ok", tag: "academics" },
      { who: "Documents", text: "Bonafide certificate ready to download", tone: "ok", tag: "admin" },
    ],
    agentTitle: "Portal AI",
    insight:
      "One more missed class in Computer Networks would take you below 80%. I can plan your week around the remaining lectures.",
    runs: ["Syncing attendance", "Reading timetable", "Checking deadlines"],
  },
  faculty: {
    label: "Faculty",
    name: "Dr. Meera Iyer",
    sub: "Associate Professor · Computer Science",
    greeting: "Good morning, Dr. Iyer",
    kpis: [
      {
        label: "Avg. attendance",
        value: 88.1,
        decimals: 1,
        suffix: "%",
        note: "CS-301 · CS-305",
        tone: "ok",
        ring: true,
      },
      { label: "Classes today", value: 4, note: "Next: CS-301 · 11:00", tone: "neutral" },
      {
        label: "Pending grading",
        value: 27,
        note: "14 drafted by AI, awaiting you",
        tone: "warn",
        spark: [40, 36, 38, 33, 31, 29, 27],
      },
      { label: "At-risk students", value: 6, note: "3 new this week", tone: "err" },
    ],
    chartTitle: "Class attendance this week",
    chartUnit: "%",
    chartLabels: week,
    series: [91, 87, 89, 84, 90, 62, 0],
    todayIdx: 4,
    schedule: [
      { time: "09:00", title: "CS-305 · Networks", room: "LH-110", state: "done" },
      { time: "11:00", title: "CS-301 · Databases", room: "Lab 3", state: "live" },
      { time: "14:30", title: "Office hours", room: "Cabin 12", state: "next" },
      { time: "16:00", title: "Curriculum committee", room: "Board room", state: "later" },
    ],
    events: [
      { who: "Grading agent", text: "Drafted rubric feedback for 14 submissions", tone: "info", tag: "academics" },
      { who: "Attendance agent", text: "Sync closed for CS-301 · 62/68 present", tone: "ok", tag: "academics" },
      { who: "Approvals", text: "Leave request from Riya M. awaiting you", tone: "warn", tag: "action" },
      { who: "Early warning", text: "3 students below 75% in CS-305", tone: "err", tag: "action" },
      { who: "Timetable", text: "Room swap approved by Admin · Lab 3", tone: "ok", tag: "campus" },
      { who: "AI Tutor", text: "Answered 41 student questions on Unit 3", tone: "neutral", tag: "academics" },
    ],
    agentTitle: "Portal AI",
    insight:
      "Six students show declining attendance and late submissions. I drafted supportive outreach messages for your review.",
    runs: ["Scoring submissions", "Closing attendance", "Scanning risk signals"],
  },
  admin: {
    label: "Admin",
    name: "Kabir Malhotra",
    sub: "Academic Operations · Registrar",
    greeting: "Good morning, Kabir",
    kpis: [
      {
        label: "Auto-resolved today",
        value: 84,
        suffix: "%",
        note: "+9 pts vs last week",
        tone: "ok",
        ring: true,
      },
      {
        label: "Requests in queue",
        value: 38,
        note: "12 need a human decision",
        tone: "neutral",
        spark: [61, 55, 58, 49, 44, 41, 38],
      },
      { label: "SLA at risk", value: 4, note: "Hostel change · Fee waiver", tone: "warn" },
      { label: "Rooms in use", value: 61, suffix: "%", note: "Peak 11:00–13:00", tone: "neutral" },
    ],
    chartTitle: "Requests resolved per day",
    chartUnit: "",
    chartLabels: week,
    series: [62, 71, 58, 80, 66, 24, 9],
    todayIdx: 4,
    schedule: [
      { time: "09:30", title: "Exam hall allocation", room: "Registrar", state: "done" },
      { time: "11:00", title: "Fee reconciliation run", room: "Finance sync", state: "live" },
      { time: "13:00", title: "Hostel allotment review", room: "Warden office", state: "next" },
      { time: "15:30", title: "Policy audit export", room: "Compliance", state: "later" },
    ],
    events: [
      { who: "Documents", text: "12 bonafide certificates auto-issued", tone: "ok", tag: "admin" },
      { who: "Routing", text: "Hostel change forwarded to Warden", tone: "info", tag: "admin" },
      { who: "Exams", text: "Hall allocation finalised for 1,240 students", tone: "ok", tag: "academics" },
      { who: "Finance", text: "3 fee mismatches flagged for review", tone: "warn", tag: "action" },
      { who: "Compliance", text: "Grade moderation audit passed", tone: "ok", tag: "admin" },
      { who: "Campus Ops", text: "Shuttle route 4 delayed 6 min · notices sent", tone: "warn", tag: "campus" },
    ],
    agentTitle: "Portal AI",
    insight:
      "Fee mismatches share one cause: a late scholarship file. I can correct all three ledgers and notify the students, pending your approval.",
    runs: ["Routing requests", "Reconciling fees", "Checking policy"],
  },
};

export type Course = {
  code: string;
  name: string;
  prof: string;
  progress: number;
  attendance: number;
  next: string;
  units: string[];
};

export const courses: Course[] = [
  { code: "CS-301", name: "Database Systems", prof: "Dr. M. Iyer", progress: 68, attendance: 96, next: "Lab report · Thu", units: ["ER models", "SQL", "Normalization", "Transactions"] },
  { code: "CS-303", name: "Operating Systems", prof: "Prof. R. Nair", progress: 74, attendance: 95, next: "Quiz 3 · Mon", units: ["Processes", "Scheduling", "Memory", "File systems"] },
  { code: "CS-305", name: "Computer Networks", prof: "Dr. S. Bose", progress: 55, attendance: 81, next: "Assignment · Fri", units: ["Layers", "TCP/IP", "Routing", "Security"] },
  { code: "CS-307", name: "Software Engineering", prof: "Prof. A. Kapoor", progress: 61, attendance: 94, next: "Sprint review · Tue", units: ["Agile", "Testing", "CI/CD", "Design"] },
  { code: "MA-210", name: "Probability & Statistics", prof: "Dr. L. Verma", progress: 80, attendance: 97, next: "Mid-term · 12 Dec", units: ["Random variables", "Estimation", "Hypothesis tests"] },
];

export type AttendStatus = "present" | "absent" | "late" | "upcoming";

export type AttendSession = {
  id: string;
  code: string;
  subject: string;
  teacher: string;
  date: string; // ISO date YYYY-MM-DD
  day: string;
  start: string;
  end: string;
  room: string;
  status: AttendStatus;
};

/** Weekly timetable slots used to seed attendance sessions. */
export const timetableSlots: {
  code: string;
  day: string;
  start: string;
  end: string;
  room: string;
}[] = [
  { code: "CS-303", day: "Mon", start: "09:00", end: "10:00", room: "LH-204" },
  { code: "CS-301", day: "Mon", start: "11:00", end: "13:00", room: "Lab 3" },
  { code: "MA-210", day: "Tue", start: "09:00", end: "10:00", room: "LH-110" },
  { code: "CS-307", day: "Tue", start: "14:00", end: "15:30", room: "LH-301" },
  { code: "CS-305", day: "Wed", start: "10:00", end: "11:00", room: "LH-118" },
  { code: "CS-303", day: "Wed", start: "14:00", end: "15:00", room: "LH-204" },
  { code: "CS-301", day: "Thu", start: "09:00", end: "10:00", room: "LH-204" },
  { code: "CS-305", day: "Thu", start: "11:00", end: "13:00", room: "Lab 2" },
  { code: "MA-210", day: "Fri", start: "09:00", end: "10:00", room: "LH-110" },
  { code: "CS-307", day: "Fri", start: "11:00", end: "12:00", room: "LH-301" },
];

/** Demo attendance log: dated sessions with subject, teacher, time and status. */
export const attendanceSessions: AttendSession[] = [
  { id: "a1", code: "CS-303", subject: "Operating Systems", teacher: "Prof. R. Nair", date: "2026-11-17", day: "Mon", start: "09:00", end: "10:00", room: "LH-204", status: "present" },
  { id: "a2", code: "CS-301", subject: "Database Systems", teacher: "Dr. M. Iyer", date: "2026-11-17", day: "Mon", start: "11:00", end: "13:00", room: "Lab 3", status: "present" },
  { id: "a3", code: "MA-210", subject: "Probability & Statistics", teacher: "Dr. L. Verma", date: "2026-11-18", day: "Tue", start: "09:00", end: "10:00", room: "LH-110", status: "present" },
  { id: "a4", code: "CS-307", subject: "Software Engineering", teacher: "Prof. A. Kapoor", date: "2026-11-18", day: "Tue", start: "14:00", end: "15:30", room: "LH-301", status: "late" },
  { id: "a5", code: "CS-305", subject: "Computer Networks", teacher: "Dr. S. Bose", date: "2026-11-19", day: "Wed", start: "10:00", end: "11:00", room: "LH-118", status: "absent" },
  { id: "a6", code: "CS-303", subject: "Operating Systems", teacher: "Prof. R. Nair", date: "2026-11-19", day: "Wed", start: "14:00", end: "15:00", room: "LH-204", status: "present" },
  { id: "a7", code: "CS-301", subject: "Database Systems", teacher: "Dr. M. Iyer", date: "2026-11-20", day: "Thu", start: "09:00", end: "10:00", room: "LH-204", status: "present" },
  { id: "a8", code: "CS-305", subject: "Computer Networks", teacher: "Dr. S. Bose", date: "2026-11-20", day: "Thu", start: "11:00", end: "13:00", room: "Lab 2", status: "present" },
  { id: "a9", code: "MA-210", subject: "Probability & Statistics", teacher: "Dr. L. Verma", date: "2026-11-21", day: "Fri", start: "09:00", end: "10:00", room: "LH-110", status: "present" },
  { id: "a10", code: "CS-307", subject: "Software Engineering", teacher: "Prof. A. Kapoor", date: "2026-11-21", day: "Fri", start: "11:00", end: "12:00", room: "LH-301", status: "present" },
  { id: "a11", code: "CS-303", subject: "Operating Systems", teacher: "Prof. R. Nair", date: "2026-11-24", day: "Mon", start: "09:00", end: "10:00", room: "LH-204", status: "present" },
  { id: "a12", code: "CS-301", subject: "Database Systems", teacher: "Dr. M. Iyer", date: "2026-11-24", day: "Mon", start: "11:00", end: "13:00", room: "Lab 3", status: "upcoming" },
  { id: "a13", code: "MA-210", subject: "Probability & Statistics", teacher: "Dr. L. Verma", date: "2026-11-25", day: "Tue", start: "09:00", end: "10:00", room: "LH-110", status: "upcoming" },
  { id: "a14", code: "CS-307", subject: "Software Engineering", teacher: "Prof. A. Kapoor", date: "2026-11-25", day: "Tue", start: "14:00", end: "15:30", room: "LH-301", status: "upcoming" },
  { id: "a15", code: "CS-305", subject: "Computer Networks", teacher: "Dr. S. Bose", date: "2026-11-26", day: "Wed", start: "10:00", end: "11:00", room: "LH-118", status: "upcoming" },
  { id: "a16", code: "CS-305", subject: "Computer Networks", teacher: "Dr. S. Bose", date: "2026-11-12", day: "Wed", start: "10:00", end: "11:00", room: "LH-118", status: "absent" },
  { id: "a17", code: "CS-305", subject: "Computer Networks", teacher: "Dr. S. Bose", date: "2026-11-13", day: "Thu", start: "11:00", end: "13:00", room: "Lab 2", status: "late" },
  { id: "a18", code: "CS-303", subject: "Operating Systems", teacher: "Prof. R. Nair", date: "2026-11-10", day: "Mon", start: "09:00", end: "10:00", room: "LH-204", status: "present" },
];

export const docs: { name: string; meta: string; ready: boolean }[] = [
  { name: "Bonafide certificate", meta: "Issued today · PDF", ready: true },
  { name: "Semester 4 marksheet", meta: "Issued 14 Jul · PDF", ready: true },
  { name: "Fee receipt · Sem 5", meta: "Issued 02 Aug · PDF", ready: true },
  { name: "Library no-dues", meta: "Awaiting library", ready: false },
];

export const suggestions = [
  "How's my attendance?",
  "Show my deadlines",
  "Request a bonafide certificate",
];

export const cannedReplies: { match: RegExp; tools: string[]; text: string }[] = [
  {
    match: /attend/i,
    tools: ["Reading attendance records", "Applying 75% policy"],
    text: "Overall 92.4%. Computer Networks is your lowest at 81% — you can miss 2 more lectures this month and stay above 75%.",
  },
  {
    match: /deadline|due|assign|submit/i,
    tools: ["Reading course calendar", "Ranking by effort"],
    text: "3 items due this week: DBMS lab report (Thu 17:00), Networks assignment (Fri), OS quiz prep (Mon). I'd start with the lab report.",
  },
  {
    match: /exam|timetable|schedule|class/i,
    tools: ["Reading timetable", "Checking room changes"],
    text: "Next up: Database Systems at 11:00 in Lab 3 (moved to Block C). Mentor check-in at 14:00 is online.",
  },
  {
    match: /certificate|bonafide|document|marksheet|receipt/i,
    tools: ["Verifying eligibility", "Routing to Registrar"],
    text: "Done — your bonafide certificate request is with the Registrar. Standard approvals take about a minute; I'll notify you.",
  },
  {
    match: /fee|payment|scholar/i,
    tools: ["Reading ledger", "Matching receipts"],
    text: "Semester 5 fees are paid in full. Your receipt (₹84,500) is in Documents.",
  },
];

export const fallbackReply = {
  tools: ["Searching your records"],
  text: "I can help with attendance, deadlines, timetable, documents and fees. Try asking about one of those.",
};

export const heroServices = [
  { name: "Microsoft SSO", base: 142, unit: "ms" },
  { name: "Attendance sync", base: 38, unit: "ms" },
  { name: "AI Tutor", base: 1.2, unit: "s" },
  { name: "Timetable", base: 61, unit: "ms" },
];
