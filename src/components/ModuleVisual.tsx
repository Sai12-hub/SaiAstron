import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { OrbitalHUD } from './OrbitalHUD';
import { NeuralEarth } from './NeuralEarth';
import { AstronLogo } from './AstronLogo';

/**
 * One orbital visual language across the site; each module gets its own object:
 *   core      — Services: intelligent technology core
 *   orbit     — Careers: exploration and opportunity orbits
 *   network   — About: connected intelligence network
 *   earth     — Contact: neural-network Earth (WebGL, lazy)
 *   ecosystem — Activities / Astron Universe: interconnected ecosystem
 *   hud       — everything else
 */
export type ModuleVariant = 'core' | 'orbit' | 'network' | 'earth' | 'ecosystem' | 'hud';

const NET = [[50, 50], [18, 26], [82, 22], [86, 70], [24, 78], [52, 12], [50, 90], [10, 52], [90, 46]];
const NET_LINKS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 8], [4, 6], [1, 7], [4, 7], [2, 8], [3, 6]];

export function ModuleVisual({ variant, compact = false }: { variant: ModuleVariant; compact?: boolean }) {
  const cls = `mv mv-${variant}${compact ? ' mv-compact' : ''}`;
  if (variant === 'earth' && !compact) {
    return <div className={cls}><NeuralEarth variant="section" label="Neural-network Earth — AstronUp is based in Bengaluru" /></div>;
  }
  if (variant === 'core' || variant === 'hud' || (variant === 'earth' && compact)) {
    return (
      <div className={cls} aria-hidden="true">
        <OrbitalHUD label="">
          <div className={variant === 'earth' ? 'mv-planet' : 'mv-core'}>{variant === 'core' && <AstronLogo size={compact ? 34 : 64} />}</div>
        </OrbitalHUD>
      </div>
    );
  }
  if (variant === 'orbit') {
    return (
      <div className={cls} aria-hidden="true">
        <div className="mv-planet" />
        <div className="mv-ellipse e1"><i /></div>
        <div className="mv-ellipse e2"><i /></div>
        <div className="mv-ellipse e3"><i /></div>
      </div>
    );
  }
  if (variant === 'network') {
    return (
      <div className={cls} aria-hidden="true">
        <svg viewBox="0 0 100 100" className="mv-net">
          {NET_LINKS.map(([a, b]) => <line key={`${a}-${b}`} x1={NET[a][0]} y1={NET[a][1]} x2={NET[b][0]} y2={NET[b][1]} />)}
          {NET_LINKS.slice(0, 6).map(([a, b], i) => (
            <circle key={`p${a}-${b}`} r="1.1" className="mv-net-packet">
              <animateMotion dur={`${2.4 + i * 0.5}s`} repeatCount="indefinite" path={`M${NET[a][0]} ${NET[a][1]} L${NET[b][0]} ${NET[b][1]}`} />
            </circle>
          ))}
          {NET.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 0 ? 5 : 2.4} className={i === 0 ? 'mv-net-core' : 'mv-net-node'} style={{ animationDelay: `${i * 0.3}s` }} />)}
        </svg>
      </div>
    );
  }
  /* ecosystem */
  return (
    <div className={cls} aria-hidden="true">
      <div className="mv-eco-ring" />
      <div className="mv-eco-ring r2" />
      <div className="mv-planet" />
      {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`mv-moon m${i}`} />)}
    </div>
  );
}

const MODULES: [RegExp, ModuleVariant, string][] = [
  [/^\/$/, 'hud', 'Home'],
  [/^\/about/, 'network', 'About us'],
  [/^\/services/, 'core', 'Services'],
  [/^\/careers/, 'orbit', 'Careers'],
  [/^\/activities/, 'ecosystem', 'Activities'],
  [/^\/contact/, 'earth', 'Contact'],
  [/^\/our-thoughts/, 'network', 'Our thoughts'],
];
export function moduleFor(pathname: string): { variant: ModuleVariant; name: string } {
  const m = MODULES.find(([re]) => re.test(pathname));
  return m ? { variant: m[1], name: m[2] } : { variant: 'hud', name: 'AstronUp' };
}

/**
 * Page transition between modules: an orbital iris opens over the new page
 * with the destination module's object, then dissolves (≈800 ms).
 * Never replays the intro; skipped for reduced motion and in-page hash links.
 */
export function RouteTransition() {
  const { pathname, hash } = useLocation();
  const prev = useRef(pathname);
  const [shot, setShot] = useState<{ id: number; variant: ModuleVariant; name: string } | null>(null);

  // New page starts at the top (anchor links keep their target).
  useLayoutEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  useEffect(() => {
    if (prev.current === pathname) return;
    const from = moduleFor(prev.current).name;
    prev.current = pathname;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to = moduleFor(pathname);
    if (to.name === from && pathname.startsWith('/careers')) return; // inside one module: no curtain
    setShot({ id: Date.now(), ...to });
    const t = window.setTimeout(() => setShot(null), 820);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (!shot) return null;
  return (
    <div className="rt" key={shot.id} aria-hidden="true">
      <div className="rt-veil" />
      <div className="rt-emblem">
        <ModuleVisual variant={shot.variant} compact />
        <span>{shot.name}</span>
      </div>
    </div>
  );
}
