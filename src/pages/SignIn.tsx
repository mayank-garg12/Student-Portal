import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "../components/product/Nav";
import { SignInCard } from "../components/product/SignInCard";
import { Meter, Icon } from "../components/product/ui";
import { LetterReveal, easeOut } from "../motion/primitives";

const points = [
  "World-class education programs",
  "University portal and resources",
  "AI tutor, attendance and campus services",
];

const LINE_A = "Shape Your Future with";
const LINE_B = "Excellence in Education";
const TYPE_SPEED = 32;
const TYPE_DELAY = 200;

/** Split sign-in page for Student Portal. */
export function SignIn() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(!!reduce);
  const onHeadlineDone = useCallback(() => setReady(true), []);

  const fade = (i: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 16 } as const),
    animate: ready || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    transition: { duration: 0.55, delay: 0.07 * i, ease: easeOut },
  });

  const lineBDelay = TYPE_DELAY + LINE_A.length * TYPE_SPEED;

  return (
    <div className="signin-page">
      <section className="signin-left">
        <div className="signin-left-bg" aria-hidden />
        <div className="signin-left-top">
          <Link to="/" className="back-link signin-back">
            ← Back to site
          </Link>
        </div>
        <div className="signin-left-main">
          <motion.p
            className="signin-eyebrow"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: easeOut }}
          >
            The complete world of education
          </motion.p>
          <h1 className="display signin-display">
            <span className="hero-line">
              <LetterReveal
                text={LINE_A}
                delay={TYPE_DELAY}
                speed={TYPE_SPEED}
                caret={false}
              />
            </span>
            <span className="hero-line muted">
              <LetterReveal
                text={LINE_B}
                delay={lineBDelay}
                speed={TYPE_SPEED}
                onDone={onHeadlineDone}
              />
            </span>
          </h1>
          <motion.p className="lead" {...fade(0)}>
            Access world-class education programs, your university portal and
            every resource you need — in one intelligent place.
          </motion.p>
          <motion.ul className="signin-points" {...fade(1)}>
            {points.map((p) => (
              <li key={p}>
                <Icon name="check" size={14} /> {p}
              </li>
            ))}
          </motion.ul>
          <motion.div className="signin-tile" {...fade(2)}>
            <div className="signin-tile-top">
              <span>Semester progress</span>
              <b className="num">74%</b>
            </div>
            <Meter value={74} />
            <span className="signin-tile-foot">Week 12 of 16 · 3 deadlines this week</span>
          </motion.div>
        </div>
        <span className="signin-left-foot">© 2026 Student Portal</span>
      </section>

      <section className="signin-right">
        <div className="signin-right-top">
          <ThemeToggle />
        </div>
        <motion.div
          className="signin-right-main"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: easeOut }}
        >
          <SignInCard elevated={false} />
        </motion.div>
        <div className="signin-right-foot">
          <Link to="/terms">Terms of Service</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </section>
    </div>
  );
}
