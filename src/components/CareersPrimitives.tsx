import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Typography, useMediaQuery } from '@mui/material';

/* ------------------------------------------------------------------ */
/* useInView — one-shot IntersectionObserver reveal                    */
/* ------------------------------------------------------------------ */
export function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const obs = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { setInView(true); obs.disconnect(); }
    }, { threshold, rootMargin: '0px 0px -8% 0px' });
    obs.observe(node);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/* ------------------------------------------------------------------ */
/* Reveal — scroll-triggered rise + unblur                             */
/* ------------------------------------------------------------------ */
export function Reveal({ children, delay = 0, y = 34 }: { children: ReactNode; delay?: number; y?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15);
  return (
    <div ref={ref} className={`career-reveal ${inView ? 'is-visible' : ''}`} style={{ '--reveal-delay': `${delay}ms`, '--reveal-y': `${y}px` } as CSSProperties}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* usePrefersReducedMotion                                             */
/* ------------------------------------------------------------------ */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/* MagneticButton — subtle cursor-follow spring for major CTAs         */
/* Disabled on touch devices and for reduced-motion users.             */
/* ------------------------------------------------------------------ */
export function MagneticButton({ children, to, onClick, variant = 'primary', size = 'large', endIcon, sx }: {
  children: ReactNode; to?: string; onClick?: () => void; variant?: 'primary' | 'outline'; size?: 'small' | 'medium' | 'large'; endIcon?: ReactNode; sx?: object;
}) {
  const reduced = usePrefersReducedMotion();
  const isTouch = useMediaQuery('(hover: none)');
  const disabled = reduced || isTouch;
  const boxRef = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const cur = useRef({ x: 0, y: 0 });
  const tgt = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (disabled) return;
    const el = boxRef.current;
    if (!el) return;
    const tick = () => {
      cur.current.x += (tgt.current.x - cur.current.x) * 0.18;
      cur.current.y += (tgt.current.y - cur.current.y) * 0.18;
      el.style.transform = `translate(${cur.current.x.toFixed(2)}px, ${cur.current.y.toFixed(2)}px)`;
      if (Math.abs(tgt.current.x - cur.current.x) > 0.05 || Math.abs(tgt.current.y - cur.current.y) > 0.05) {
        raf.current = requestAnimationFrame(tick);
      } else {
        el.style.transform = tgt.current.x === 0 && tgt.current.y === 0 ? '' : `translate(${tgt.current.x}px, ${tgt.current.y}px)`;
        raf.current = 0;
      }
    };
    const start = () => { if (!raf.current) raf.current = requestAnimationFrame(tick); };
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      tgt.current = {
        x: Math.max(-9, Math.min(9, (e.clientX - (r.left + r.width / 2)) * 0.16)),
        y: Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * 0.12)),
      };
      start();
    };
    const onLeave = () => { tgt.current = { x: 0, y: 0 }; start(); };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave); cancelAnimationFrame(raf.current); };
  }, [disabled]);

  return (
    <span ref={boxRef} className="magnetic-wrap" style={{ display: 'inline-block', willChange: 'transform' }}>
      <Button
        component={to ? Link : 'button'}
        to={to}
        onClick={onClick}
        className={variant === 'primary' ? 'career-primary' : 'career-outline'}
        size={size}
        endIcon={endIcon}
        sx={sx}
      >
        {children}
      </Button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* AnimatedNumber — counts up when scrolled into view                  */
/* ------------------------------------------------------------------ */
export function AnimatedNumber({ value, suffix = '', duration = 1300 }: { value: number; suffix?: string; duration?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.4);
  const [n, setN] = useState(0);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (!inView) return;
    if (reduced) { setN(value); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setN(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration, reduced]);
  return <span ref={ref}>{n}{suffix}</span>;
}

/* ------------------------------------------------------------------ */
/* TiltCard — cursor-tracking depth + specular highlight               */
/* ------------------------------------------------------------------ */
export function TiltCard({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const reduced = usePrefersReducedMotion();
  const isTouch = useMediaQuery('(hover: none)');

  const onMove = (e: React.MouseEvent) => {
    if (reduced || isTouch || !ref.current) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--mx', `${px * 100}%`);
      el.style.setProperty('--my', `${py * 100}%`);
      el.style.setProperty('--rx', `${(0.5 - py) * max}deg`);
      el.style.setProperty('--ry', `${(px - 0.5) * max}deg`);
    });
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  };

  return (
    <div ref={ref} className={`tilt-card ${className}`} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ParallaxImage — media block with cursor drift (CSS-var driven)      */
/* ------------------------------------------------------------------ */
export function ParallaxImage({ src, fallback, alt = '', children, className = '', position = 'center' }: {
  src: string; fallback?: string; alt?: string; children?: ReactNode; className?: string; position?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const isTouch = useMediaQuery('(hover: none)');

  const onMove = (e: React.MouseEvent) => {
    if (reduced || isTouch || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--px', `${(px * 10).toFixed(2)}px`);
    ref.current.style.setProperty('--py', `${(py * 8).toFixed(2)}px`);
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty('--px', '0px');
    ref.current.style.setProperty('--py', '0px');
  };

  return (
    <div ref={ref} className={`parallax-media ${className}`} onMouseMove={onMove} onMouseLeave={onLeave} role="img" aria-label={alt}>
      {/* Two-layer background: if the primary image is missing, the browser
          paints the fallback beneath it — a silent, zero-JS image fallback. */}
      <div
        className="parallax-img"
        style={{ backgroundImage: [src, fallback].filter(Boolean).map(u => `url(${u})`).join(', '), backgroundPosition: position }}
      />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SectionHeading — consistent cinematic section intros                */
/* ------------------------------------------------------------------ */
export function SectionHeading({ label, title, sub, center = false }: { label: string; title: ReactNode; sub?: string; center?: boolean }) {
  return (
    <Reveal>
      <Box sx={{ maxWidth: center ? 720 : 760, mx: center ? 'auto' : 0, textAlign: center ? 'center' : 'left' }}>
        <Typography className="career-label" variant="overline">{label}</Typography>
        <Typography component="h2" sx={{ fontSize: { xs: 34, md: 50 }, fontWeight: 850, letterSpacing: '-.04em', lineHeight: 1.02, mt: 1 }}>{title}</Typography>
        {sub && <Typography className="career-muted" sx={{ fontSize: 17, lineHeight: 1.7, mt: 1.5, maxWidth: 640, mx: center ? 'auto' : 0 }}>{sub}</Typography>}
      </Box>
    </Reveal>
  );
}
