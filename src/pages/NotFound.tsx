import { Link } from 'react-router-dom';
import { AstronLogo } from '../components/AstronLogo';

/** Branded 404 — a lost satellite drifting around the AstronUp mark. */
export function NotFound() {
  return (
    <section className="pc-404">
      <div className="pc-404-orbit" aria-hidden="true">
        <span className="pc-404-sat" />
        <div className="pc-404-core"><AstronLogo size={64} /></div>
      </div>
      <p className="pc-404-code">404</p>
      <h1>This page drifted out of orbit</h1>
      <p className="pc-404-sub">The link may be old, or the page may have moved. Let&apos;s get you back on course.</p>
      <div className="pc-404-ctas">
        <Link to="/" className="gx-btn-primary">Back to home</Link>
        <Link to="/contact" className="gx-btn-secondary">Contact us</Link>
      </div>
    </section>
  );
}
