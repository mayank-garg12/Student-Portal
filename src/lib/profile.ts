export type AuthProvider = "microsoft" | "google" | "email";

export type UserProfile = {
  name: string;
  rollNumber: string;
  course: string;
  batch: string;
  phone: string;
  email: string;
  password: string;
  provider: AuthProvider;
  updatedAt: string;
};

const KEY = "student-portal.user.profile";
const SESSION = "student-portal.user.session";

export const emptyProfile = (): Omit<UserProfile, "provider" | "updatedAt"> => ({
  name: "",
  rollNumber: "",
  course: "",
  batch: "",
  phone: "",
  email: "",
  password: "",
});

export function loadProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    return {
      ...emptyProfile(),
      ...parsed,
      course: parsed.course ?? "",
      password: parsed.password ?? "",
    };
  } catch {
    return null;
  }
}

export function saveProfile(
  data: Omit<UserProfile, "updatedAt"> & { updatedAt?: string },
): UserProfile {
  const profile: UserProfile = {
    ...data,
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };
  localStorage.setItem(KEY, JSON.stringify(profile));
  localStorage.setItem(SESSION, "1");
  return profile;
}

export function clearSession() {
  localStorage.removeItem(SESSION);
}

/** Removes the saved account and session (factory reset for this browser). */
export function clearAccount() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(SESSION);
}

export function isLoggedIn() {
  return localStorage.getItem(SESSION) === "1" && !!loadProfile();
}

export function startSession() {
  if (loadProfile()) localStorage.setItem(SESSION, "1");
}

/** Demo email/password check against the saved browser profile. */
export function loginWithPassword(
  email: string,
  password: string,
): { ok: true; profile: UserProfile } | { ok: false; error: string } {
  const profile = loadProfile();
  if (!profile) {
    return { ok: false, error: "No account found. Create an account first." };
  }
  if (profile.email.toLowerCase() !== email.trim().toLowerCase()) {
    return { ok: false, error: "Email or password is incorrect." };
  }
  if (!profile.password || profile.password !== password) {
    return { ok: false, error: "Email or password is incorrect." };
  }
  startSession();
  return { ok: true, profile };
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

export function profileSubtitle(p: UserProfile) {
  const parts = [p.course, p.batch, p.rollNumber].filter(Boolean);
  return parts.join(" · ") || p.email;
}

export function providerLabel(provider: AuthProvider) {
  if (provider === "google") return "Google";
  if (provider === "microsoft") return "Microsoft";
  return "Email";
}

/** 4-year batch ranges like 20-24 … through the current year window. */
export function batchOptions() {
  const endYear = new Date().getFullYear() % 100;
  const options: string[] = [];
  for (let start = 20; start <= endYear; start += 1) {
    const end = start + 4;
    options.push(
      `${String(start).padStart(2, "0")}-${String(end).padStart(2, "0")}`,
    );
  }
  return options;
}

/** B.Tech programmes with specializations. */
export const COURSE_OPTIONS = [
  "B.Tech Computer Science & Engineering",
  "B.Tech CSE — Artificial Intelligence & Machine Learning",
  "B.Tech CSE — Data Science",
  "B.Tech CSE — Cyber Security",
  "B.Tech Information Technology",
  "B.Tech Electronics & Communication Engineering",
  "B.Tech ECE — VLSI Design",
  "B.Tech Electrical Engineering",
  "B.Tech Electrical & Electronics Engineering",
  "B.Tech Mechanical Engineering",
  "B.Tech Mechanical — Automobile Engineering",
  "B.Tech Civil Engineering",
  "B.Tech Civil — Structural Engineering",
  "B.Tech Biotechnology",
  "B.Tech Chemical Engineering",
  "B.Tech Aerospace Engineering",
  "B.Tech Robotics & Automation",
] as const;
