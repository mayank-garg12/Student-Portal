import { Link } from "react-router-dom";
import { Reveal } from "../motion/primitives";

function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { h: string; p: string }[];
}) {
  return (
    <main className="legal">
      <div className="container legal-inner">
        <Reveal>
          <h1 className="legal-title">{title}</h1>
          <p className="legal-meta">Last updated {updated}</p>
          <div className="callout">
            Profile and theme preferences stay in your browser only. Nothing is
            sent to an external service from these pages.
          </div>
        </Reveal>
        {sections.map((s, i) => (
          <Reveal key={s.h} delay={0.04 * i}>
            <section className="legal-sec">
              <h2>{s.h}</h2>
              <p>{s.p}</p>
            </section>
          </Reveal>
        ))}
        <Link to="/" className="back-link">
          ← Back to Student Portal
        </Link>
      </div>
    </main>
  );
}

export function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="24 November 2026"
      sections={[
        { h: "What we collect", p: "Account details you enter and theme preference are stored in your browser's local storage only. Sign-in does not contact Microsoft or any other identity provider." },
        { h: "How data is handled", p: "Student and staff records are processed only for institutional purposes, under the institution's policies, with role-based access and audit logging." },
        { h: "Contact", p: "For privacy questions, contact your institution's data protection or IT office." },
      ]}
    />
  );
}

export function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="24 November 2026"
      sections={[
        { h: "Purpose", p: "Student Portal provides access to academics, attendance, campus resources and related tools for enrolled students and staff." },
        { h: "Accounts", p: "You are responsible for keeping your sign-in credentials confidential. Do not share access with others." },
        { h: "Use", p: "Use the portal for legitimate academic and campus purposes. Misuse may result in account suspension under institutional policy." },
      ]}
    />
  );
}
