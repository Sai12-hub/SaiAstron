import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';

/**
 * EarthNetworkBackground — decorative, video-like hero backdrop.
 *
 * A slowly rotating dotted globe with a living "neural" network on its surface:
 * links draw themselves along lifted great-circle arcs, data pulses travel
 * along them, then fade and are replaced. Behind it, a soft plexus of drifting
 * particles connects across the whole hero.
 *
 * Pure canvas, no assets. Pauses when off-screen or when the tab is hidden,
 * caps device pixel ratio at 2, and renders a single still frame when the user
 * prefers reduced motion.
 */

type V3 = [number, number, number];

interface Link {
  a: number;
  b: number;
  born: number;
  life: number; // ms
  hue: 'blue' | 'teal' | 'amber';
  pulses: number[]; // phase offsets 0..1
}

const COLORS = {
  blue: [23, 134, 180],
  soft: [38, 156, 204],
  teal: [34, 143, 188],
  amber: [255, 176, 72],
} as const;

const rgba = (c: readonly number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function fibonacciSphere(n: number): V3[] {
  const pts: V3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = g * i;
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  return pts;
}

function randomOnSphere(): V3 {
  const u = Math.random() * 2 - 1;
  const t = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  return [r * Math.cos(t), u, r * Math.sin(t)];
}


/* Simplified continent outlines as [lon, lat] rings. Coarse on purpose:
   they only decide which globe dots light up as land. */
const LAND: [number, number][][] = [
  // North America
  [[-168,66],[-162,70],[-140,70],[-125,70],[-95,72],[-80,73],[-62,66],[-55,52],[-66,45],[-70,42],[-76,35],[-81,31],[-80,25],[-82,28],[-84,30],[-90,29],[-97,27],[-97,21],[-92,18],[-87,21],[-88,16],[-83,10],[-79,8],[-81,8],[-86,12],[-92,14],[-97,16],[-105,20],[-110,24],[-112,30],[-115,30],[-117,33],[-121,35],[-124,40],[-124,47],[-130,55],[-140,60],[-152,58],[-165,60]],
  // Greenland
  [[-55,60],[-44,60],[-20,70],[-20,80],[-40,83],[-65,80],[-58,75],[-55,68]],
  // South America
  [[-80,9],[-75,11],[-62,11],[-52,5],[-35,-5],[-39,-15],[-48,-25],[-58,-35],[-65,-42],[-68,-52],[-72,-54],[-75,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-78,3]],
  // Europe
  [[-10,36],[-9,43],[-2,44],[-4,48],[2,51],[5,53],[8,57],[5,61],[10,64],[15,69],[25,71],[40,68],[45,66],[60,68],[60,55],[50,47],[40,45],[30,46],[28,41],[23,37],[20,40],[15,45],[18,40],[16,38],[12,44],[8,44],[3,43],[-2,37]],
  // British Isles
  [[-5,50],[1,51],[-2,56],[-5,58],[-6,56]],
  // Africa
  [[-17,15],[-17,21],[-13,28],[-6,36],[10,37],[11,33],[20,31],[32,31],[34,28],[39,18],[43,12],[51,12],[48,5],[40,-3],[40,-15],[35,-24],[33,-28],[28,-34],[20,-35],[18,-30],[12,-17],[13,-6],[9,-1],[9,4],[4,6],[-4,5],[-8,4],[-13,8],[-17,12]],
  // Madagascar
  [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
  // Asia
  [[26,41],[36,36],[35,32],[35,28],[43,13],[52,16],[57,22],[60,25],[67,25],[72,20],[77,8],[80,15],[87,22],[92,22],[98,16],[100,6],[103,1],[105,9],[109,12],[107,21],[118,24],[122,31],[120,37],[126,38],[127,35],[129,42],[135,43],[141,48],[140,54],[135,55],[143,60],[155,59],[163,60],[178,64],[180,69],[160,70],[140,72],[113,76],[100,78],[80,73],[70,73],[60,68],[60,55],[50,47],[48,42],[40,41]],
  // Japan
  [[130,31],[141,36],[142,43],[140,41],[135,34]],
  // Sumatra, Borneo, New Guinea
  [[95,5],[106,-6],[102,-5],[95,2]],
  [[109,1],[117,7],[119,1],[116,-4],[110,-3]],
  [[131,-1],[141,-3],[150,-10],[141,-9],[132,-4]],
  // Australia
  [[114,-22],[122,-18],[130,-12],[137,-12],[136,-15],[141,-11],[145,-15],[153,-25],[150,-37],[144,-38],[138,-35],[131,-31],[115,-34]],
];

function inRing(lon: number, lat: number, ring: [number, number][]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** True when a unit-sphere point falls on land. Sphere uses lon = atan2(-z, x). */
function isLand(p: V3) {
  const lat = (Math.asin(p[1]) * 180) / Math.PI;
  const lon = (Math.atan2(-p[2], p[0]) * 180) / Math.PI;
  return LAND.some((ring) => inRing(lon, lat, ring));
}

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Spherical interpolation between two unit vectors. */
function slerp(a: V3, b: V3, t: number): V3 {
  const d = Math.min(1, Math.max(-1, dot(a, b)));
  const w = Math.acos(d);
  if (w < 1e-4) return a;
  const s = Math.sin(w);
  const k1 = Math.sin((1 - t) * w) / s;
  const k2 = Math.sin(t * w) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

export function EarthNetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let visible = true;

    // Globe data
    const surface = fibonacciSphere(9000).filter(isLand);
    // Neurons sit mostly on land (like cities), a few out at sea.
    const nodes: V3[] = [
      ...Array.from({ length: 40 }, () => surface[(Math.random() * surface.length) | 0]),
      ...Array.from({ length: 8 }, randomOnSphere),
    ];
    const links: Link[] = [];

    // Background particles
    let particles: { x: number; y: number; vx: number; vy: number; r: number }[] = [];

    // Pointer parallax (eased)
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const TILT = 0.36; // radians, around X axis
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);

    /* The globe is centred on the hero's studio card and sized so the card
       sits inside it. Falls back to a fixed placement if the card is absent. */
    const hero = canvas.closest('.studio-hero') ?? canvas.parentElement;
    const layout = () => {
      const isMobile = w < 900;
      const card = hero?.querySelector<HTMLElement>('.studio-main-panel');
      if (card) {
        const c = canvas.getBoundingClientRect();
        const r = card.getBoundingClientRect();
        if (r.width > 0) {
          const cx = r.left - c.left + r.width / 2;
          const cy = r.top - c.top + r.height / 2;
          const R = (Math.hypot(r.width, r.height) / 2) * 1.08;
          return { R, cx, cy, isMobile };
        }
      }
      const R = isMobile ? Math.min(w * 0.55, 300) : Math.min(h * 0.38, w * 0.25, 400);
      const cx = isMobile ? w * 0.5 : w * 0.72;
      const cy = isMobile ? h - R * 0.75 : Math.min(h * 0.5, 470);
      return { R, cx, cy, isMobile };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(Math.min(110, (w * h) / 14000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.2 + 0.4,
      }));
    };

    const spawnLink = (now: number) => {
      for (let tries = 0; tries < 12; tries++) {
        const a = (Math.random() * nodes.length) | 0;
        const b = (Math.random() * nodes.length) | 0;
        if (a === b) continue;
        const d = dot(nodes[a], nodes[b]);
        if (d < -0.1 || d > 0.93) continue; // not antipodal, not too close
        const r = Math.random();
        links.push({
          a,
          b,
          born: now,
          life: 5200 + Math.random() * 4200,
          hue: r < 0.62 ? 'blue' : r < 0.86 ? 'teal' : 'amber',
          pulses: Math.random() < 0.5 ? [0] : [0, 0.5],
        });
        return;
      }
    };

    // Seed the network so the first frame already looks alive.
    const seedNow = performance.now();
    for (let i = 0; i < 22; i++) {
      spawnLink(seedNow - Math.random() * 5000);
    }

    let lastSpawn = 0;
    const start = performance.now();

    const project = (p: V3, rotY: number, R: number, cx: number, cy: number) => {
      const cY = Math.cos(rotY);
      const sY = Math.sin(rotY);
      // rotate around Y
      const x1 = p[0] * cY + p[2] * sY;
      const z1 = -p[0] * sY + p[2] * cY;
      // tilt around X
      const y2 = p[1] * cosT - z1 * sinT;
      const z2 = p[1] * sinT + z1 * cosT;
      const persp = 3.2 / (3.2 - z2);
      return { x: cx + x1 * R * persp, y: cy - y2 * R * persp, z: z2, s: persp };
    };

    const draw = (now: number) => {
      const t = now - start;
      ctx.clearRect(0, 0, w, h);

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      const { R, cx: baseCx, cy: baseCy, isMobile } = layout();
      const cx = baseCx + pointer.x * 5;
      const cy = baseCy + pointer.y * 4;
      // Start with India / Asia facing the viewer, then spin eastward.
      const rotY = -2.97 + t * 0.000085 + pointer.x * 0.12;

      /* ── 1. Background plexus ── */
      const maxD = isMobile ? 95 : 135;
      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = w + 20;
          if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20;
          if (p.y > h + 20) p.y = -20;
        }
      }
      ctx.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxD * maxD) {
            const al = (1 - Math.sqrt(d2) / maxD) * 0.13;
            ctx.strokeStyle = rgba(COLORS.blue, al);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const p of particles) {
        ctx.fillStyle = rgba(COLORS.soft, 0.35);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ── 2. Atmosphere glow ── */
      const glow = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.45);
      glow.addColorStop(0, 'rgba(23,134,180,0.16)');
      glow.addColorStop(0.35, 'rgba(15,94,131,0.07)');
      glow.addColorStop(1, 'rgba(15,94,131,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Globe body — dark sphere with a lit rim so the back stays hidden
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, 'rgba(40,24,18,0.55)');
      body.addColorStop(0.7, 'rgba(5,39,55,0.75)');
      body.addColorStop(1, 'rgba(5,39,55,0.85)');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(38,156,204,0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      /* ── 3. Graticule (meridians + parallels) ── */
      ctx.lineWidth = 0.7;
      const drawPath = (pts: V3[]) => {
        let started = false;
        ctx.beginPath();
        for (const p of pts) {
          const q = project(p, rotY, R, cx, cy);
          if (q.z > 0) {
            if (!started) {
              ctx.moveTo(q.x, q.y);
              started = true;
            } else ctx.lineTo(q.x, q.y);
          } else started = false;
        }
        ctx.stroke();
      };
      ctx.strokeStyle = 'rgba(23,134,180,0.11)';
      for (let m = 0; m < 12; m++) {
        const lon = (m / 12) * Math.PI * 2;
        const pts: V3[] = [];
        for (let k = 0; k <= 48; k++) {
          const lat = -Math.PI / 2 + (k / 48) * Math.PI;
          pts.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
        }
        drawPath(pts);
      }
      for (let pIdx = 1; pIdx < 8; pIdx++) {
        const lat = -Math.PI / 2 + (pIdx / 8) * Math.PI;
        const pts: V3[] = [];
        for (let k = 0; k <= 72; k++) {
          const lon = (k / 72) * Math.PI * 2;
          pts.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
        }
        drawPath(pts);
      }

      /* ── 4. Surface dots, depth-shaded ── */
      for (const p of surface) {
        const q = project(p, rotY, R, cx, cy);
        if (q.z <= 0) continue;
        const a = 0.18 + q.z * 0.62;
        ctx.fillStyle = rgba(COLORS.soft, a);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 0.7 + q.z * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ── 5. Neural links ── */
      if (!reduced && now - lastSpawn > 420 && links.length < 30) {
        spawnLink(now);
        lastSpawn = now;
      }

      const SEG = 40;
      for (let i = links.length - 1; i >= 0; i--) {
        const L = links[i];
        const age = (reduced ? L.life * 0.5 : now - L.born) / L.life;
        if (age >= 1) {
          links.splice(i, 1);
          continue;
        }
        const drawIn = Math.min(1, age / 0.22); // grows over first 22%
        const fade = age > 0.78 ? 1 - (age - 0.78) / 0.22 : 1;
        const col = COLORS[L.hue];
        const A = nodes[L.a];
        const B = nodes[L.b];
        const lift = 0.12 + (1 - dot(A, B)) * 0.16;

        const pts: { x: number; y: number; vis: boolean; z: number }[] = [];
        const upto = Math.max(1, Math.round(SEG * drawIn));
        for (let k = 0; k <= upto; k++) {
          const u = k / SEG;
          const s = slerp(A, B, u);
          const hgt = 1 + Math.sin(Math.PI * u) * lift;
          const q = project([s[0] * hgt, s[1] * hgt, s[2] * hgt], rotY, R, cx, cy);
          const dx = q.x - cx;
          const dy = q.y - cy;
          const outside = dx * dx + dy * dy > R * R * 1.002;
          pts.push({ x: q.x, y: q.y, z: q.z, vis: q.z > 0 || outside });
        }

        ctx.lineWidth = 1.1;
        for (let k = 1; k < pts.length; k++) {
          const p0 = pts[k - 1];
          const p1 = pts[k];
          if (!p0.vis || !p1.vis) continue;
          const depth = 0.45 + Math.max(0, (p0.z + 1) / 2) * 0.55;
          ctx.strokeStyle = rgba(col, 0.75 * fade * depth);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        // Travelling pulses once the link is fully drawn
        if (drawIn >= 1) {
          for (const off of L.pulses) {
            const ph = ((now - L.born) / 1600 + off) % 1;
            const idx = ph * SEG;
            const k = Math.floor(idx);
            const p0 = pts[k];
            const p1 = pts[Math.min(k + 1, pts.length - 1)];
            if (!p0 || !p0.vis) continue;
            const f = idx - k;
            const x = p0.x + (p1.x - p0.x) * f;
            const y = p0.y + (p1.y - p0.y) * f;
            const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
            g.addColorStop(0, rgba(col, 0.9 * fade));
            g.addColorStop(1, rgba(col, 0));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${0.9 * fade})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      /* ── 6. Nodes (cities / neurons) ── */
      for (let i = 0; i < nodes.length; i++) {
        const q = project(nodes[i], rotY, R, cx, cy);
        if (q.z <= 0.02) continue;
        const beat = 0.5 + 0.5 * Math.sin(t * 0.002 + i * 1.7);
        const a = 0.35 + q.z * 0.6;
        const rr = 6 + beat * 5;
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr);
        g.addColorStop(0, rgba(COLORS.blue, 0.5 * a));
        g.addColorStop(1, rgba(COLORS.blue, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(q.x, q.y, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba([216, 239, 249], a);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 1.6 + q.z * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ── 7. Orbit ring ── */
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32);
      ctx.strokeStyle = 'rgba(23,134,180,0.14)';
      ctx.setLineDash([2, 7]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.32, R * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const oa = t * 0.00035;
      const ox = Math.cos(oa) * R * 1.32;
      const oy = Math.sin(oa) * R * 0.36;
      if (oy > 0 || ox * ox / (R * R) > 1) {
        const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, 10);
        og.addColorStop(0, 'rgba(255,176,72,0.9)');
        og.addColorStop(1, 'rgba(255,176,72,0)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(ox, oy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = (now: number) => {
      draw(now);
      if (running) raf = requestAnimationFrame(loop);
    };

    const play = () => {
      if (running || reduced || !visible || document.hidden) return;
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

    const ro = new ResizeObserver(() => {
      resize();
      if (!running) draw(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else pause();
    });
    io.observe(canvas);

    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener('visibilitychange', onVis);

    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <Box
      aria-hidden="true"
      sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
    >
      <Box component="canvas" ref={canvasRef} sx={{ width: '100%', height: '100%', display: 'block' }} />
      {/* Readability veil: keeps the headline side calm and blends edges */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: {
            xs: 'linear-gradient(180deg, rgba(5,39,55,.82) 0%, rgba(5,39,55,.55) 55%, rgba(5,39,55,.2) 100%)',
            md: 'linear-gradient(90deg, rgba(5,39,55,.78) 0%, rgba(5,39,55,.45) 38%, rgba(5,39,55,0) 62%), linear-gradient(180deg, rgba(5,39,55,0) 75%, rgba(5,39,55,.6) 100%)',
          },
        }}
      />
    </Box>
  );
}
