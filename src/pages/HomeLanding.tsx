/**
 * HomeLanding — AstronUp public homepage, rebuilt on the "edge" design
 * system (src/styles/gcore.css): dark hero with an animated circuit, a light
 * intro with tabbed copy and pill marquees, a dark bento of capabilities, a
 * rotating globe with live counters, an interactive project planner, industry
 * cards, testimonials, engagement models, FAQ, a horizon-glow contact banner
 * and "explore more" cards. All copy is Astron's own.
 */
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import PhoneAndroidRoundedIcon from '@mui/icons-material/PhoneAndroidRounded';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';
import CloudRoundedIcon from '@mui/icons-material/CloudRounded';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import HexagonOutlinedIcon from '@mui/icons-material/HexagonOutlined';
import NotesRoundedIcon from '@mui/icons-material/NotesRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';

import { useGetSettingsQuery } from '../server/client';
import { AstronLogo } from '../components/AstronLogo';
import { NeuralEarth } from '../components/NeuralEarth';
import { OrbitalHUD } from '../components/OrbitalHUD';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { IntelligenceEngine } from '../components/IntelligenceEngine';
import { CountUp } from '../components/public/PublicPageComponents';
import { useGxReveal } from '../components/gcore/useGxReveal';

/* ── Content ───────────────────────────────────────────────── */

const INTRO = {
  what: {
    title: 'Astron turns ideas into reliable web, mobile and cloud products — designed, engineered and launched by one team.',
    desc: 'We combine creativity, technology and business thinking, so every screen and feature starts from a clear user or business requirement.',
    lead: 'Think higher with AstronUp:',
    sub: 'Go further, faster',
  },
  how: {
    title: 'Discovery, design, engineering and cloud operations run as one weekly loop — with a build you can click through every week.',
    desc: 'Fixed scope, a named team you can reach directly, and source code, documentation and infrastructure handed over inside your own accounts.',
    lead: 'From first call:',
    sub: 'to final release',
  },
} as const;

type Pill = [dot: string, mark: string, label: string];
const MARQUEE: Pill[][] = [
  [['orange', '', 'Web development'], ['blue', '⚛', 'React & Next.js'], ['green', 'N', 'Node.js APIs'], ['purple', 'F', 'Figma prototypes'], ['amber', '★', 'Brand systems']],
  [['sky', 'iOS', 'iOS apps'], ['green', 'A', 'Android apps'], ['indigo', '◈', 'Flutter'], ['orange', '', 'Mobile releases'], ['red', 'G', 'Google Ads']],
  [['amber', 'AWS', 'Cloud hosting'], ['teal', '⚡', 'CI / CD pipelines'], ['purple', 'S.', 'SEO & content'], ['blue', '✦', 'Analytics dashboards'], ['red', '▣', 'PostgreSQL']],
];

const PRESETS = [
  { mode: 'web', title: 'Web application', prompt: 'A customer portal where clients log in, track orders and download invoices', color: 'green', Icon: NotesRoundedIcon },
  { mode: 'mobile', title: 'Mobile app', prompt: 'An iOS and Android app for booking appointments with reminders', color: 'yellow', Icon: PhoneAndroidRoundedIcon },
  { mode: 'design', title: 'UI / UX redesign', prompt: 'Redesign our dashboard so new users finish setup without help', color: 'blue', Icon: PaletteRoundedIcon },
  { mode: 'marketing', title: 'Digital marketing', prompt: 'Launch campaign and landing pages for a new SaaS product', color: 'pink', Icon: CampaignRoundedIcon },
] as const;
type Mode = (typeof PRESETS)[number]['mode'];

