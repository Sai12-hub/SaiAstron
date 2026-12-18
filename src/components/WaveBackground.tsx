import { useEffect, useRef } from 'react';

/* ── Flowing-wave backdrop ───────────────────────────────────────────
   Dark navy field with silky waves drawn as bundles of hairline
   strands, twinkling glow dots and faint dot-grid clusters — matching
   the abstract network-wave reference. Pure canvas, no dependencies,
   self-cleaning. */

const TWO_PI = Math.PI * 2;

type Dot = { x: number; y: number; r: number; alpha: number; phase: number; speed: number };
type Cluster = { fx: number; fy: number; cols: number; rows: number; gap: number; alpha: number; seed: number };

const CLUSTERS: Cluster[] = [
  { fx: 0.6, fy: 0.08, cols: 16, rows: 13, gap: 13, alpha: 0.55, seed: 1.7 },
  { fx: 0.36, fy: 0.48, cols: 11, rows: 10, gap: 15, alpha: 0.34, seed: 4.1 },
  { fx: 0.02, fy: 0.7, cols: 8, rows: 7, gap: 12, alpha: 0.42, seed: 2.9 },
];

/* Two crossing wave families: an upper silk flow and a lower swell */
const WAVE_GROUPS = [
  { baseFrac: 0.42, spread: 0.34, strands: 22, hue: 96, ampA: 0.17, ampB: 0.055, speedA: 0.00022, speedB: -0.00015, freqA: 1.55, freqB: 3.05 },
  { baseFrac: 0.78, spread: 0.26, strands: 18, hue: 126, ampA: 0.13, ampB: 0.045, speedA: -0.00018, speedB: 0.00012, freqA: 1.2, freqB: 2.6 },
];

export function WaveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots: Dot[] = [];

    const seed = () => {
      const count = Math.max(42, Math.min(88, Math.round((width * height) / 17000)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 1.7,
        alpha: 0.25 + Math.random() * 0.6,
        phase: Math.random() * TWO_PI,
        speed: 0.015 + Math.random() * 0.05,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth ?? window.innerWidth;
      height = parent?.clientHeight ?? window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const drawWaves = (time: number) => {
      ctx.lineWidth = 1;
      for (const group of WAVE_GROUPS) {
        const baseY = height * group.baseFrac;
        for (let s = 0; s < group.strands; s++) {
          const offset = s / group.strands;
          ctx.beginPath();
          for (let x = -30; x <= width + 30; x += 12) {
            const t = x / width;
            const y =
              baseY +
              (offset - 0.5) * height * group.spread +
              Math.sin(t * Math.PI * group.freqA + time * group.speedA + offset * 1.7) * height * group.ampA +
              Math.sin(t * Math.PI * group.freqB + time * group.speedB + offset * 2.6) * height * group.ampB;
            if (x === -30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          /* Brightest strands sit mid-bundle, fading toward the edges */
          const alpha = (0.045 + 0.115 * Math.sin(offset * Math.PI)) * (group.hue > 100 ? 0.8 : 1);
          ctx.strokeStyle = `rgba(${group.hue}, 138, 235, ${alpha.toFixed(3)})`;
          ctx.stroke();
        }
      }
    };

    const drawDots = (time: number) => {
      for (const dot of dots) {
        const y = dot.y - ((time * dot.speed) % (height + 20));
        const wrapped = y < -10 ? y + height + 20 : y;
        const twinkle = 0.55 + Math.sin(time * 0.0011 + dot.phase) * 0.45;
        const grad = ctx.createRadialGradient(dot.x, wrapped, 0, dot.x, wrapped, dot.r * 4);
        grad.addColorStop(0, `rgba(140,236,246, ${(dot.alpha * twinkle * 0.8).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(140,236,246, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(dot.x, wrapped, dot.r * 4, 0, TWO_PI);
        ctx.fill();
        ctx.fillStyle = `rgba(214,246,250, ${(dot.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dot.x, wrapped, dot.r, 0, TWO_PI);
        ctx.fill();
      }
    };

    const drawClusters = (time: number) => {
      for (const cluster of CLUSTERS) {
        const originX = cluster.fx * width;
        const originY = cluster.fy * height;
        for (let row = 0; row < cluster.rows; row++) {
          for (let col = 0; col < cluster.cols; col++) {
            const sparkle = Math.sin(time * 0.0009 + cluster.seed + col * 0.7 + row * 1.3);
            if (sparkle < -0.2) continue; /* leave gaps so it reads as scattered data */
            const x = originX + col * cluster.gap;
            const y = originY + row * cluster.gap;
            if (x > width || y > height) continue;
            const bright = 0.5 + 0.5 * sparkle;
            const isStar = (col * 7 + row * 3) % 11 === 0;
            ctx.fillStyle = `rgba(150,236,246, ${(cluster.alpha * bright * (isStar ? 1 : 0.45)).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, isStar ? 1.8 : 1, 0, TWO_PI);
            ctx.fill();
          }
        }
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      drawClusters(time);
      drawWaves(time);
      drawDots(time);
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

  return <canvas ref={canvasRef} className="auth-backdrop-canvas" aria-hidden="true" />;
}
