import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { LetterReveal, Magnetic, easeOut } from "../../motion/primitives";
import { Dot, Icon } from "./ui";

const LINE_A = "Shape your future with";
const LINE_B = "excellence in education.";
const TYPE_SPEED = 34;
const TYPE_DELAY = 160;

export function Hero() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(!!reduce);
  const onHeadlineDone = useCallback(() => setReady(true), []);

  const fade = (delay = 0) => ({
    initial: reduce ? false : ({ opacity: 0, y: 16 } as const),
    animate: ready || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    transition: { duration: 0.55, delay, ease: easeOut },
  });

  const lineBDelay = TYPE_DELAY + LINE_A.length * TYPE_SPEED;

  return (
    <section className="hero">
      <div className="hero-grid-bg" aria-hidden />
      <div className="container hero-inner">
        <div className="hero-copy">
          <motion.div
            className="pill"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOut }}
          >
            <Dot tone="ok" pulse /> AI-native university portal
          </motion.div>
          <h1 className="display hero-display">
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
          <motion.p className="lead" {...fade(0.05)}>
            One calm system for students, teachers, and campus operations.
          </motion.p>
          <motion.div className="hero-actions" {...fade(0.12)}>
            <Magnetic className="inline">
              <Link to="/#demo" className="btn btn-primary">
                See it working <Icon name="arrow" size={16} />
              </Link>
            </Magnetic>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