const PLANS: Record<Mode, { label: string; weeks: string; team: string; deliverables: string[] }> = {
  web: { label: 'Web application · Discovery → Launch', weeks: '6–10 weeks', team: 'PM, designer, 2 engineers', deliverables: ['Clickable prototype', 'Responsive web app', 'Admin & reporting', 'Cloud deployment + CI'] },
  mobile: { label: 'Mobile app · iOS + Android', weeks: '8–12 weeks', team: 'PM, designer, 2 mobile engineers', deliverables: ['One shared codebase', 'Store-ready builds', 'Push notifications', 'Crash & usage analytics'] },
  design: { label: 'UI / UX · Research → Design system', weeks: '3–5 weeks', team: 'Researcher, 2 designers', deliverables: ['User interviews', 'Journey & flow maps', 'High-fidelity screens', 'Documented components'] },
  marketing: { label: 'Digital marketing · Launch campaign', weeks: '4–6 weeks', team: 'Strategist, designer, developer', deliverables: ['Landing pages', 'Campaign creatives', 'Tracking & attribution', 'Weekly performance report'] },
};

const INDUSTRIES = [
  { title: 'Enterprise', items: ['Client and partner portals', 'Workflow and approval tools', 'Legacy platform rebuilds', 'Single sign-on and roles'], visual: 'ui' },
  { title: 'Retail & e-commerce', items: ['Shopping and loyalty apps', 'Payment and checkout flows', 'Inventory and order dashboards'], visual: 'retail' },
  { title: 'Logistics', items: ['Real-time shipment tracking', 'Driver and dispatch apps', 'Route and delivery analytics'], visual: 'map' },
  { title: 'Healthcare', items: ['Appointment booking systems', 'Patient-facing mobile apps', 'Secure records and reminders'], visual: 'pulse' },
  { title: 'Services & hospitality', items: ['Marketing sites with a CMS', 'Reviews and reputation tools', 'Booking and enquiry funnels'], visual: 'stars' },
  { title: 'SaaS & startups', items: ['MVPs that are ready to grow', 'Analytics and usage dashboards', 'Subscription billing', 'Growth experiments'], visual: 'bars' },
] as const;

const TESTIMONIALS = [
  { quote: 'They untangled a platform three teams had been fighting over, then shipped it in a quarter. The handover documentation alone was worth the engagement.', name: 'Ananya Rao', role: 'Head of Product — enterprise client', img: '1573497019940-1c28c88b4f3e' },
  { quote: 'Clear scope, weekly builds we could actually click through, and no surprises on the invoice. That combination is rarer than it should be.', name: 'Rahul Menon', role: 'Founder — SaaS client', img: '1507003211169-0a1dd7228f2d' },
  { quote: 'The mobile app lifted our repeat order rate within two months. They understood our operations before they wrote any code.', name: 'Meera Iyer', role: 'Operations Director — retail client', img: '1472099645785-5658abf4ff4e' },
];

type Billing = 'project' | 'team';
const MODELS = [
  { tier: 'Launch · MVP or website', value: { project: '4–6 weeks', team: '1 squad' }, unit: { project: 'fixed scope', team: '/ month' }, specs: ['Discovery workshop', 'Design + build', 'Cloud deployment', '30-day support window'] },
  { tier: 'Growth · Product build', value: { project: '8–12 weeks', team: '2 squads' }, unit: { project: 'fixed scope', team: '/ month' }, specs: ['Web + mobile apps', 'Weekly clickable builds', 'Analytics & reporting', '90-day support window'], featured: true },
  { tier: 'Scale · Dedicated team', value: { project: '3+ months', team: 'Custom' }, unit: { project: 'roadmap', team: 'team size' }, specs: ['Named long-term team', 'Roadmap & releases', 'Cloud operations', 'Priority support'] },
];

const FAQ = [
  ['What does Astron build?', 'Web applications, mobile apps for iOS and Android, UI / UX design, cloud solutions, custom business software and digital marketing — from the first workshop through launch and support.'],
  ['How do you estimate a project?', 'We start with a short discovery call, agree what success looks like, then send a fixed scope and timeline. The estimate you approve is the one we hold to.'],
  ['Will I own the source code?', 'Yes. Source code, documentation and infrastructure are handed over inside your own accounts at the end of every engagement.'],
  ['How will I see progress?', 'You get a named team you can reach directly and a weekly build you can click through, so you can review and give feedback as the product takes shape.'],
  ['Do you support products after launch?', 'Every engagement includes a post-launch support window agreed up front. For ongoing work we can set up a dedicated team on a monthly basis.'],
] as const;

