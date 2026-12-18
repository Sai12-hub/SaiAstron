import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';

/**
 * SiteBackground — one fixed, animated backdrop shared by every public page.
 *
 * Every page gets the same base (deep navy, slowly drifting aurora light, a
 * fine dot grid with a soft cursor spotlight) plus a motif chosen per page so
 * the site never feels like plain flat colour, yet each area has its own feel:
 *
 *   network  — neural plexus: drifting nodes, links and travelling signals
 *   circuit  — circuit-board traces with glowing data packets
 *   waves    — layered flowing signal waves
 *   orbits   — tilted orbital rings with satellites and rising particles
 *
 * Pure canvas, no assets. Pauses when the tab is hidden, caps DPR at 2 and
 * draws a single still frame when the user prefers reduced motion.
 */

export type BackdropVariant = 'network' | 'circuit' | 'waves' | 'orbits';

const BLUE = [23, 134, 180];
const SOFT = [38, 156, 204];
const TEAL = [34, 143, 188];
const AMBER = [255, 176, 72];
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const TAU = Math.PI * 2;

/** Pick a motif from the route. */
export function variantForPath(pathname: string): BackdropVariant {
  if (pathname.startsWith('/services')) return 'circuit';
  if (pathname.startsWith('/careers') || pathname.startsWith('/apply')) return 'orbits';
  if (pathname.startsWith('/activities') || pathname.startsWith('/contact')) return 'waves';
  return 'network';
}

