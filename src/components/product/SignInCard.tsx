import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  COURSE_OPTIONS,
  batchOptions,
  emptyProfile,
  loadProfile,
  loginWithPassword,
  saveProfile,
  startSession,
  type AuthProvider,
} from "../../lib/profile";
import { easeOut } from "../../motion/primitives";
import { GoogleLogo, Icon, MsLogo } from "./ui";

/** Types a placeholder string into an input when the value is empty. */
function useTypingPlaceholder(text: string, enabled: boolean, speed = 72) {
  const [ph, setPh] = useState("");
  useEffect(() => {
    if (!enabled) {
      setPh(text);
      return;
    }
    setPh("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setPh(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, enabled, speed]);
  return ph;
}

const BATCHES = batchOptions();

type Mode = "signin" | "signup";
type Phase = "idle" | "redirect" | "verify" | "details";

const copy: Record<
  Mode,
  { title: string; sub: string; note: string; switchLabel: string; switchTo: Mode }
> = {
  signin: {
    title: "Welcome Back",
    sub: "Sign in with email and password, or continue with Google / Microsoft.",
    note: "Use the email and password from your account. Create one first if you are new.",
    switchLabel: "Need an account?",
    switchTo: "signup",
  },
  signup: {
    title: "Create account",
    sub: "Continue with Microsoft or Google, then complete your details and password.",
    note: "Details stay in this browser only for this demo.",
    switchLabel: "Already have an account?",
    switchTo: "signin",
  },
};

/**
 * Sign-in / create-account card. Email+password and OAuth providers are
 * demo-only (localStorage, no real OAuth).
 */
export function SignInCard({ elevated = true }: { elevated?: boolean }) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>("signin");
  const [provider, setProvider] = useState<AuthProvider | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyProfile);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  function resetBusy() {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setPhase("idle");
    setProvider(null);
  }

  function enter(next: Exclude<AuthProvider, "email">) {
    if (phase !== "idle") return;
    setError("");
    setProvider(next);
    setPhase("redirect");

    if (mode === "signup") {
      timers.current.push(
        window.setTimeout(() => setPhase("verify"), 550),
        window.setTimeout(() => {
          setPhase("details");
          setConfirmPassword("");
          setForm((f) => ({
            ...f,
            password: "",
            email: f.email || (next === "google" ? "student@gmail.com" : "student@univ.edu"),
          }));
        }, 1100),
      );
      return;
    }

    const existing = loadProfile();
    if (!existing) {
      timers.current.push(
        window.setTimeout(() => {
          setPhase("idle");
          setProvider(null);
          setError("No profile found. Create an account and enter your details first.");
          setMode("signup");
        }, 900),
      );
      return;
    }

    timers.current.push(
      window.setTimeout(() => setPhase("verify"), 550),
      window.setTimeout(() => {
        startSession();
        navigate("/demo");
      }, 1200),
    );
  }

  function switchMode(next: Mode) {
    if (phase === "redirect" || phase === "verify") return;
    resetBusy();
    setMode(next);
    setError("");
    setForm(emptyProfile());
    setConfirmPassword("");
    setLoginEmail("");
    setLoginPassword("");
  }

  function onEmailSignIn(e: FormEvent) {
    e.preventDefault();
    setError("");
    const email = loginEmail.trim();
    const password = loginPassword;
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }
    const result = loginWithPassword(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate("/demo");
  }

  function onSubmitDetails(e: FormEvent) {
    e.preventDefault();
    if (!provider) return;
    const name = form.name.trim();
    const rollNumber = form.rollNumber.trim();
    const course = form.course.trim();
    const batch = form.batch.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const password = form.password;
    if (!name || !rollNumber || !course || !batch || !phone || !email || !password) {
      setError("Please fill in every field to continue.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    saveProfile({
      name,
      rollNumber,
      course,
      batch,
      phone,
      email,
      password,
      provider,
    });
    navigate("/demo");
  }

  const busy = phase === "redirect" || phase === "verify";
  const c = copy[mode];
  const brand = provider === "google" ? "Google" : "Microsoft";

  const namePlaceholder = useTypingPlaceholder(
    "Your name",
    phase === "details" && !form.name,
  );

  if (phase === "details" && provider) {
    return (
      <div className={`signin-card${elevated ? " is-elevated" : ""}`}>
        <div className="signin-head">
          <div>
            <h2 className="signin-title">Your details</h2>
            <p className="signin-sub">
              Connected with {brand}. Complete your profile and set a password.
            </p>
          </div>
        </div>

        <form className="signin-form" onSubmit={onSubmitDetails} noValidate>
          <label className="field">
            <span>Full name</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={namePlaceholder}
              autoComplete="name"
              required
            />
          </label>
          <label className="field">
            <span>Roll number</span>
            <input
              value={form.rollNumber}
              onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
              placeholder="CSE21B042"
              autoComplete="off"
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
              {COURSE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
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
              {BATCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Phone number</span>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              inputMode="tel"
              autoComplete="tel"
              required
            />
          </label>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@univ.edu"
              autoComplete="email"
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              required
            />
          </label>
          <label className="field">
            <span>Confirm password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              autoComplete="new-password"
              required
            />
          </label>

          {error ? <p className="signin-error">{error}</p> : null}

          <button type="submit" className="btn btn-primary btn-block">
            Create account &amp; enter portal
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => {
              resetBusy();
              setError("");
              setConfirmPassword("");
            }}
          >
            Back
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={`signin-card${elevated ? " is-elevated" : ""}`}>
      <div className="signin-mode" role="tablist" aria-label="Account">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          className={mode === "signin" ? "is-active" : ""}
          onClick={() => switchMode("signin")}
          disabled={busy}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          className={mode === "signup" ? "is-active" : ""}
          onClick={() => switchMode("signup")}
          disabled={busy}
        >
          Create account
        </button>
      </div>

      <div className="signin-head">
        <div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: easeOut }}
            >
              <h2 className="signin-title">{c.title}</h2>
              <p className="signin-sub">{c.sub}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {mode === "signin" ? (
        <form className="signin-form" onSubmit={onEmailSignIn} noValidate>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="you@univ.edu"
              autoComplete="email"
              required
              disabled={busy}
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
              required
              disabled={busy}
            />
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            Sign in
          </button>
        </form>
      ) : null}

      {mode === "signin" ? <div className="signin-divider">or continue with</div> : null}

      <div className="signin-providers">
        <button
          type="button"
          className={`btn btn-ms${busy && provider === "microsoft" ? " is-busy" : ""}`}
          onClick={() => enter("microsoft")}
          disabled={busy}
        >
          {busy && provider === "microsoft" ? (
            <span className="spinner" aria-hidden />
          ) : (
            <MsLogo />
          )}
          <span>
            {busy && provider === "microsoft"
              ? phase === "verify"
                ? "Verifying Microsoft…"
                : "Redirecting to Microsoft…"
              : mode === "signup"
                ? "Continue with Microsoft"
                : "Sign in with Microsoft"}
          </span>
        </button>

        <button
          type="button"
          className={`btn btn-ms btn-google${busy && provider === "google" ? " is-busy" : ""}`}
          onClick={() => enter("google")}
          disabled={busy}
        >
          {busy && provider === "google" ? (
            <span className="spinner" aria-hidden />
          ) : (
            <GoogleLogo />
          )}
          <span>
            {busy && provider === "google"
              ? phase === "verify"
                ? "Verifying Google…"
                : "Redirecting to Google…"
              : mode === "signup"
                ? "Continue with Google"
                : "Sign in with Google"}
          </span>
        </button>
      </div>

      {error ? <p className="signin-error">{error}</p> : null}

      <p className="signin-note">
        <Icon name="shield" size={14} />
        {c.note}
      </p>

      <p className="signin-switch">
        {c.switchLabel}{" "}
        <button
          type="button"
          className="signin-switch-btn"
          onClick={() => switchMode(c.switchTo)}
          disabled={busy}
        >
          {c.switchTo === "signup" ? "Create account" : "Sign in"}
        </button>
      </p>

      <div className="signin-legal">
        By continuing you agree to our <Link to="/terms">Terms of Service</Link>{" "}
        and <Link to="/privacy">Privacy Policy</Link>.
      </div>
    </div>
  );
}