const MORE = [
  { title: 'About Astron', copy: 'Who we are, how we think and the principles behind every engagement.', to: '/about', Icon: InfoOutlinedIcon },
  { title: 'Services', copy: 'Web, mobile, design, cloud, software and marketing — in detail.', to: '/services', Icon: WidgetsOutlinedIcon },
  { title: 'Activities', copy: 'Events, workshops and life inside the Astron studio.', to: '/activities', Icon: EventOutlinedIcon },
  { title: 'Careers', copy: 'Open roles for engineers, designers and marketers who want to grow.', to: '/careers', Icon: WorkOutlineRoundedIcon },
  { title: 'Life at Astron', copy: 'How our teams work, learn and celebrate together.', to: '/careers/life-at-astron', Icon: FavoriteBorderRoundedIcon },
  { title: 'Your Thoughts', copy: 'Share a project idea or a question — we reply within one working day.', to: '/our-thoughts', Icon: ForumOutlinedIcon },
];

/* ── Small helpers ─────────────────────────────────────────── */

function Badge({ icon, children, light = false }: { icon: ReactNode; children: ReactNode; light?: boolean }) {
  return (
    <div className={`gx-badge${light ? ' light' : ''}`}>
      <span className="gx-badge-icon">{icon}</span>
      <span>{children}</span>
    </div>
  );
}

