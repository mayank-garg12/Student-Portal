import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>
            The AI-native university portal. World-class education programs,
            university resources and campus operations in one calm system.
          </p>
        </div>
        <div className="footer-col">
          <h4>Product</h4>
          <Link to="/#product">Why Student Portal</Link>
          <Link to="/#demo">Live demo</Link>
          <Link to="/#flow">How work flows</Link>
          <Link to="/#capabilities">Capabilities</Link>
        </div>
        <div className="footer-col">
          <h4>Access</h4>
          <Link to="/sign-in">Sign in</Link>
          <Link to="/#trust">Trust</Link>
        </div>
        <div className="footer-col">
          <h4>Legal</h4>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </div>
      <div className="container footer-base">
        <span>© 2026 Student Portal</span>
        <span>Academics · Attendance · Campus operations</span>
      </div>
    </footer>
  );
}
