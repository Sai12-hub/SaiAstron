import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import PhoneAndroidRoundedIcon from '@mui/icons-material/PhoneAndroidRounded';
import CloudRoundedIcon from '@mui/icons-material/CloudRounded';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import HubRoundedIcon from '@mui/icons-material/HubRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import { OrbitalHUD } from './OrbitalHUD';
import '../styles/intro.css';

/**
 * ASTRONUP — THE ORBIT OF INTELLIGENCE
 * A ~4.5 s opening built from live DOM, SVG and CSS (no video, no hands).
 *
 *  p1 0.0 s  deep-navy atmosphere, volumetric spotlight, drifting particles, camera push-in
 *  p2 0.8 s  orbital HUD rings assemble around the centre
 *  p3 1.6 s  identity: light sweep across the mark, wordmark + tagline reveal
 *  p4 2.4 s  interface assembly: real site modules float in around a centre panel
 *  p5 3.4 s  the panels dissolve forward, the mark flies into the navigation bar,
 *            and the actual home page assembles underneath (shared element)
 *
 * Plays once per browser session on the home page. Skippable (button / Esc).
 * Reduced-motion visitors go straight to the site.
 */
const SEEN_KEY = 'astronup-intro-seen';
const PHASES = [0, 800, 1600, 2400, 3400];
const END_MS = 4500;
/* Width of the mark inside the horizontal lockup, relative to its height. */
const LOCKUP_MARK_RATIO = 469 / 300;

/* Dev-only: ?introPhase=1..4 freezes a scene for inspection and automated tests. */
function frozenPhase(): number | null {
  if (!import.meta.env.DEV) return null;
  const n = Number(new URLSearchParams(window.location.search).get('introPhase'));
  return n >= 1 && n <= 4 ? n : null;
}

