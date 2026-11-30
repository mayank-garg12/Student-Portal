import { Stagger, StaggerItem } from "../../motion/primitives";
import { Icon, MsLogo, SectionHead } from "./ui";

export function Trust() {
  return (
    <section id="trust" className="section">
      <div className="container">
        <SectionHead
          n="05"
          label="Trust"
          title={
            <>
              Enterprise-grade by default.
              <br />
              <span className="muted">Calm by design.</span>
            </>
          }
          lead="A university portal holds the most personal records a student has. Identity, access, auditability and privacy are the foundation, not a feature list."
        />
        <Stagger className="trust-grid" gap={0.09}>
          <StaggerItem>
            <div className="card pad trust-card hover-lift">
              <div className="trust-head">
                <span className="module-icon">
                  <MsLogo size={16} />
                </span>
                <h3>Microsoft SSO</h3>
              </div>
              <p>Sign-in stays with your institution's Microsoft Entra ID. No new passwords, no shadow accounts.</p>
              <div className="sso-flow" aria-hidden>
                <span className="sso-node">Browser</span>
                <span className="sso-line">
                  <i />
                </span>
                <span className="sso-node is-ms">
                  <MsLogo size={12} /> Entra ID
                </span>
                <span className="sso-line">
                  <i className="d2" />
                </span>
                <span className="sso-node is-brand">Portal</span>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="card pad trust-card hover-lift">
              <div className="trust-head">
                <span className="module-icon">
                  <Icon name="lock" size={17} />
                </span>
                <h3>Privacy first</h3>
              </div>
              <p>Student data serves students and the institution — nothing else.</p>
              <ul className="privacy-list">
                {[
                  "Data stays within your institution's region",
                  "Agents run with scoped, read-only credentials",
                  "No student data used to train models",
                  "Retention follows institutional policy",
                ].map((t) => (
                  <li key={t}>
                    <Icon name="check" size={13} /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </StaggerItem>
        </Stagger>
        <p className="fine">Access controls and audit logging for campus data.</p>
      </div>
    </section>
  );
}