export function SiteBackground({ variant }: { variant: BackdropVariant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    const start = performance.now();
    const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999 };

    /* ── Motif state ── */
    type Node = { x: number; y: number; vx: number; vy: number; r: number };
    let nodes: Node[] = [];
    type Signal = { a: number; b: number; t: number; speed: number; col: number[] };
    let signals: Signal[] = [];

    type Trace = { pts: [number, number][]; len: number };
    let traces: Trace[] = [];
    type Packet = { trace: number; d: number; speed: number; col: number[] };
    let packets: Packet[] = [];

    type Mote = { x: number; y: number; vy: number; r: number; a: number };
    let motes: Mote[] = [];

    const seed = () => {
      const area = w * h;
      if (variant === 'network') {
        const n = Math.round(Math.min(120, area / 15000));
        nodes = Array.from({ length: n }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.6 + 0.9,
        }));
        signals = [];
      }
      if (variant === 'circuit') {
        const G = 44;
        traces = [];
        const count = Math.round(Math.min(46, area / 30000));
        for (let i = 0; i < count; i++) {
          let x = Math.round((Math.random() * w) / G) * G;
          let y = Math.round((Math.random() * h) / G) * G;
          const pts: [number, number][] = [[x, y]];
          let dir = Math.random() < 0.5 ? 0 : 1; // 0 = horizontal, 1 = vertical
          const steps = 3 + ((Math.random() * 4) | 0);
          for (let s = 0; s < steps; s++) {
            const len = G * (2 + ((Math.random() * 5) | 0)) * (Math.random() < 0.5 ? -1 : 1);
            if (dir === 0) x += len;
            else y += len;
            pts.push([x, y]);
            dir = 1 - dir;
          }
          let L = 0;
          for (let k = 1; k < pts.length; k++) L += Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]);
          traces.push({ pts, len: L });
        }
        packets = Array.from({ length: Math.round(count * 0.7) }, () => newPacket());
      }
      if (variant === 'orbits' || variant === 'waves') {
        const n = Math.round(Math.min(70, area / 22000));
        motes = Array.from({ length: n }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: 0.12 + Math.random() * 0.35,
          r: Math.random() * 1.5 + 0.4,
          a: Math.random() * 0.5 + 0.15,
        }));
      }
    };

    const pickCol = () => {
      const r = Math.random();
      return r < 0.6 ? BLUE : r < 0.88 ? TEAL : AMBER;
    };
    const newPacket = (): Packet => ({
      trace: (Math.random() * traces.length) | 0,
      d: 0,
      speed: 0.7 + Math.random() * 1.3,
      col: pickCol(),
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    /* ── Shared base: aurora + dot grid + spotlight ── */
    const drawBase = (t: number, scroll: number) => {
      ctx.clearRect(0, 0, w, h);

      const blobs: [number, number, number, number[], number][] = [
        [0.15 + Math.sin(t * 0.00007) * 0.08, 0.2 + Math.cos(t * 0.00005) * 0.1, 0.55, BLUE, 0.13],
        [0.85 + Math.cos(t * 0.00006) * 0.07, 0.75 + Math.sin(t * 0.00008) * 0.08, 0.6, [15, 94, 131], 0.12],
        [0.6 + Math.sin(t * 0.00004 + 2) * 0.12, 0.1 + Math.cos(t * 0.00006 + 1) * 0.06, 0.4, TEAL, 0.05],
      ];
      for (const [fx, fy, fr, c, a] of blobs) {
        const x = fx * w;
        const y = fy * h - (scroll * 0.05) % h;
        const r = fr * Math.max(w, h);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(c, a));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Dot grid that scrolls gently with the page (parallax)
      const S = 32;
      const offY = -((scroll * 0.25) % S);
      mouse.sx += (mouse.x - mouse.sx) * 0.12;
      mouse.sy += (mouse.y - mouse.sy) * 0.12;
      for (let y = offY; y < h + S; y += S) {
        for (let x = 0; x < w + S; x += S) {
          const dx = x - mouse.sx;
          const dy = y - mouse.sy;
          const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 220);
          ctx.fillStyle = rgba(SOFT, 0.07 + near * 0.35);
          ctx.fillRect(x - 0.6, y - 0.6, 1.2 + near * 0.8, 1.2 + near * 0.8);
        }
      }
    };

    /* ── Motifs ── */
    const drawNetwork = (t: number) => {
      const maxD = w < 700 ? 110 : 150;
      for (const n of nodes) {
        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -30) n.x = w + 30;
          if (n.x > w + 30) n.x = -30;
          if (n.y < -30) n.y = h + 30;
          if (n.y > h + 30) n.y = -30;
        }
      }
      const near: [number, number][] = [];
      ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxD) {
            near.push([i, j]);
            ctx.strokeStyle = rgba(BLUE, (1 - d / maxD) * 0.4);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      // Signals hop along live links
      if (!reduced && near.length && signals.length < 14 && Math.random() < 0.06) {
        const [a, b] = near[(Math.random() * near.length) | 0];
        signals.push({ a, b, t: 0, speed: 0.008 + Math.random() * 0.01, col: pickCol() });
      }
      for (let i = signals.length - 1; i >= 0; i--) {
        const s = signals[i];
        s.t += reduced ? 0 : s.speed;
        if (s.t >= 1) {
          signals.splice(i, 1);
          continue;
        }
        const A = nodes[s.a];
        const B = nodes[s.b];
        const x = A.x + (B.x - A.x) * s.t;
        const y = A.y + (B.y - A.y) * s.t;
        glowDot(x, y, 8, s.col, 0.85);
      }
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const beat = 0.5 + 0.5 * Math.sin(t * 0.0018 + i);
        ctx.fillStyle = rgba(SOFT, 0.5 + beat * 0.4);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, TAU);
        ctx.fill();
      }
    };

    const pointOnTrace = (tr: Trace, d: number): [number, number] => {
      let left = d;
      for (let k = 1; k < tr.pts.length; k++) {
        const [x0, y0] = tr.pts[k - 1];
        const [x1, y1] = tr.pts[k];
        const seg = Math.abs(x1 - x0) + Math.abs(y1 - y0);
        if (left <= seg) {
          const f = seg ? left / seg : 0;
          return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
        }
        left -= seg;
      }
      return tr.pts[tr.pts.length - 1];
    };

    const drawCircuit = () => {
      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';
      for (const tr of traces) {
        ctx.strokeStyle = rgba(BLUE, 0.17);
        ctx.beginPath();
        ctx.moveTo(tr.pts[0][0], tr.pts[0][1]);
        for (let k = 1; k < tr.pts.length; k++) ctx.lineTo(tr.pts[k][0], tr.pts[k][1]);
        ctx.stroke();
        for (const end of [tr.pts[0], tr.pts[tr.pts.length - 1]]) {
          ctx.strokeStyle = rgba(SOFT, 0.28);
          ctx.beginPath();
          ctx.arc(end[0], end[1], 2.6, 0, TAU);
          ctx.stroke();
        }
      }
      for (let i = 0; i < packets.length; i++) {
        const p = packets[i];
        const tr = traces[p.trace];
        if (!tr) continue;
        if (!reduced) p.d += p.speed;
        if (p.d > tr.len) {
          packets[i] = newPacket();
          continue;
        }
        // Lit tail behind the packet
        const tail = 70;
        ctx.lineWidth = 1.6;
        for (let s = 0; s < 8; s++) {
          const d0 = Math.max(0, p.d - (tail * (s + 1)) / 8);
          const d1 = Math.max(0, p.d - (tail * s) / 8);
          const [x0, y0] = pointOnTrace(tr, d0);
          const [x1, y1] = pointOnTrace(tr, d1);
          ctx.strokeStyle = rgba(p.col, 0.5 * (1 - s / 8));
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        const [x, y] = pointOnTrace(tr, p.d);
        glowDot(x, y, 9, p.col, 0.9);
      }
    };

    const drawWaves = (t: number) => {
      const bands: [number, number, number, number[]][] = [
        [0.3, 60, 0.0005, BLUE],
        [0.72, 80, 0.00038, [15, 94, 131]],
      ];
      for (const [fy, amp, speed, col] of bands) {
        for (let l = 0; l < 9; l++) {
          ctx.strokeStyle = rgba(l % 4 === 0 ? TEAL : col, 0.09 + (l / 9) * 0.2);
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let x = -10; x <= w + 10; x += 12) {
            const y =
              fy * h +
              Math.sin(x * 0.0032 + t * speed + l * 0.32) * amp +
              Math.sin(x * 0.0081 - t * speed * 1.4 + l * 0.6) * amp * 0.35 +
              l * 9;
            if (x === -10) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      drawMotes(-1);
    };

    const drawOrbits = (t: number) => {
      const cx = w * 0.78;
      const cy = h * 0.42;
      const base = Math.min(w, h) * 0.22;
      for (let i = 0; i < 5; i++) {
        const rx = base * (1 + i * 0.42);
        const ry = rx * 0.34;
        const rot = -0.35 + i * 0.07;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.strokeStyle = rgba(BLUE, 0.28 - i * 0.03);
        ctx.setLineDash(i % 2 ? [2, 8] : []);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        const a = t * (0.00022 - i * 0.00003) + i * 1.3;
        glowDot(Math.cos(a) * rx, Math.sin(a) * ry, 9, i === 2 ? AMBER : i % 2 ? TEAL : BLUE, 0.85);
        ctx.restore();
      }
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 0.7);
      core.addColorStop(0, rgba(BLUE, 0.22));
      core.addColorStop(1, rgba(BLUE, 0));
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, base * 0.7, 0, TAU);
      ctx.fill();
      drawMotes(-1);
    };

    const drawMotes = (dir: number) => {
      for (const m of motes) {
        if (!reduced) {
          m.y += m.vy * dir;
          if (m.y < -10) {
            m.y = h + 10;
            m.x = Math.random() * w;
          }
        }
        ctx.fillStyle = rgba(SOFT, m.a);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, TAU);
        ctx.fill();
      }
    };

    const glowDot = (x: number, y: number, r: number, col: number[], a: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(col, a));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, TAU);
      ctx.fill();
    };

    const draw = (now: number) => {
      const t = now - start;
      drawBase(t, window.scrollY);
      if (variant === 'network') drawNetwork(t);
      else if (variant === 'circuit') drawCircuit();
      else if (variant === 'waves') drawWaves(t);
      else drawOrbits(t);
    };

    const loop = (now: number) => {
      draw(now);
      if (running) raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (running || reduced || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    draw(performance.now());
    play();

    const onResize = () => {
      resize();
      if (!running) draw(performance.now());
    };
    const onVis = () => (document.hidden ? pause() : play());
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      pause();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
    };
  }, [variant]);

  return (
    <Box aria-hidden="true" sx={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <Box component="canvas" ref={canvasRef} sx={{ display: 'block' }} />
      {/* Soft vignette keeps text contrast high at the edges */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(5,39,55,.42) 100%)',
        }}
      />
    </Box>
  );
}
