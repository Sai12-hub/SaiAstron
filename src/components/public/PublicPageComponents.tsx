import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ModuleVisual, type ModuleVariant } from '../ModuleVisual';
import { Box, Button, Container, Grid, Stack, Typography } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import KeyboardDoubleArrowDownRoundedIcon from '@mui/icons-material/KeyboardDoubleArrowDownRounded';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

interface SectionProps {
  children?: ReactNode;
  eyebrow?: string;
  title: React.ReactNode;
  copy?: string;
  reveal?: boolean;
  center?: boolean;
  pad?: 'lg' | 'sm';
}

/* Kicker — letterspaced label with rule */
export function Kicker({ children, noRule = false, sx }: { children: ReactNode; noRule?: boolean; sx?: object }) {
  return (
    <Typography className={`label-kicker ${noRule ? 'no-rule' : ''}`} component="div" sx={{ position: 'relative', zIndex: 1, ...sx }}>
      {children}
    </Typography>
  );
}

interface CallToActionProps {
  dark?: boolean;
  eyebrow?: string;
  title: string;
  copy?: string;
  buttonText: string;
  buttonTo: string;
}

interface PreviewCardProps {
  children?: ReactNode;
  title?: string;
  copy?: string;
}

export function PageTransition({
  children,
  className = '',
}: PageTransitionProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const SELECTOR =
      '[data-reveal], .reveal-item, .reveal-section, .img-reveal, .stagger-grid, .reveal-dir, .title-clip';

    /* Re-scan on every pass — pages that load data asynchronously (RTK Query)
       render their reveal targets AFTER this effect runs, so a one-time
       snapshot would leave those elements invisible forever. */
    const targets = () =>
      Array.from(root.querySelectorAll<HTMLElement>(SELECTOR));

    /* Reduced motion — show everything immediately, no movement. */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets().forEach((section) => section.classList.add('is-visible'));
      return;
    }

    let ticking = false;
    let firstFrame = 0;

    /* Reveal anything that has entered the trigger zone. Elements scrolled
       past quickly are revealed too, so nothing is ever left invisible. */
    const reveal = () => {
      ticking = false;
      const trigger = window.innerHeight * 0.88;

      targets().forEach((section) => {
        if (section.classList.contains('is-visible')) return;

        if (section.getBoundingClientRect().top < trigger) {
          section.classList.add('is-visible');
        }
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(reveal);
    };

    /* Safety net — if rAF is starved (background tab, throttled frame), the
       reveal must still run or content would stay invisible forever. */
    const onScrollSafe = () => {
      onScroll();
      window.setTimeout(reveal, 90);
    };

    /* Newly mounted nodes (async data, admin edits) trigger a reveal pass. */
    const mutation = new MutationObserver(onScroll);
    mutation.observe(root, { childList: true, subtree: true });

    /* Two frames so the initial hidden state paints before items animate in. */
    firstFrame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(reveal);
    });

    window.addEventListener('scroll', onScrollSafe, { passive: true });
    window.addEventListener('resize', onScrollSafe);
    const settleId = window.setTimeout(reveal, 200);

    return () => {
      mutation.disconnect();
      window.cancelAnimationFrame(firstFrame);
      window.clearTimeout(settleId);
      window.removeEventListener('scroll', onScrollSafe);
      window.removeEventListener('resize', onScrollSafe);
    };
  }, [pathname]);

  /* Scroll-driven depth — parallax layers + reference "Element moving Nrem" drift.
     Written to the independent `translate` property so it composes with any
     transform-based reveal on the same element instead of fighting it. */
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]'));
    const drifts = Array.from(root.querySelectorAll<HTMLElement>('[data-drift]'));
    if (!layers.length && !drifts.length) return;

    let ticking = false;

    const apply = () => {
      ticking = false;
      const viewport = window.innerHeight;

      layers.forEach((layer) => {
        const speed = Number(layer.dataset.parallax ?? '0.1') || 0.1;
        const rect = layer.getBoundingClientRect();

        if (rect.bottom < -240 || rect.top > viewport + 240) return;

        const distance = viewport / 2 - (rect.top + rect.height / 2);
        layer.style.translate = `0 ${(distance * speed * 0.35).toFixed(2)}px`;
      });

      /* [data-drift="N"] travels from −Nrem to +Nrem across its scroll-through,
         exactly as the reference maps −5rem → +5rem over the element's visibility. */
      drifts.forEach((layer) => {
        const rem = Number(layer.dataset.drift ?? '3') || 3;
        const rect = layer.getBoundingClientRect();

        if (rect.bottom < -420 || rect.top > viewport + 420) return;

        const progress = Math.min(1, Math.max(0, (viewport - rect.top) / (viewport + rect.height)));
        layer.style.translate = `0 ${((progress * 2 - 1) * rem * 5).toFixed(2)}px`;
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(apply);
      window.setTimeout(apply, 90);
    };

    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  /* Cursor-driven motion — 3D tilt (reference "3D For Image": ±4% move,
     ∓6° rotateY, ±4° rotateX, smoothing 95) and magnetic follow
     (reference "Moving Circle": ±20/40% at smoothing 90). */
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none)').matches) return;

    const tilts = Array.from(root.querySelectorAll<HTMLElement>('[data-tilt]'));
    const magnets = Array.from(root.querySelectorAll<HTMLElement>('[data-magnetic]'));
    if (!tilts.length && !magnets.length) return;

    const pointer = { x: 0, y: 0 };
    const tiltState = tilts.map(() => ({ x: 0, y: 0 }));
    const magnetState = magnets.map(() => ({ x: 0, y: 0 }));
    let raf = 0;
    let running = false;

    const tick = () => {
      let settled = true;

      tilts.forEach((el, index) => {
        const state = tiltState[index];
        state.x += (pointer.x - state.x) * 0.06;
        state.y += (pointer.y - state.y) * 0.06;
        if (Math.abs(pointer.x - state.x) > 0.0015 || Math.abs(pointer.y - state.y) > 0.0015) settled = false;

        el.style.transform =
          `translate3d(${(state.x * 1.2).toFixed(2)}%, ${(state.y * 1.2).toFixed(2)}%, 0)` +
          ` rotateX(${(-state.y * 1.2).toFixed(2)}deg) rotateY(${(state.x * 2).toFixed(2)}deg)`;
      });

      magnets.forEach((el, index) => {
        const state = magnetState[index];
        const amount = Math.min(Number(el.dataset.magnetic) || 20, 2);
        state.x += (pointer.x - state.x) * 0.1;
        state.y += (pointer.y - state.y) * 0.1;
        if (Math.abs(pointer.x - state.x) > 0.0015 || Math.abs(pointer.y - state.y) > 0.0015) settled = false;

        el.style.transform = `translate3d(${(state.x * amount).toFixed(2)}%, ${(state.y * amount).toFixed(2)}%, 0)`;
      });

      if (settled) {
        running = false;
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };

    const onMove = (event: MouseEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      if (!running) {
        running = true;
        raf = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return (
    <div
      ref={pageRef}
      key={pathname}
      className={`page-transition page-enter ${className}`.trim()}
    >
      <ScrollProgress />
      {children}
    </div>
  );
}

/* ScrollProgress — thin reading bar pinned to the top */
function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = barRef.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      el.style.transform = `scaleX(${pct})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <Box
      ref={barRef}
      aria-hidden
      sx={{
        position: 'fixed', top: 0, left: 0, right: 0, height: '2px',
        background: 'linear-gradient(90deg, #1786b4, #4fb3da)',
        transformOrigin: 'left', transform: 'scaleX(0)',
        zIndex: 2000, pointerEvents: 'none',
      }}
    />
  );
}

export function Section({ children, eyebrow, title, copy, reveal = true, center = false, pad = 'lg' }: SectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  return (
    <Box
      ref={sectionRef}
      component="section"
      data-reveal={reveal ? '' : undefined}
      className={reveal ? 'reveal-section' : undefined}
      sx={{ py: pad === 'sm' ? { xs: 6, md: 9 } : { xs: 8, md: 12 } }}
    >
      <Container>
        <Stack spacing={2.5} alignItems={center ? 'center' : 'flex-start'} sx={{ textAlign: center ? 'center' : 'left' }}>
          {eyebrow && <Kicker>{eyebrow}</Kicker>}

          <Typography
            variant="h2"
            className="display-title title-clip"
            sx={{ fontSize: { xs: 'clamp(28px, 4.6vw, 44px)', md: 'clamp(34px, 4.4vw, 56px)' }, maxWidth: center ? 820 : 900 }}
          >
            {title}
          </Typography>

          {copy && (
            <Typography color="text.secondary" sx={{ maxWidth: center ? 720 : 760, lineHeight: 1.8, fontSize: { xs: 16, md: 17.5 } }}>
              {copy}
            </Typography>
          )}

          {children}
        </Stack>
      </Container>
    </Box>
  );
}

export function CallToAction({ dark = false, eyebrow, title, copy, buttonText, buttonTo }: CallToActionProps) {
  return (
    <Box
      className="diag-texture"
      sx={{
        position: 'relative',
        background: 'linear-gradient(120deg, rgba(6,46,65,.72) 0%, rgba(5,39,55,.72) 60%)',
        borderTop: '1px solid rgba(224,236,244,.16)',
        overflow: 'hidden',
      }}
    >
      <Container sx={{ position: 'relative', py: { xs: 8, md: 12 } }}>
        <Stack spacing={3} alignItems="flex-start">
          {eyebrow && <Kicker>{eyebrow}</Kicker>}

          <Typography
            variant="h2"
            className="display-title"
            sx={{ fontSize: { xs: 'clamp(28px, 5.4vw, 52px)', md: 'clamp(36px, 5vw, 64px)' }, maxWidth: 900 }}
          >
            {title}
          </Typography>

          {copy && (
            <Typography sx={{ color: 'rgba(231,244,250,.72)', maxWidth: 640, lineHeight: 1.8, fontSize: { xs: 16, md: 17.5 } }}>
              {copy}
            </Typography>
          )}

          <SilberButton to={buttonTo}>{buttonText}</SilberButton>
        </Stack>
      </Container>
    </Box>
  );
}

/* SilberButton — diagonal sweep + arrow micro-interaction */
export function SilberButton({
  to,
  children,
  variant = 'contained',
  icon = true,
  white = false,
  size = 'large',
  onClick,
  sx,
  ...rest
}: {
  to?: string;
  children: ReactNode;
  variant?: 'contained' | 'outlined' | 'text';
  icon?: boolean;
  white?: boolean;
  size?: 'small' | 'medium' | 'large';
  onClick?: () => void;
  sx?: object;
  'data-magnetic'?: number | string;
  'data-tilt'?: boolean;
}) {
  return (
    <Button
      component={to ? Link : 'button'}
      to={to}
      onClick={onClick}
      variant={variant}
      size={size}
      className="btn-sweep"
      {...rest}
      endIcon={icon ? <ArrowOutwardRoundedIcon sx={{ fontSize: '1.05em !important' }} /> : undefined}
      sx={{
        ...(white && variant === 'contained'
          ? { bgcolor: '#e7f4fa', color: '#062e41', '&:hover': { bgcolor: '#ffffff', transform: 'translateY(-2px)' } }
          : {}),
        ...(white && variant === 'outlined'
          ? { borderColor: 'rgba(231,244,250,.5)', color: '#fff', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(231,244,250,.08)' } }
          : {}),
        '&:hover .MuiButton-endIcon svg': { transform: 'translate(3px,-3px)' },
        ...sx,
      }}
    >
      {children}
    </Button>
  );
}

/* Marquee — scrolling capability band */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <Box className="marquee rule-top rule-bottom" sx={{ py: { xs: 3.5, md: 4.5 }, bgcolor: '#052737' }}>
      <Box className="marquee-track">
        {row.map((item, index) => (
          <Box key={`${item}-${index}`} className="marquee-item" aria-hidden={index >= items.length}>
            <span>{item}</span>
            <span className="dot">◆</span>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/* ScrollCapsule — Silber's blurred hero capsule that invites scrolling */
export function ScrollCapsule({ label = 'Scroll' }: { label?: string }) {
  const onClick = () => window.scrollTo({ top: window.innerHeight * 0.92, behavior: 'smooth' });

  return (
    <Box
      className="scroll-capsule"
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={label}
      onKeyDown={(event: React.KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') onClick();
      }}
    >
      <Box component="span" className="capsule-dot" />
      <Box component="span" className="capsule-label">{label}</Box>
    </Box>
  );
}

/* PatternDivider — Silber's diagonal hairline band (fills on hover) */
export function PatternDivider() {
  return <Box className="pattern-divider" aria-hidden sx={{ my: { xs: 0, md: 0 } }} />;
}

/* PhotoStrip — editorial image band with staggered curtain-sweep reveals,
   parallax drift and grayscale-to-color hover treatment. Each caption
   slides up on hover; images zoom subtly. Fully responsive 3/1 columns. */
export function PhotoStrip({
  images,
  eyebrow,
  title,
  copy,
}: {
  images: { src: string; caption: string; tag?: string }[];
  eyebrow?: string;
  title?: string;
  copy?: string;
}) {
  return (
    <Section eyebrow={eyebrow} title={title} copy={copy}>
      <Box
        className="photo-strip-grid"
        sx={{
          mt: 4,
          width: '100%',
          display: 'grid',
          gap: { xs: 2, md: 2.5 },
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
        }}
      >
        {images.map((image, index) => (
          <Box
            key={image.caption}
            className="photo-strip-cell"
            sx={{
              position: 'relative',
              height: { xs: 240, sm: 300, md: 340 },
              overflow: 'hidden',
              borderRadius: '6px',
              border: '1px solid rgba(224,236,244,.18)',
            }}
          >
              <Box
                className={index % 2 === 0 ? 'img-reveal' : 'img-reveal is-visible'}
                sx={{ position: 'absolute', inset: 0 }}
              >
                <Box
                  component="img"
                  src={image.src}
                  alt={image.caption}
                  loading="lazy"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'grayscale(35%) brightness(.9)',
                    transition: 'filter .6s var(--ease), transform 1.2s var(--ease-sweep)',
                  }}
                />
              </Box>

              {/* Gradient scrim + caption/tag that rise on hover */}
              <Box
                className="photo-strip-scrim"
                sx={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  p: 2.5,
                  background: 'linear-gradient(180deg, transparent 40%, rgba(5,39,55,.88) 100%)',
                }}
              >
                {image.tag && (
                  <Typography
                    variant="overline"
                    sx={{ color: '#4fb3da', fontWeight: 800, letterSpacing: '.14em', fontSize: 10 }}
                  >
                    {image.tag}
                  </Typography>
                )}
                <Typography
                  className="display-title"
                  sx={{ color: '#e7f4fa', fontWeight: 800, fontSize: { xs: 15, md: 17 }, lineHeight: 1.3 }}
                >
                  {image.caption}
                </Typography>
              </Box>
            </Box>
        ))}
      </Box>
    </Section>
  );
}

/* TextLink — Silber text link: border fades in, tracking opens, arrow sweeps */
export function TextLink({
  to,
  onClick,
  children,
}: {
  to?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <Box
      {...(to ? { component: Link, to } : { component: 'span' })}
      className="text-link-silber"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      sx={{ color: '#4fb3da', cursor: 'pointer', fontSize: 14, fontWeight: 800 }}
    >
      {children}
      <ArrowOutwardRoundedIcon sx={{ fontSize: 15 }} />
    </Box>
  );
}

/* ============================================================
   ServiceRows — editorial index-style service list
   (large typography rows with hover motion, Silber-style)
   ============================================================ */

export function ServiceRows({ items }: { items: [string, string][] }) {
  return (
    <Box sx={{ mt: 4 }}>
      {items.map(([title, copy], index) => (
        <Box
          key={title}
          component={Link}
          to="/services"
          className="svc-row reveal-item"
        >
          <Typography className="card-index" component="div">
            {String(index + 1).padStart(2, '0')}
          </Typography>

          <Typography className="svc-title display-title" component="div">
            {title}
          </Typography>

          <Typography className="svc-copy">{copy}</Typography>

          <ArrowOutwardRoundedIcon className="svc-arrow" sx={{ fontSize: 22 }} />
        </Box>
      ))}
    </Box>
  );
}

/* Which orbital object each interior page hero shows (see ModuleVisual). */
function bannerVariant(crumb: string): ModuleVariant {
  const c = crumb.toLowerCase();
  if (c.includes('about')) return 'network';
  if (c.includes('contact')) return 'earth';
  if (c.includes('activit')) return 'ecosystem';
  if (c.includes('thought')) return 'network';
  return 'hud';
}

/* PageBanner — interior page hero with breadcrumb + badge */
export function PageBanner({
  eyebrow,
  title,
  copy,
  crumb,
  badge,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  crumb: string;
  badge?: string;
}) {
  return (
    <Box
      className="blueprint ax-banner"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #0B2942 0%, #0A3C55 65%, #0F5E83 100%)',
        borderBottom: '1px solid rgba(224,236,244,.16)',
      }}
    >
      <Box
        sx={{
          position: 'absolute', width: 620, height: 620, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(23,134,180,.16), transparent 60%)',
          top: -280, right: -180, filter: 'blur(10px)', pointerEvents: 'none',
        }}
      />
      <span className="ax-banner-spot" aria-hidden="true" />
      <Box className="ax-banner-visual"><ModuleVisual variant={bannerVariant(crumb)} /></Box>
      <Container className="ax-banner-content" sx={{ position: 'relative', py: { xs: 9, md: 13 } }}>
        <Stack spacing={2.5} alignItems="flex-start">
          <Stack direction="row" spacing={1} alignItems="center" sx={{ fontSize: 12, letterSpacing: '.14em', textTransform: 'uppercase' }}>
            <Box component={Link} to="/" sx={{ color: 'text.secondary', transition: 'color .2s', '&:hover': { color: '#fff' } }}>
              Home
            </Box>
            <Box component="span" sx={{ color: 'rgba(38,156,204,.5)' }}>/</Box>
            <Box component="span" sx={{ color: '#4fb3da', fontWeight: 600 }}>{crumb}</Box>
          </Stack>

          <Kicker>{eyebrow}</Kicker>

          <Typography
            variant="h1"
            className="display-hero fade-up-load"
            sx={{ fontSize: { xs: 'clamp(34px, 8vw, 72px)', md: 'clamp(44px, 6.5vw, 84px)' }, maxWidth: 980 }}
          >
            {title}
          </Typography>

          {copy && (
            <Typography color="text.secondary" sx={{ maxWidth: 680, fontSize: { xs: 16, md: 18 }, lineHeight: 1.8 }}>
              {copy}
            </Typography>
          )}

          {badge && (
            <Box
              sx={{
                mt: 1.5, display: 'inline-flex', alignItems: 'center', gap: 1.25, px: 2.5, py: 1.1,
                border: '1px solid rgba(224,236,244,.3)', borderRadius: '3px', bgcolor: 'rgba(23,134,180,.08)',
              }}
            >
              <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#3ddc97', boxShadow: '0 0 10px #3ddc97' }} />
              <Typography sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase' }}>{badge}</Typography>
            </Box>
          )}
        </Stack>
      </Container>
    </Box>
  );
}

export function PreviewCard({ children, title, copy }: PreviewCardProps) {
  return (
    <Box className="silber-card" sx={{ p: 3, borderRadius: '6px' }}>
      {title && (
        <Typography variant="h6" className="display-title" sx={{ fontSize: 19 }}>
          {title}
        </Typography>
      )}

      {copy && (
        <Typography color="text.secondary" mt={1}>
          {copy}
        </Typography>
      )}

      {children}
    </Box>
  );
}

/* PageTabs — animated in-page tab navigation shared by the content pages.
   Matches the reference treatment: dim letterspaced labels by default; the
   active tab lights up inside a boxed outline; a bright ink underline sits
   beneath the row and slides to the active tab with the expo easing used
   across the site. Tabs cascade in one after another on page load, and each
   one is focus-visible for keyboard users. */

export function PageTabs({
  items,
}: {
  items: [label: string, to: string][];
}) {
  const { pathname } = useLocation();
  const barRef = useRef<HTMLDivElement | null>(null);
  const [ink, setInk] = useState({ left: 0, width: 0, ready: false });

  /* Route-aware active tab: exact match, except /careers/* counts as Careers. */
  const activeIndex = Math.max(
    0,
    items.findIndex(([, to]) =>
      to === '/careers' ? pathname === to || pathname.startsWith('/careers/') : pathname === to,
    ),
  );

  /* Position the underline under the active tab, re-measuring on resize,
     font load and route change. A ResizeObserver keeps it glued to the tab
     even while the tab row reflows (fonts, zoom, window size). */
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const measure = () => {
      const tab = bar.querySelectorAll<HTMLElement>('[data-page-tab]')[activeIndex];
      if (!tab) return;
      setInk({
        left: tab.offsetLeft,
        width: tab.offsetWidth,
        ready: true,
      });
    };

    measure();
    const raf = window.requestAnimationFrame(measure);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(bar);
      bar.querySelectorAll('[data-page-tab]').forEach((tab) => observer!.observe(tab));
    }

    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    const settle = window.setTimeout(measure, 350);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
      observer?.disconnect();
    };
  }, [activeIndex]);

  return (
    <Box
      component="nav"
      aria-label="Explore pages"
      className="page-tabs page-tabs-enter"
      sx={{ position: 'relative' }}
    >
      <Box
        ref={barRef}
        sx={{
          position: 'relative',
          display: 'flex',
          justifyContent: { xs: 'flex-start', md: 'center' },
          gap: { xs: 0.75, md: 1 },
          overflowX: { xs: 'auto', md: 'visible' },
          pb: '10px',
          px: { xs: 0, md: 2 },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {items.map(([label, to], index) => {
          const active = index === activeIndex;
          return (
            <Box
              key={to}
              data-page-tab
              component={Link}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={`page-tab ${active ? 'is-active' : ''}`}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              {label}
            </Box>
          );
        })}

        <Box
          aria-hidden
          className="page-tab-ink"
          sx={{
            opacity: ink.ready ? 1 : 0,
            transform: `translateX(${ink.left}px)`,
            width: ink.width,
          }}
        />
      </Box>
    </Box>
  );
}

/* ============================================================
   Reveal — directional scroll reveal wrapper
   dir: up | left | right | scale | blur | mask
   ============================================================ */

export function Reveal({
  children,
  dir = 'up',
  delay = 0,
  className,
  sx,
}: {
  children: ReactNode;
  dir?: 'up' | 'left' | 'right' | 'scale' | 'blur' | 'mask';
  delay?: number;
  className?: string;
  sx?: object;
}) {
  return (
    <Box
      className={`reveal-dir reveal-${dir} ${className ?? ''}`.trim()}
      style={{ transitionDelay: `${delay}ms` }}
      sx={sx}
    >
      {children}
    </Box>
  );
}

/* ============================================================
   CountUp — counts a numeral up when it scrolls into view.
   Keeps prefixes and suffixes intact ("50+", "100%", "1,200").
   ============================================================ */

export function CountUp({
  value,
  className,
  style,
  duration = 1500,
}: {
  value: string;
  className?: string;
  style?: CSSProperties;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const started = useRef(false);
  let finishId = 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const raw = String(value);
    const match = raw.match(/^(\D*)([\d.,]+)(\D*)$/);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!match || reduced) {
      el.textContent = raw;
      return;
    }

    const [, prefix, numberText, suffix] = match;
    const target = Number(numberText.replace(/,/g, ''));

    if (!Number.isFinite(target)) {
      el.textContent = raw;
      return;
    }

    const decimals = numberText.includes('.') ? numberText.split('.')[1].length : 0;
    const grouped = numberText.includes(',');
    el.textContent = `${prefix}0${suffix}`;

    const start = () => {
      if (started.current) return;
      started.current = true;

      const began = performance.now();
      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;
        const settled = grouped
          ? target.toLocaleString('en-IN', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
          : target.toFixed(decimals);
        el.textContent = `${prefix}${settled}${suffix}`;
      };

      const tick = (now: number) => {
        const progress = Math.min(1, (now - began) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const shown = (target * eased).toFixed(decimals);
        const display = grouped
          ? Number(shown).toLocaleString('en-IN', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
          : shown;

        el.textContent = `${prefix}${display}${suffix}`;
        if (progress < 1) window.requestAnimationFrame(tick);
        else finished = true;
      };

      window.requestAnimationFrame(tick);
      /* Safety net — a starved rAF must never leave the figure reading zero. */
      finishId = window.setTimeout(finish, duration + 300);
    };

    const check = () => {
      if (started.current) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) start();
    };

    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    const settleId = window.setTimeout(check, 220);
    check();

    return () => {
      window.clearTimeout(settleId);
      window.clearTimeout(finishId);
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className} style={style}>
      {value}
    </span>
  );
}