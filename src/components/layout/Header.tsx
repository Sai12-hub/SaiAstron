import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';

import { ADMIN_URL } from '../../config';
import { AstronLogo, AstronWordmark } from '../AstronLogo';
import { getSignedInUser, signOutUser, USER_AUTH_CHANGED_EVENT } from '../../pages/UserAuth';

const links = [
  { label: 'Home', to: '/', sub: 'Start here' },
  { label: 'About', to: '/about', sub: 'Who we are' },
  { label: 'Services', to: '/services', sub: 'What we do' },
  { label: 'Activities', to: '/activities', sub: 'Events & life' },
  { label: 'Careers', to: '/careers', sub: 'Open roles' },
  { label: 'Contact', to: '/contact', sub: 'Talk to us' },
];

/**
 * Site header in the "edge" style: a thin utility bar, the main header,
 * and a floating pill navbar that drops in once the header scrolls away.
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const [user, setUser] = useState(() => getSignedInUser());
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setFloating(window.scrollY > 140);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const refresh = () => setUser(getSignedInUser());
    window.addEventListener('storage', refresh);
    window.addEventListener(USER_AUTH_CHANGED_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(USER_AUTH_CHANGED_EVENT, refresh);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  const isCareers = pathname.startsWith('/careers');
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`));

  const burger = (
    <button type="button" className={`gx-burger${open ? ' is-open' : ''}`} aria-label="Open navigation menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      <i /><i /><i />
    </button>
  );

  return (
    <>
      {/* Utility bar */}
      <div className="gx-utility">
        <div className="gx-container gx-utility-inner">
          <Link to="/careers/jobs" className="gx-promo">
            <span className="gx-pulse-dot" />
            <span>We&apos;re hiring! Engineers, designers &amp; marketers — see open roles</span>
            <span className="gx-arrow">→</span>
          </Link>
          <div className="gx-utility-links">
            <Link to="/our-thoughts">Your thoughts</Link>
            <Link to="/careers/application-status">Application status</Link>
            <a href={ADMIN_URL}><AdminPanelSettingsOutlinedIcon sx={{ fontSize: 14 }} />Admin</a>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="gx-header">
        <div className="gx-container gx-header-inner">
          <Link to="/" className="gx-brand" aria-label="AstronUp home">
            <AstronWordmark height={46} />
          </Link>

          <nav className="gx-main-nav" aria-label="Main navigation">
            {links.map(({ label, to }) => (
              <Link key={to} to={to} className={isActive(to) ? 'active' : ''} aria-current={isActive(to) ? 'page' : undefined}>{label}</Link>
            ))}
          </nav>

          <div className="gx-header-actions">
            {user ? (
              <span className="gx-user-chip gx-hide-sm">
                <b>{user.username.slice(0, 1).toUpperCase()}</b>
                <span>{user.username}</span>
                <button type="button" aria-label="Log out" title="Log out" onClick={() => signOutUser()}><LogoutRoundedIcon sx={{ fontSize: 16 }} /></button>
              </span>
            ) : (
              <Link to="/user/sign-in" className="gx-btn-ghost-sm gx-hide-sm">Log in</Link>
            )}
            {isCareers
              ? <Link to="/careers/jobs" className="gx-btn-orange-sm gx-hide-sm">Open roles</Link>
              : <Link to="/contact" className="gx-btn-orange-sm gx-hide-sm">Start a project</Link>}
            {burger}
          </div>
        </div>
      </header>

      {/* Floating pill navbar */}
      <nav className={`gx-floating-nav${floating && !open ? ' visible' : ''}`} aria-label="Sticky navigation" aria-hidden={!floating}>
        <Link to="/" className="gx-brand" aria-label="AstronUp home" tabIndex={floating ? 0 : -1}><AstronLogo size={28} /></Link>
        <div className="gx-floating-links">
          {links.slice(1).map(({ label, to }) => (
            <Link key={to} to={to} className={isActive(to) ? 'active' : ''} tabIndex={floating ? 0 : -1}>{label}</Link>
          ))}
        </div>
        <Link to={isCareers ? '/careers/jobs' : '/contact'} className="gx-floating-cta" tabIndex={floating ? 0 : -1}>
          {isCareers ? 'Open roles' : 'Start a project'}
        </Link>
        {burger}
      </nav>

      {/* Mobile drawer */}
      {open && <div className="gx-drawer-catch" onClick={() => setOpen(false)} aria-hidden="true" />}
      <div className={`gx-drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <div className="gx-drawer-head">
          <Link to="/" className="gx-brand" tabIndex={open ? 0 : -1}>
            <AstronWordmark height={38} />
          </Link>
          <button type="button" className="gx-drawer-close" aria-label="Close menu" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>✕</button>
        </div>
        <nav className="gx-drawer-grid" aria-label="Mobile navigation">
          {links.map(({ label, to, sub }) => (
            <Link key={to} to={to} className={isActive(to) ? 'active' : ''} tabIndex={open ? 0 : -1}>
              {label}<small>{sub}</small>
            </Link>
          ))}
        </nav>
        <div className="gx-drawer-actions">
          {user ? (
            <button type="button" className="gx-btn-ghost-sm" onClick={() => { signOutUser(); setOpen(false); }} tabIndex={open ? 0 : -1}>Log out ({user.username})</button>
          ) : (
            <Link to="/user/sign-in" className="gx-btn-ghost-sm" tabIndex={open ? 0 : -1}>Log in</Link>
          )}
          <a href={ADMIN_URL} className="gx-btn-ghost-sm" tabIndex={open ? 0 : -1}>Admin</a>
          <Link to="/contact" className="gx-btn-orange-sm" tabIndex={open ? 0 : -1}>Start a project</Link>
        </div>
      </div>
    </>
  );
}
