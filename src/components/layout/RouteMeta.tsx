import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BASE = 'AstronUp';
const DEFAULT_DESC = 'AstronUp builds web applications, mobile apps, cloud solutions and digital marketing experiences. Think Higher. Go Further.';

const META: [RegExp, string, string][] = [
  [/^\/$/, 'AstronUp — Think Higher. Go Further.', DEFAULT_DESC],
  [/^\/about/, `About us · ${BASE}`, 'Meet the AstronUp team: a Bengaluru software studio building practical, reliable digital products.'],
  [/^\/services/, `Services · ${BASE}`, 'Web development, mobile apps, UI/UX design, cloud solutions, software and digital marketing from AstronUp.'],
  [/^\/activities/, `Activities · ${BASE}`, 'Events, workshops and community activities at AstronUp.'],
  [/^\/careers\/jobs/, `Open roles · ${BASE} Careers`, 'Browse open roles at AstronUp and apply online.'],
  [/^\/careers/, `Careers · ${BASE}`, 'Build your career at AstronUp — open roles, life at AstronUp and application status.'],
  [/^\/contact/, `Contact · ${BASE}`, 'Tell AstronUp about your project and get a response from our team.'],
  [/^\/our-thoughts/, `Our thoughts · ${BASE}`, 'Articles and ideas from the AstronUp team.'],
  [/^\/privacy/, `Privacy policy · ${BASE}`, 'How AstronUp collects, uses and protects your information.'],
  [/^\/user\/sign-in/, `Sign in · ${BASE}`, 'Sign in to your AstronUp account.'],
  [/^\/user\/sign-up/, `Create account · ${BASE}`, 'Create your AstronUp account.'],
];

function setMeta(selector: string, attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** Per-route <title>, description, Open Graph tags and the scroll progress bar. */
export function RouteMeta({ notFound = false }: { notFound?: boolean }) {
  const { pathname } = useLocation();

  useEffect(() => {
    const match = META.find(([re]) => re.test(pathname));
    const title = notFound ? `Page not found · ${BASE}` : match?.[1] ?? BASE;
    const desc = match?.[2] ?? DEFAULT_DESC;
    document.title = title;
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', window.location.origin + pathname);
  }, [pathname, notFound]);

  useEffect(() => {
    if (notFound) return; // the layout-level instance already owns the bar
    const bar = document.createElement('div');
    bar.className = 'pc-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0');
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); bar.remove(); };
  }, [notFound]);

  return null;
}
