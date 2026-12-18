import { useEffect } from 'react';

/**
 * Adds `gx-visible` to every `.gx-reveal` element as it scrolls into view,
 * with a small staggered delay (same behaviour as the reference script).
 * Pass a key (e.g. the pathname) to re-scan after route changes.
 */
export function useGxReveal(key?: unknown) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.gx-reveal:not(.gx-visible)'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('gx-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('gx-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    els.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 4) * 60, 180)}ms`;
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [key]);
}
