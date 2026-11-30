import { Link } from "react-router-dom";
import { CountUp, Magnetic, Reveal } from "../../motion/primitives";
import { Icon, MsLogo } from "./ui";

export function FinalCta() {
  return (
    <section className="section section-cta">
      <div className="container">
        <Reveal>
          <div className="cta-panel">
            <div className="cta-copy">
              <div className="sec-eyebrow is-inverse">
                <span className="sec-n">06</span>Action
              </div>
              <h2>
                Step inside
                <br />
                the portal.
              </h2>
              <p>
                Create an account or sign in to open your campus workspace —
                courses, attendance, documents and Portal AI in one place.
              </p>
              <div className="cta-actions">
                <Magnetic className="inline">
                  <Link to="/sign-in" className="btn btn-light">
                    <MsLogo size={16} /> Sign in
                  </Link>
                </Magnetic>
                <Link to="/sign-in" className="btn btn-outline-light">
                  Create account <Icon name="arrow" size={15} />
                </Link>
              </div>
            </div>
            <div className="cta-grid" aria-hidden>
              {[
                { l: "Attendance", v: 92.4, d: 1, s: "%" },
                { l: "Auto-resolved", v: 84, d: 0, s: "%" },
                { l: "Open approvals", v: 12, d: 0, s: "" },
                { l: "Median answer", v: 1.2, d: 1, s: "s" },
              ].map((t) => (
                <div className="cta-tile" key={t.l}>
                  <span>{t.l}</span>
                  <b>
                    <CountUp value={t.v} decimals={t.d} suffix={t.s} />
                  </b>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
