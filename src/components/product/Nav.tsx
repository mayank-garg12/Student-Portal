import { motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme, type ThemeMode } from "../../theme/ThemeProvider";
import { Logo } from "./Logo";
import { Icon, type IconName } from "./ui";

const order: ThemeMode[] = ["light", "dark", "system"];
const themeIcon: Record<ThemeMode, IconName> = {
  light: "sun",
  dark: "moon",
  system: "monitor",
};

export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const next = order[(order.indexOf(mode) + 1) % order.length];
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => setMode(next)}
      aria-label={`Theme: ${mode}. Switch to ${next}`}
      title={`Theme: ${mode}`}
    >
      <Icon name={themeIcon[mode]} size={16} />
    </button>
  );
}

export function Nav() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 32 });
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`nav${scrolled ? " is-scrolled" : ""}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-brand" aria-label="Student Portal home">
          <Logo />
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link to="/#product">Product</Link>
          <Link to="/#trust">Trust</Link>
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <Link to="/sign-in" className="btn btn-ghost btn-sm">
            Sign in
          </Link>
        </div>
      </div>
      <motion.span className="nav-progress" style={{ scaleX }} aria-hidden />
    </header>
  );
}
