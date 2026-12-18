/**
 * AstronUp brand — the official logo artwork, unaltered (white background
 * removed, padding trimmed). No CSS filters are applied to it.
 *
 *  - lockup:  horizontal mark + wordmark + tagline (navigation, footer, admin)
 *  - stacked: the original vertical logo (intro, auth pages)
 *  - mark:    the "A" with orbit and star (compact spots, favicons)
 *
 * The navy "Astron" lettering needs a light surface to stay readable, so the
 * lockup and stacked variants are placed on ice-white brand surfaces
 * (navigation bar, footer brand panel, admin brand header) by design.
 */
type Variant = 'lockup' | 'stacked' | 'mark';

const SRC: Record<Variant, { webp: string; png: string; ratio: number }> = {
  lockup: { webp: '/brand/astronup-lockup-h.webp', png: '/brand/astronup-lockup-h.png', ratio: 720 / 153 },
  stacked: { webp: '/brand/astronup-logo.webp', png: '/brand/astronup-logo.png', ratio: 900 / 535 },
  mark: { webp: '/brand/astronup-mark.webp', png: '/brand/astronup-mark.png', ratio: 1 },
};

export function AstronBrand({ variant = 'lockup', height = 40, className, decorative = false }: { variant?: Variant; height?: number; className?: string; decorative?: boolean }) {
  const s = SRC[variant];
  return (
    <picture className={`astron-brand astron-brand-${variant}${className ? ` ${className}` : ''}`}>
      <source srcSet={s.webp} type="image/webp" />
      <img
        src={s.png}
        height={height}
        width={Math.round(height * s.ratio)}
        alt={decorative ? '' : 'AstronUp — Think Higher. Go Further.'}
        draggable={false}
        decoding="async"
        style={{ display: 'block', height, width: 'auto', objectFit: 'contain' }}
      />
    </picture>
  );
}

/** Compact mark (kept for existing imports). */
export function AstronLogo({ size = 36 }: { size?: number }) {
  return <AstronBrand variant="mark" height={size} />;
}

/** Horizontal lockup (kept for existing imports). */
export function AstronWordmark({ height = 40 }: { height?: number; tagline?: boolean }) {
  return <AstronBrand variant="lockup" height={height} />;
}
