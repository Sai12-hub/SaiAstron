import { useEffect, useRef } from 'react';

/* ── Admin ambient backdrop ──────────────────────────────────────────
   A calm, low-contrast animation for the admin panel background:
   large soft brand-blue orbs drifting slowly plus tiny floating
   particles. Drawn behind the dashboard content, it never interferes
   with clicks. Pure canvas, no dependencies, self-cleaning. */

const TWO_PI = Math.PI * 2;

type Orb = { fx: number; fy: number; radiusFrac: number; vx: number; vy: number; phase: number; hue: 'blue' | 'deep' | 'steel' };
type Particle = { x: number; y: number; speed: number; size: number; alpha: number; phase: number };

const ORB_COLORS: Record<Orb['hue'], [string, string]> = {
  blue: ['rgba(23,134,180, 0.16)', 'rgba(23,134,180, 0)'],
  deep: ['rgba(79,179,218, 0.12)', 'rgba(79,179,218, 0)'],
  steel: ['rgba(79,179,218, 0.09)', 'rgba(79,179,218, 0)'],
};

export function AdminAmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let orbs: Orb[] = [];
    let particles: Particle[] = [];

    const seed = () => {
      orbs = [
        { fx: 0.18, fy: 0.22, radiusFrac: 0.42, vx: 0.05, vy: 0.032, phase: 0.3, hue: 'blue' },
        { fx: 0.78, fy: 0.68, radiusFrac: 0.5, vx: -0.042, vy: -0.028, phase: 2.1, hue: 'deep' },
        { fx: 0.55, fy: 0.12, radiusFrac: 0.34, vx: 0.03, vy: 0.045, phase: 4.2, hue: 'steel' },
        { fx: 0.32, fy: 0.85, radiusFrac: 0.38, vx: -0.036, vy: 0.024, phase: 5.1, hue: 'blue' },
      ];
      const count = Math.max(26, Math.min(54, Math.round((width * height) / 42000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 0.08 + Math.random() * 0.22,
        size: 0.8 + Math.random() * 1.6,
        alpha: 0.12 + Math.random() * 0.3,
        phase: Math.random() * TWO_PI,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      /* Drifting orbs — slow, breathing glow */
      for (const orb of orbs) {
        orb.fx += orb.vx * 0.0006;
        orb.fy += orb.vy * 0.0006;
        if (orb.fx < -0.15 || orb.fx > 1.15) orb.vx *= -1;
        if (orb.fy < -0.15 || orb.fy > 1.15) orb.vy *= -1;
        const breathe = 1 + Math.sin(time * 0.0004 + orb.phase) * 0.08;
        const r = Math.max(width, height) * orb.radiusFrac * breathe;
        const x = orb.fx * width;
        const y = orb.fy * height;
        const [inner, outer] = ORB_COLORS[orb.hue];
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, inner);
        grad.addColorStop(1, outer);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TWO_PI);
        ctx.fill();
      }

      /* Tiny floating particles — gentle rise with a sway */
      for (const particle of particles) {
        particle.y -= particle.speed;
        if (particle.y < -8) {
          particle.y = height + 8;
          particle.x = Math.random() * width;
        }
        const twinkle = 0.65 + Math.sin(time * 0.001 + particle.phase) * 0.35;
        const sway = Math.sin(time * 0.0005 + particle.phase) * 4;
        ctx.fillStyle = `rgba(79,179,218, ${(particle.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(particle.x + sway, particle.y, particle.size, 0, TWO_PI);
        ctx.fill();
      }
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resize();
    let raf = 0;
    const loop = (ms: number) => { draw(ms); raf = window.requestAnimationFrame(loop); };
    if (!reduced) raf = window.requestAnimationFrame(loop);
    else draw(0);
    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="admin-ambient-canvas" aria-hidden="true" />;
}
