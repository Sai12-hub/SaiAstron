import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { AstronWordmark } from '../AstronLogo';
import { useGetSettingsQuery, useSubscribeMutation } from '../../server/client';

export function Footer() {
  const meta = useGetSettingsQuery().data?.contactMeta;
  const [subscribe, { isLoading, isSuccess, isError }] = useSubscribeMutation();
  const [email, setEmail] = useState('');

  const onSubscribe = async (event: FormEvent) => {
    event.preventDefault();
    try { await subscribe(email).unwrap(); setEmail(''); } catch { /* message below */ }
  };


  return (
    <footer className="gx-footer ax-footer">
      <div className="gx-footer-flare" />
      <div className="gx-container">
        <div className="gx-footer-top">
          <div>
            <Link to="/" className="gx-brand" aria-label="AstronUp home">
              <AstronWordmark height={52} />
            </Link>
            <p className="gx-footer-tagline">
              Bold ideas, thoughtfully engineered. We partner with ambitious teams to build web, mobile and
              cloud products that make progress feel possible.
            </p>
          </div>

          <div className="gx-footer-col">
            <h4>Services</h4>
            <ul>
              {['Web development', 'Mobile applications', 'UI / UX design', 'Cloud solutions', 'Software solutions', 'Digital marketing'].map((s) => (
                <li key={s}><Link to="/services">{s}</Link></li>
              ))}
            </ul>
          </div>

          <div className="gx-footer-col">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/activities">Activities</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/careers/life-at-astron">Life at Astron</Link></li>
              <li><Link to="/careers/faq">Careers FAQ</Link></li>
              <li><Link to="/our-thoughts">Your thoughts</Link></li>
            </ul>
          </div>

          <div className="gx-footer-col">
            <h4>Contact</h4>
            <ul>
              {meta?.email && <li><a href={`mailto:${meta.email}`}>{meta.email}</a></li>}
              {meta?.phone && <li><a href={`tel:${meta.phone.replace(/\s/g, '')}`}>{meta.phone}</a></li>}
              <li><span>{meta?.address ?? 'Bengaluru, India'}</span></li>
              <li><Link to="/contact">Send us a message →</Link></li>
            </ul>
            <h4 style={{ marginTop: 22 }}>Legal</h4>
            <ul>
              <li><Link to="/privacy#privacy-policy">Privacy policy</Link></li>
              <li><Link to="/privacy#terms-conditions">Terms &amp; conditions</Link></li>
              <li><Link to="/privacy#cookie-policy">Cookie policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="gx-footer-news">
          <div className="gx-seals">
            <span className="gx-seal">WEB</span>
            <span className="gx-seal hot">MOBILE</span>
            <span className="gx-seal">CLOUD</span>
          </div>
          <p className="gx-news-label">Subscribe to discover our latest work,<br />writing and announcements</p>
          <div>
            <form className="gx-news-form" onSubmit={onSubscribe}>
              <input type="email" required placeholder={isSuccess ? 'Subscribed — thank you!' : 'Enter your e-mail'} aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit" aria-label="Subscribe" disabled={isLoading}>{isLoading ? '…' : '›'}</button>
            </form>
            {isError && <div className="gx-news-msg" style={{ color: '#f87171' }}>Could not subscribe. Please try again.</div>}
            {isSuccess && <div className="gx-news-msg" style={{ color: '#4ade80' }}>You are on the list.</div>}
          </div>
        </div>

        <div className="gx-footer-bottom">
          <div>
            <p>&copy; {new Date().getFullYear()} AstronUp — Think Higher. Go Further. All rights reserved.</p>
            <p>Read our <Link to="/privacy#privacy-policy">Privacy Policy</Link> and <Link to="/privacy#terms-conditions">Terms of Service</Link>.</p>
          </div>
          <div className="gx-footer-chips">
            <span>React</span><span>Flutter</span><span>Node.js</span><span>AWS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
