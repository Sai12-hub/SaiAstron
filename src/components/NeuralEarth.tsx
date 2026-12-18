import { lazy, Suspense, useEffect, useState } from 'react';
import { hasWebGLSupport } from './webgl';
import type { EarthVariant } from '../three/NeuralEarthCanvas';

/* Three.js is split into its own chunk and only downloaded when an Earth is shown. */
const NeuralEarthCanvas = lazy(() => import('../three/NeuralEarthCanvas'));

/* Building the globe is main-thread work. While the intro is playing the globe is
   hidden behind it anyway, so wait until the intro hands over (then until idle). */
function useAfterIntro(): boolean {
  const html = document.documentElement;
  const [ready, setReady] = useState(() => html.dataset.loader !== 'running');
  useEffect(() => {
    if (ready) return;
    let idle = 0;
    const go = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      // the hand-over animation runs ~1.1 s after the flag flips; start after it
      idle = window.setTimeout(() => { if (ric) ric(() => setReady(true), { timeout: 600 }); else setReady(true); }, 1250);
    };
    const mo = new MutationObserver(() => { if (html.dataset.loader !== 'running') { mo.disconnect(); go(); } });
    mo.observe(html, { attributes: true, attributeFilter: ['data-loader'] });
    if (html.dataset.loader !== 'running') { mo.disconnect(); go(); }
    return () => { mo.disconnect(); window.clearTimeout(idle); };
  }, [ready, html]);
  return ready;
}

/** Neural-network Earth with a static CSS fallback when WebGL is unavailable. */
export function NeuralEarth({ variant, label }: { variant: EarthVariant; label: string }) {
  const [webgl] = useState(hasWebGLSupport);
  const ready = useAfterIntro();
  return (
    <div className={`nearth-wrap nearth-wrap-${variant}`} role="img" aria-label={label}>
      <div className="nearth-fallback" aria-hidden="true" />
      {webgl && ready && (
        <Suspense fallback={null}>
          <NeuralEarthCanvas variant={variant} />
        </Suspense>
      )}
    </div>
  );
}
