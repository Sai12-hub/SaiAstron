import { useState, type CSSProperties, type PointerEvent } from 'react';
import { AstronLogo } from './AstronLogo';

const NODES = [
  { key: 'innovation', label: 'Innovation', copy: 'Discovery workshops and rapid prototypes that turn fresh ideas into working products.', x: 50, y: 13 },
  { key: 'ai', label: 'Artificial Intelligence', copy: 'Practical AI and automation built into web and mobile products where it adds real value.', x: 87, y: 40 },
  { key: 'engineering', label: 'Engineering Excellence', copy: 'Reviewed, tested code — handed over with documentation and the source in your accounts.', x: 75, y: 85 },
  { key: 'scalable', label: 'Scalable Solutions', copy: 'Cloud-ready architecture that grows with your users without costly rewrites.', x: 25, y: 85 },
  { key: 'transformation', label: 'Digital Transformation', copy: 'Manual processes replaced with connected, cloud-based business tools.', x: 13, y: 40 },
] as const;

const CORE = { x: 50, y: 52 };
/* Outer ring links between neighbouring nodes — the neural network structure. */
const LINKS = NODES.map((_, i) => [i, (i + 1) % NODES.length] as const);

/**
 * The AstronUp Intelligence Engine — the visual for the
 * "Think higher with AstronUp" card: a luminous core inside 3D orbit rings,
 * five capability nodes joined by neural pathways with travelling data
 * particles, a holographic panel describing the focused capability, and a
 * gentle cursor-driven perspective. Hover, tap or keyboard-focus a node.
 */
export function IntelligenceEngine({ lead, sub }: { lead: string; sub: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [tilt, setTilt] = useState<CSSProperties>({});

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ '--ry': `${(x * 9).toFixed(2)}deg`, '--rx': `${(-y * 9).toFixed(2)}deg` } as CSSProperties);
  };

  const node = active === null ? null : NODES[active];

  return (
    <div className="ie-card" onPointerMove={onMove} onPointerLeave={() => { setTilt({}); setActive(null); }} style={tilt}>
      <div className="ie-head">
        <span className="ie-kicker">The AstronUp Intelligence Engine</span>
        <p className="ie-lead">{lead}</p>
        <span className="ie-sub">{sub}</span>
      </div>

      <div className="ie-stage">
        <div className="ie-scene">
          <svg className="ie-net" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="ie-line" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#4FB3DA" stopOpacity=".2" />
                <stop offset=".5" stopColor="#98D5EE" stopOpacity=".85" />
                <stop offset="1" stopColor="#4FB3DA" stopOpacity=".2" />
              </linearGradient>
            </defs>
            {LINKS.map(([a, b]) => (
              <line key={`${a}-${b}`} className={`ie-link-soft${active === a || active === b ? ' on' : ''}`} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} />
            ))}
            {NODES.map((n, i) => (
              <g key={n.key} className={`ie-spoke${active === i ? ' on' : ''}`}>
                <line x1={CORE.x} y1={CORE.y} x2={n.x} y2={n.y} stroke="url(#ie-line)" />
                <circle r="0.9" className="ie-packet">
                  <animateMotion dur={`${2.8 + i * 0.6}s`} repeatCount="indefinite" path={`M${CORE.x} ${CORE.y} L${n.x} ${n.y}`} />
                </circle>
                <circle r="0.7" className="ie-packet back">
                  <animateMotion dur={`${3.6 + i * 0.5}s`} repeatCount="indefinite" path={`M${n.x} ${n.y} L${CORE.x} ${CORE.y}`} />
                </circle>
              </g>
            ))}
          </svg>

          <div className="ie-orbit o1"><i /></div>
          <div className="ie-orbit o2"><i /></div>
          <div className="ie-orbit o3"><i /></div>
          <div className="ie-core">
            <span className="ie-core-glow" />
            <AstronLogo size={50} />
          </div>

          {NODES.map((n, i) => (
            <button
              type="button"
              key={n.key}
              className={`ie-node${active === i ? ' on' : ''}`}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-pressed={active === i}
              aria-controls="ie-holo"
            >
              <span className="ie-node-dot" />
              <span className="ie-node-label">{n.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ie-holo" id="ie-holo" aria-live="polite">
        {node ? (
          <>
            <span className="ie-holo-title">{node.label}</span>
            <span className="ie-holo-copy">{node.copy}</span>
          </>
        ) : (
          <>
            <span className="ie-holo-title">Five capabilities, one team</span>
            <span className="ie-holo-copy">Hover or tap a node to see how each one shapes the products we build.</span>
          </>
        )}
      </div>
    </div>
  );
}