function PillRow({ pills, className }: { pills: Pill[]; className: string }) {
  const all = [...pills, ...pills];
  return (
    <div className={`gx-marquee-row ${className}`}>
      <div className="gx-marquee-track">
        {all.map(([dot, mark, label], i) => (
          <span className="gx-cap" key={i} aria-hidden={i >= pills.length}>
            <span className={`gx-dot ${dot}`}>{mark}</span>{label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Page ──────────────────────────────────────────────────── */

export function HomeLanding() {
  useGxReveal();
  const counters = useGetSettingsQuery().data?.counters ?? [];

  const [tab, setTab] = useState<keyof typeof INTRO>('what');
  const intro = INTRO[tab];

  const [mode, setMode] = useState<Mode>('web');
  const [prompt, setPrompt] = useState<string>(PRESETS[0].prompt);
  const [brief, setBrief] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const timer = useRef<number | undefined>(undefined);

  const [billing, setBilling] = useState<Billing>('project');
  const [openFaq, setOpenFaq] = useState(0);

  const runPlan = (nextMode: Mode, text: string) => {
    const plan = PLANS[nextMode];
    const reply = `Here is a first outline for “${text}”: a ${plan.weeks} engagement with ${plan.team}. We would start with a discovery workshop, agree the scope in writing, then ship a clickable build every week until launch.`;
    setMode(nextMode);
    setBrief(text);
    window.clearInterval(timer.current);
    let i = 0;
    setTyped('');
    timer.current = window.setInterval(() => {
      i += 4;
      setTyped(reply.slice(0, i));
      if (i >= reply.length) window.clearInterval(timer.current);
    }, 18);
  };
  useEffect(() => () => window.clearInterval(timer.current), []);

  const onPlan = (event: FormEvent) => {
    event.preventDefault();
    const value = prompt.trim();
    if (value) runPlan(mode, value);
  };

  const plan = PLANS[mode];
  /* Only the counters the admin publishes in Settings — nothing invented. */
  const metrics = counters.slice(0, 4);

  /* Subtle cursor parallax on the hero (desktop only) */
  const [heroTilt, setHeroTilt] = useState<CSSProperties>({});
  const onHeroMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    setHeroTilt({ '--hx': x.toFixed(3), '--hy': y.toFixed(3) } as CSSProperties);
  };

  return (
    <div className="gx-page">
      {/* ═══════════ 1 · HERO ═══════════ */}
      <section className="gx-hero ax-hero" id="hero" onPointerMove={onHeroMove} style={heroTilt}>
        <div className="ax-hero-spot" aria-hidden="true" />
        <div className="gx-hero-grid" aria-hidden="true" />
        <div className="ax-hero-horizon" aria-hidden="true">
          <NeuralEarth variant="hero" label="Neural-network Earth connecting AstronUp teams and clients" />
        </div>
        <div className="gx-container ax-hero-layout">
          <div className="ax-hero-copy">
            <div className="gx-reveal"><Badge icon={<BoltRoundedIcon sx={{ fontSize: 14 }} />}>Software studio · Bengaluru</Badge></div>
            <h1 className="gx-hero-title ax-hero-title gx-reveal">
              <span className="ax-line"><span>Turning ideas into</span></span>
              <span className="ax-line"><span><em>digital experiences</em></span></span>
            </h1>
            <p className="gx-hero-sub gx-reveal">
              At Astron, we combine creativity, technology and business thinking to create modern web,
              mobile and cloud products that are practical, reliable and ready to grow.
            </p>
            <div className="gx-hero-ctas gx-reveal">
              <Link to="/contact" className="gx-btn-primary ax-btn">Start a project <ArrowForwardRoundedIcon className="ax-btn-arrow" /></Link>
              <Link to="/services" className="gx-btn-secondary ax-btn">Explore services <ArrowForwardRoundedIcon className="ax-btn-arrow" /></Link>
            </div>
            <ul className="ax-hero-caps gx-reveal" aria-label="What we build">
              <li><CodeRoundedIcon /> Web</li><li><PhoneAndroidRoundedIcon /> Mobile</li><li><CloudRoundedIcon /> Cloud</li><li><PaletteRoundedIcon /> UI / UX</li><li><CampaignRoundedIcon /> Marketing</li>
            </ul>
          </div>
          <div className="ax-hero-visual gx-reveal" aria-hidden="true">
            <OrbitalHUD assemble label="">
              <div className="ax-hero-core"><AstronLogo size={96} /></div>
            </OrbitalHUD>
            <span className="ax-float f1"><CodeRoundedIcon /> Web apps</span>
            <span className="ax-float f2"><PhoneAndroidRoundedIcon /> Mobile</span>
            <span className="ax-float f3"><CloudRoundedIcon /> Cloud</span>
          </div>
        </div>
      </section>

      {/* ═══════════ 2 · LIGHT INTRO ═══════════ */}
      <section className="gx-light" id="overview">
        <div className="gx-container">
          <div className="gx-seg gx-reveal" role="tablist" aria-label="Overview">
            <button type="button" role="tab" aria-selected={tab === 'what'} className={tab === 'what' ? 'active' : ''} onClick={() => setTab('what')}>
              <HelpOutlineRoundedIcon sx={{ fontSize: 15 }} /> What we do?
            </button>
            <button type="button" role="tab" aria-selected={tab === 'how'} className={tab === 'how' ? 'active' : ''} onClick={() => setTab('how')}>
              How we work?
            </button>
          </div>

          <h2 className="gx-h2-dark gx-reveal">Build smarter products<br />and launch them faster.</h2>

          <div className="gx-intro-bento gx-reveal" data-ax="zoom">
            <IntelligenceEngine lead={intro.lead} sub={intro.sub} />

            <div className="gx-intro-copy">
              <div className="gx-intro-text">
                <div className="gx-fade" key={tab}>
                  <h3>{intro.title}</h3>
                  <p>{intro.desc}</p>
                </div>
              </div>
              <div className="gx-marquee" aria-label="Capabilities and technologies">
                <PillRow pills={MARQUEE[0]} className="left" />
                <PillRow pills={MARQUEE[1]} className="right" />
                <PillRow pills={MARQUEE[2]} className="left slow" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ 3 · DARK BENTO ═══════════ */}
      <section className="gx-dark" id="capabilities">
        <span className="ax-bgword" aria-hidden="true">CAPABILITY</span>
        <div className="gx-container" style={{ position: 'relative' }}>
          <div className="gx-head-center gx-reveal">
            <Badge icon={<HexagonOutlinedIcon sx={{ fontSize: 14 }} />}>What we do</Badge>
            <h2 className="gx-h2-light">Unleash your product&apos;s<br />full <span className="gx-muted">potential</span></h2>
          </div>

          <div className="gx-bento">
            <Link to="/services" className="gx-card gx-span-7 gx-reveal" data-ax="panel">
              <div className="gx-card-copy">
                <h3>Web development</h3>
                <p>Responsive, fast and scalable websites and web apps engineered to present your brand professionally and <strong>convert visitors into customers</strong>.</p>
                <span className="gx-card-link">Learn more <span>›</span></span>
              </div>
              <div className="gx-art-globe"><div className="gx-orbit" /><div className="gx-orbit r2" /><div className="gx-mini-globe" /></div>
            </Link>

            <Link to="/services" className="gx-card gx-span-5 gx-reveal" data-ax="panel">
              <div className="gx-art-endpoint">
                <div className="gx-pillar"><PhoneAndroidRoundedIcon /></div>
                <div className="gx-endpoint-core">A</div>
                <div className="gx-pillar right"><PhoneAndroidRoundedIcon /></div>
              </div>
              <div className="gx-card-copy bottom">
                <h3>Mobile applications</h3>
                <p>Native-feeling iOS and Android products built from one codebase, shipped with the release process your team already uses.</p>
              </div>
            </Link>

            <Link to="/services" className="gx-card gx-span-4 gx-reveal" data-ax="panel">
              <div className="gx-card-copy">
                <h3>UI / UX design</h3>
                <p>Clean interfaces and intuitive journeys designed around real user behaviour and tested with real people.</p>
              </div>
              <div className="gx-art-radar">
                <div className="gx-radar-ring" /><div className="gx-radar-sweep" /><div className="gx-radar-ring inner" />
                <div className="gx-radar-core"><PaletteRoundedIcon sx={{ fontSize: 20 }} /></div>
              </div>
            </Link>

            <Link to="/services" className="gx-card gx-span-4 gx-reveal" data-ax="panel">
              <div className="gx-card-copy">
                <h3>Cloud solutions</h3>
                <p>Cloud-ready architecture with <strong>reliable access</strong>, sensible running costs and room for future growth.</p>
              </div>
              <div className="gx-art-tiles">
                {Array.from({ length: 10 }).map((_, i) => <div className="gx-tile" key={i} />)}
                <div className="gx-tile active"><LayersRoundedIcon sx={{ fontSize: 20 }} /></div>
                <div className="gx-tile" />
              </div>
            </Link>

            <Link to="/services" className="gx-card gx-span-4 gx-reveal" data-ax="panel">
              <div className="gx-card-copy">
                <h3>Software solutions</h3>
                <p>Practical business applications built around <strong>your processes</strong> and long-term goals — not around a template.</p>
              </div>
              <div className="gx-art-hub">
                <div className="gx-hub-node"><span className="gx-hub-badge">A</span><span>Astron delivery team</span></div>
                <div className="gx-hub-node secondary"><span className="gx-hub-dot" /><span>Your workflows and data</span></div>
              </div>
            </Link>

            <Link to="/services" className="gx-card gx-span-7 gx-reveal" data-ax="panel">
              <div className="gx-card-copy">
                <h3>Digital marketing</h3>
                <p>Measurement-first campaigns, landing experiences and content systems that feed qualified demand into your pipeline.</p>
              </div>
              <div className="gx-art-traces">
                <div className="gx-trace"><span className="gx-packet" /></div>
                <div className="gx-trace"><span className="gx-packet delay" /></div>
                <div className="gx-trace"><span className="gx-packet" /></div>
              </div>
            </Link>

            <Link to="/about" className="gx-card gx-span-5 gx-reveal" data-ax="panel">
              <div className="gx-card-copy">
                <h3>Engineering you can keep</h3>
                <p>Reviewed, tested code — <strong>handed over with the source</strong>, documentation and infrastructure in your accounts.</p>
              </div>
              <div className="gx-art-code">
                <div className="gx-code-chip"><AstronLogo size={34} /><span>ASTRON</span></div>
                <pre className="gx-code"><code>{`const release = await astron.ship({
  scope: 'agreed',
  build: 'weekly',
  handover: 'your-accounts',
}); `}<span className="c">// ✓ on time</span></code></pre>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════ 4 · GLOBE ═══════════ */}
      <section className="gx-network" id="reach">
        <span className="ax-bgword" aria-hidden="true">CONNECTED</span>
        <div className="gx-container" style={{ position: 'relative' }}>
          <div className="gx-head-center gx-reveal" style={{ marginBottom: 0 }}>
            <Badge icon={<PublicRoundedIcon sx={{ fontSize: 14 }} />}>Our reach</Badge>
            <h2 className="gx-h2-light">A truly connected <span className="gx-muted">team</span><br />for fast, reliable <span className="gx-muted">delivery</span></h2>
            <p className="gx-sub">Based in Bengaluru and working with clients across India and around the world — one team, one standard of craft.</p>
          </div>
          <div className="gx-globe-stage gx-reveal" data-ax="zoom">
            <NeuralEarth variant="section" label="Interactive neural-network Earth — drag to rotate" />
            <p className="gx-globe-hint">Drag to rotate the globe</p>
            {metrics.length > 0 && <div className="gx-metrics">
              {metrics.map((m) => (
                <div className="gx-metric" key={m.label}><CountUp className="gx-m-val" value={m.value} /><span className="gx-m-lbl">{m.label}</span></div>
              ))}
            </div>}
          </div>
        </div>
      </section>

      {/* ═══════════ 5 · PROJECT PLANNER ═══════════ */}
      <section className="gx-play" id="planner">
        <div className="gx-container">
          <div className="gx-play-head gx-reveal">
            <div className="gx-chevrons-row">
              <span className="gx-chevrons">›››››</span>
              <h2>Plan your project</h2>
              <span className="gx-chevrons">‹‹‹‹‹</span>
            </div>
            <p>Pick a starting point or describe your idea — get a first outline in seconds.</p>
            <div className="gx-icon-strip" aria-hidden="true">
              {[['#E1F2FA', '#0F5E83', '⚛'], ['#D3ECF7', '#1786B4', 'A'], ['#E1F2FA', '#0A3C55', '✦'], ['#D3ECF7', '#0F5E83', 'F'], ['#E1F2FA', '#1786B4', 'N'], ['#D3ECF7', '#0A3C55', 'iOS'], ['#E1F2FA', '#0F5E83', '⚡'], ['#D3ECF7', '#1786B4', '◈']].map(([bg, fg, t]) => (
                <span key={t} className="gx-m-icon" style={{ background: bg, color: fg, fontSize: t.length > 1 ? 10 : 13 }}>{t}</span>
              ))}
            </div>
          </div>

          <div className="gx-play-card gx-reveal">
            <div className="gx-dome">
              <div className="gx-dome-badge"><BoltRoundedIcon /></div>
              <h3>What are we building?</h3>
            </div>

            <div className="gx-presets">
              {PRESETS.map((p) => (
                <button key={p.mode} type="button" className={`gx-preset${mode === p.mode ? ' active' : ''}`} onClick={() => { setPrompt(p.prompt); runPlan(p.mode, p.prompt); }}>
                  <span className={`gx-preset-icon ${p.color}`}><p.Icon sx={{ fontSize: 17 }} /></span>
                  <div><strong>{p.title}</strong><small>{p.prompt}</small></div>
                </button>
              ))}
            </div>

            {brief && (
              <div className="gx-output" key={`${mode}-${brief}`} aria-live="polite">
                <div className="gx-output-meta">
                  <span className="gx-output-mode">{plan.label}</span>
                  <span className="gx-latency">⏱ {plan.weeks} · {plan.team}</span>
                </div>
                <div className="gx-output-body">
                  <p>{typed}</p>
                  <ul>{plan.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
                  <Link to="/contact" className="gx-output-cta">Send this brief to our team →</Link>
                </div>
              </div>
            )}

            <form className="gx-input-bar" onSubmit={onPlan}>
              <input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe your idea in one sentence…" aria-label="Describe your project" />
              <button type="submit" className="gx-send" aria-label="Get outline"><ArrowUpwardRoundedIcon sx={{ fontSize: 18 }} /></button>
            </form>
            <p className="gx-disclaimer">A quick, indicative outline — your real estimate comes after a free discovery call.</p>
          </div>
        </div>
      </section>

      {/* ═══════════ 6 · INDUSTRIES ═══════════ */}
      <section className="gx-uses" id="industries">
        <div className="gx-container">
          <div className="gx-head-center gx-reveal">
            <Badge light icon={<HexagonOutlinedIcon sx={{ fontSize: 14, color: '#111' }} />}>Built for your industry</Badge>
            <h2 className="gx-h2-dark">A flexible partner<br />for diverse businesses</h2>
          </div>
          <div className="gx-uses-grid">
            {INDUSTRIES.map((ind) => (
              <article className="gx-use gx-reveal" key={ind.title}>
                <div className={`gx-uc ${ind.visual}`}>
                  {ind.visual === 'ui' && <div className="gx-uc-ui"><span className="gx-line gx-w70" /><span className="gx-line gx-w50" /><span className="gx-tag">SSO</span></div>}
                  {ind.visual === 'retail' && <><div className="gx-pay a">CART</div><div className="gx-pay b">PAY ✓</div></>}
                  {ind.visual === 'map' && (
                    <div className="gx-map">
                      <svg className="gx-route" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M18 62 L34 35 L56 25 L62 65 L84 29" /></svg>
                      <span className="gx-pin gx-p1" /><span className="gx-pin gx-p2" /><span className="gx-pin gx-p3" /><span className="gx-pin gx-p4" /><span className="gx-pin gx-p5" />
                    </div>
                  )}
                  {ind.visual === 'pulse' && (
                    <div className="gx-pulse-card">
                      <svg className="gx-ekg" width="90" height="30" viewBox="0 0 90 30"><path d="M0 15 H25 L30 5 L36 25 L42 10 L46 15 H90" /></svg>
                      <div style={{ flex: 1 }}><div className="gx-line gx-w70" style={{ marginBottom: 6 }} /><div className="gx-line gx-w40" /></div>
                    </div>
                  )}
                  {ind.visual === 'stars' && <div className="gx-stars-card"><div className="gx-stars">★★★★★</div><div className="gx-line gx-w60" /><div className="gx-line gx-w40" /></div>}
                  {ind.visual === 'bars' && <div className="gx-bars"><span /><span /><span /><span /><span /><span /></div>}
                </div>
                <h3>{ind.title}</h3>
                <ul>{ind.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ 7 · TESTIMONIALS ═══════════ */}
      <section className="gx-dark" id="clients" style={{ paddingBottom: 40 }}>
        <div className="gx-container">
          <div className="gx-head-center gx-reveal">
            <Badge icon={<ShieldRoundedIcon sx={{ fontSize: 14 }} />}>Client words</Badge>
            <h2 className="gx-h2-light">Trusted by teams<br /><span className="gx-muted">who ship</span></h2>
          </div>
          <div className="gx-quotes">
            {TESTIMONIALS.map((t) => (
              <figure className="gx-quote gx-reveal" key={t.name} style={{ margin: 0 }}>
                <span className="gx-quote-mark" aria-hidden="true">“</span>
                <p>{t.quote}</p>
                <figcaption className="gx-quote-author">
                  <img src={`https://images.unsplash.com/photo-${t.img}?auto=format&fit=crop&w=120&q=80`} alt="" loading="lazy" />
                  <div><strong>{t.name}</strong><small>{t.role}</small></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ 8 · ENGAGEMENT MODELS ═══════════ */}
      <section className="gx-pricing" id="engagement">
        <div className="gx-container">
          <div className="gx-head-center gx-reveal">
            <div className="gx-toggle" role="group" aria-label="Engagement type">
              <button type="button" className={billing === 'project' ? 'active' : ''} onClick={() => setBilling('project')}>Project</button>
              <button type="button" className={billing === 'team' ? 'active' : ''} onClick={() => setBilling('team')}>Dedicated team</button>
            </div>
            <h2 className="gx-h2-light">Choose how we work together <span className="gx-muted">—<br />fixed scope or a dedicated team</span></h2>
          </div>
          <div className="gx-price-grid">
            {MODELS.map((m) => (
              <article className={`gx-price gx-reveal${m.featured ? ' featured' : ''}`} key={m.tier}>
                {m.featured && <span className="gx-price-flag">Most popular</span>}
                <div className="gx-tier">{m.tier}</div>
                <div className="gx-price-amount">
                  <span className="gx-price-val" key={billing}>{m.value[billing]}</span>
                  <span className="gx-price-unit">{m.unit[billing]}</span>
                </div>
                <ul className="gx-spec">{m.specs.map((s) => <li key={s}><span className="gx-spec-ic">✦</span>{s}</li>)}</ul>
                <Link to="/contact" className={`gx-btn-order${m.featured ? ' primary' : ''}`}>Get an estimate</Link>
              </article>
            ))}
          </div>
          <div className="gx-price-foot gx-reveal">
            <p>Every estimate is fixed before work starts — no surprises on the invoice.</p>
            <p>Timelines are typical ranges. Your exact scope, team and timeline are agreed after a free discovery call.</p>
          </div>
        </div>
      </section>

      {/* ═══════════ 9 · FAQ ═══════════ */}
      <section className="gx-faq" id="faq">
        <div className="gx-container">
          <h2 className="gx-h2-light center gx-reveal">Frequently asked questions</h2>
          <div className="gx-faq-list gx-reveal">
            {FAQ.map(([q, a], i) => {
              const open = openFaq === i;
              return (
                <div className={`gx-faq-item${open ? ' open' : ''}`} key={q}>
                  <button type="button" className="gx-faq-trigger" aria-expanded={open} onClick={() => setOpenFaq(open ? -1 : i)}>
                    <span className="gx-faq-chev"><ExpandMoreRoundedIcon sx={{ fontSize: 20 }} /></span>
                    <span>{q}</span>
                  </button>
                  <div className="gx-faq-panel"><div><p>{a}</p></div></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ 10 · CONTACT BANNER ═══════════ */}
      <section className="gx-contact" id="contact">
        <div className="gx-horizon" />
        <div className="gx-container gx-contact-inner gx-reveal">
          <h2>Have an idea worth building?</h2>
          <p>Tell us about it, and we&apos;ll guide you from the first call to the final release. Together we&apos;ll work out the fastest, most reliable way to launch.</p>
          <Link to="/contact" className="gx-btn-expert">Talk to an expert</Link>
        </div>
      </section>

      {/* ═══════════ 11 · EXPLORE MORE ═══════════ */}
      <section className="gx-more">
        <div className="gx-container">
          <h2 className="gx-h2-light center gx-reveal">Explore more of Astron</h2>
          <div className="gx-more-grid">
            {MORE.map(({ title, copy, to, Icon }) => (
              <Link to={to} className="gx-more-card gx-reveal" key={to}>
                <span className="gx-prod-icon"><Icon sx={{ fontSize: 17 }} /></span>
                <h3>{title}</h3>
                <p>{copy}</p>
                <span className="gx-learn">Learn more <span>›</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
