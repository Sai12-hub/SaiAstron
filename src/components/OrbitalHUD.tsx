import type { ReactNode } from 'react';

/**
 * OrbitalHUD — precision orbital rings rendered as crisp SVG.
 * Concentric layers turn independently (clockwise / counter-clockwise) with
 * eased speeds: tick-mark dial, segmented arcs, node ring, energy arc with a
 * travelling trail, and a fine inner ring with degree indicators.
 *
 * `assemble` draws every ring in progressively (used by the intro and on
 * first view of the hero). Children render in the centre (core / logo).
 */
const C = 200; // centre of the 400×400 viewBox

function arc(r: number, a0: number, a1: number) {
  const p = (a: number) => [C + r * Math.cos(((a - 90) * Math.PI) / 180), C + r * Math.sin(((a - 90) * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

const TICKS = Array.from({ length: 120 }, (_, i) => i * 3);
const NODES = [20, 110, 200, 290];
const LABELS = ['000', '090', '180', '270'];

export function OrbitalHUD({ className = '', assemble = false, children, label = 'AstronUp orbital system' }: { className?: string; assemble?: boolean; children?: ReactNode; label?: string }) {
  return (
    <div className={`hud${assemble ? ' hud-assemble' : ''} ${className}`} role="img" aria-label={label}>
      <svg className="hud-svg" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="hud-energy" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1786B4" stopOpacity="0" />
            <stop offset=".55" stopColor="#4FB3DA" />
            <stop offset="1" stopColor="#E1F2FA" />
          </linearGradient>
          <radialGradient id="hud-core" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#4FB3DA" stopOpacity=".35" />
            <stop offset=".6" stopColor="#1786B4" stopOpacity=".08" />
            <stop offset="1" stopColor="#0A3C55" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={C} cy={C} r={120} fill="url(#hud-core)" className="hud-glow" />

        {/* 1 · outer dial with precision ticks (slow clockwise) */}
        <g className="hud-ring hud-r1">
          <circle cx={C} cy={C} r={188} className="hud-line faint" pathLength={1} />
          {TICKS.map((a) => {
            const major = a % 30 === 0;
            const r0 = major ? 176 : 181;
            const rad = ((a - 90) * Math.PI) / 180;
            return <line key={a} x1={C + r0 * Math.cos(rad)} y1={C + r0 * Math.sin(rad)} x2={C + 186 * Math.cos(rad)} y2={C + 186 * Math.sin(rad)} className={major ? 'hud-tick major' : 'hud-tick'} />;
          })}
        </g>

        {/* 2 · segmented arcs (counter-clockwise) */}
        <g className="hud-ring hud-r2">
          <path d={arc(160, 8, 112)} className="hud-seg" pathLength={1} />
          <path d={arc(160, 128, 232)} className="hud-seg" pathLength={1} />
          <path d={arc(160, 248, 352)} className="hud-seg" pathLength={1} />
          <path d={arc(152, 30, 70)} className="hud-seg thin" pathLength={1} />
          <path d={arc(152, 200, 250)} className="hud-seg thin" pathLength={1} />
        </g>

        {/* 3 · node ring (clockwise, faster) */}
        <g className="hud-ring hud-r3">
          <circle cx={C} cy={C} r={132} className="hud-line dashed" pathLength={1} />
          {NODES.map((a) => {
            const rad = ((a - 90) * Math.PI) / 180;
            return (
              <g key={a} className="hud-node">
                <circle cx={C + 132 * Math.cos(rad)} cy={C + 132 * Math.sin(rad)} r={7} className="hud-node-halo" />
                <circle cx={C + 132 * Math.cos(rad)} cy={C + 132 * Math.sin(rad)} r={3.2} className="hud-node-dot" />
              </g>
            );
          })}
        </g>

        {/* 4 · energy arc with travelling trail (counter-clockwise) */}
        <g className="hud-ring hud-r4">
          <circle cx={C} cy={C} r={108} className="hud-line faint" pathLength={1} />
          <path d={arc(108, 200, 330)} className="hud-energy" pathLength={1} />
          <circle cx={C} cy={C} r={108} className="hud-trail" pathLength={100} />
        </g>

        {/* 5 · fine inner ring with indicators (slow clockwise) */}
        <g className="hud-ring hud-r5">
          <circle cx={C} cy={C} r={86} className="hud-line" pathLength={1} />
          {LABELS.map((t, i) => {
            const a = i * 90;
            const rad = ((a - 90) * Math.PI) / 180;
            return <text key={t} x={C + 74 * Math.cos(rad)} y={C + 74 * Math.sin(rad) + 3} className="hud-label" textAnchor="middle">{t}</text>;
          })}
        </g>
      </svg>
      {children && <div className="hud-center">{children}</div>}
    </div>
  );
}