function shouldPlay(): boolean {
  if (frozenPhase()) return true;
  if (window.location.pathname !== '/') return false;
  try { if (sessionStorage.getItem(SEEN_KEY)) return false; } catch { /* storage blocked: still play */ }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function AstronIntro() {
  const [play] = useState(() => {
    const yes = shouldPlay();
    // Set before the page below renders, so heavy pieces (the 3D globe) can wait for the hand-over.
    if (yes) document.documentElement.dataset.loader = 'running';
    return yes;
  });
  const [phase, setPhase] = useState(0);
  const [gone, setGone] = useState(!play);
  const [flyer, setFlyer] = useState<{ from: DOMRect; to: DOMRect | null } | null>(null);
  const markRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timers = useRef<number[]>([]);
  const leaving = useRef(false);

  const finish = useCallback(() => {
    setGone(true);
    document.body.style.overflow = '';
  }, []);

  /* Scene 5 — hand the stage over to the real page. */
  const leave = useCallback((fast = false) => {
    if (leaving.current) return;
    leaving.current = true;
    timers.current.forEach((id) => window.clearTimeout(id));
    setPhase(5);
    document.documentElement.dataset.loader = 'done'; // header + hero assemble underneath
    const from = markRef.current?.getBoundingClientRect();
    const target = document.querySelector<HTMLElement>('.gx-header .gx-brand img');
    const t = target?.getBoundingClientRect();
    if (from && from.width > 0) {
      const to = t && t.height > 0 ? new DOMRect(t.left, t.top, t.height * LOCKUP_MARK_RATIO, t.height) : null;
      setFlyer({ from, to });
    }
    window.setTimeout(finish, fast ? 700 : END_MS - PHASES[4]);
  }, [finish]);

  useEffect(() => {
    if (!play) {
      document.documentElement.dataset.loader = 'skipped';
      return;
    }
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* ignore */ }
    document.documentElement.dataset.loader = 'running';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    const frozen = frozenPhase();
    const raf = requestAnimationFrame(() => setPhase(frozen ?? 1));
    timers.current = frozen ? [] : [
      window.setTimeout(() => setPhase(2), PHASES[1]),
      window.setTimeout(() => setPhase(3), PHASES[2]),
      window.setTimeout(() => setPhase(4), PHASES[3]),
      window.setTimeout(() => leave(), PHASES[4]),
    ];
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') leave(true); };
    window.addEventListener('keydown', onKey);
    const safety = frozen ? 0 : window.setTimeout(finish, 8000); // never trap the visitor
    return () => {
      cancelAnimationFrame(raf);
      timers.current.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(safety);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (document.documentElement.dataset.loader === 'running') document.documentElement.dataset.loader = 'done';
    };
  }, [play, leave, finish]);

  /* Fine floating particles (lightweight 2D canvas, fewer on small screens). */
  useEffect(() => {
    if (!play) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; };
    resize();
    const count = innerWidth < 700 ? 45 : 110;
    const parts = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.4,
      v: 0.00012 + Math.random() * 0.00035, a: 0.15 + Math.random() * 0.55, tw: Math.random() * 6.28,
    }));
    let frame = 0, last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(now - last, 50); last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.y -= p.v * dt; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        p.tw += dt * 0.002;
        const cx = p.x * canvas.width, cy = p.y * canvas.height;
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
        ctx.fillStyle = p.r > 1.3 ? '#E1F2FA' : '#98D5EE';
        ctx.beginPath(); ctx.arc(cx, cy, p.r * dpr, 0, 6.283); ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, [play]);

  if (gone) return null;

  const flyStyle = flyer
    ? flyer.to
      ? { left: flyer.from.left, top: flyer.from.top, width: flyer.from.width, height: flyer.from.height, '--fx': `${flyer.to.left - flyer.from.left}px`, '--fy': `${flyer.to.top - flyer.from.top}px`, '--fs': `${flyer.to.height / flyer.from.height}` }
      : { left: flyer.from.left, top: flyer.from.top, width: flyer.from.width, height: flyer.from.height, '--fx': '0px', '--fy': '-40px', '--fs': '0.6' }
    : undefined;

  return (
    <div className={`ai ai-p${phase}`} aria-label="AstronUp introduction" role="presentation">
      <div className="ai-camera">
        <div className="ai-bgtext" aria-hidden="true">ASTRONUP</div>
        <div className="ai-spot" aria-hidden="true"><i /><i /></div>
        <canvas ref={canvasRef} className="ai-particles" aria-hidden="true" />
        <div className="ai-horizon" aria-hidden="true" />

        <div className="ai-core">
          <OrbitalHUD className="ai-hud" assemble={phase >= 2} label="" />
          <div className="ai-brand" role="img" aria-label="AstronUp — Think Higher. Go Further.">
            <span className="ai-pool" aria-hidden="true" />
            <span className="ai-orbit-path" aria-hidden="true" />
            <img ref={markRef} className={`ai-mark${flyer ? ' is-flown' : ''}`} src="/brand/astronup-mark-tight.webp" alt="" draggable={false} />
            <img className="ai-word" src="/brand/astronup-wordmark.webp" alt="" draggable={false} />
            <img className="ai-tag" src="/brand/astronup-tagline.webp" alt="" draggable={false} />
          </div>
        </div>

        {/* Scene 4 — real AstronUp modules as floating interface panels (no invented figures) */}
        <div className="ai-panels" aria-hidden="true">
          <div className="ai-panel ai-panel-main">
            <div className="ai-panel-bar"><span /><span /><span /><em>astronup · home</em></div>
            <p className="ai-panel-kicker">Software studio · Bengaluru</p>
            <h3>Turning ideas into <b>digital experiences</b></h3>
            <div className="ai-panel-ctas"><span className="pri">Start a project</span><span>Explore services</span></div>
            <div className="ai-panel-orbit"><i /><i /><i /></div>
          </div>
          <div className="ai-panel ai-panel-a">
            <p className="ai-panel-title">Services</p>
            <ul><li><CodeRoundedIcon /> Web development</li><li><PhoneAndroidRoundedIcon /> Mobile applications</li><li><CloudRoundedIcon /> Cloud solutions</li></ul>
          </div>
          <div className="ai-panel ai-panel-b">
            <p className="ai-panel-title"><WorkOutlineRoundedIcon /> Careers</p>
            <p>Engineers, designers &amp; marketers</p>
            <span className="ai-link">See open roles →</span>
          </div>
          <div className="ai-panel ai-panel-c">
            <p className="ai-panel-title"><HubRoundedIcon /> Intelligence Engine</p>
            <svg viewBox="0 0 120 60"><g className="ai-net"><line x1="60" y1="30" x2="16" y2="12" /><line x1="60" y1="30" x2="104" y2="12" /><line x1="60" y1="30" x2="20" y2="50" /><line x1="60" y1="30" x2="100" y2="50" /></g><circle cx="60" cy="30" r="7" className="ai-net-core" />{[[16, 12], [104, 12], [20, 50], [100, 50]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" className="ai-net-node" />)}</svg>
          </div>
          <div className="ai-panel ai-panel-d">
            <p className="ai-panel-title"><PublicRoundedIcon /> Global connectivity</p>
            <div className="ai-mini-globe"><i /><i /></div>
            <p>Based in Bengaluru</p>
          </div>
        </div>
      </div>

      {flyer && <img className="ai-flyer" src="/brand/astronup-mark-tight.webp" alt="" style={flyStyle as CSSProperties} />}

      <button type="button" className="ai-skip" onClick={() => leave(true)}>
        Skip intro <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
