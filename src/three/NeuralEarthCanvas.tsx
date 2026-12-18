import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildEarth, pickQuality } from './earth';

export type EarthVariant = 'hero' | 'section';

/**
 * Interactive neural-network Earth. Loaded lazily (see NeuralEarth.tsx).
 *  - hero:    large horizon framing, cursor parallax, no drag (keeps CTAs usable)
 *  - section: full globe, drag / touch rotation, cursor tilt
 * Renders only while visible, adapts pixel ratio, and cleans up on unmount.
 */
export default function NeuralEarthCanvas({ variant }: { variant: EarthVariant }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const quality = pickQuality();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: quality !== 'low', alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 1.75 : 1.25));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'nearth-canvas';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(variant === 'hero' ? 34 : 38, 1, 0.1, 100);
    const earth = buildEarth(quality);
    const pivot = new THREE.Group();
    pivot.add(earth.group);
    scene.add(pivot);

    if (variant === 'hero') {
      earth.group.scale.setScalar(2.35);
      earth.group.position.set(0, -2.55, 0);
      camera.position.set(0, 0.35, 6.6);
      camera.lookAt(0, -0.2, 0);
    } else {
      camera.position.set(0, 0, 4.4);
    }

    const resize = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (variant === 'section') camera.position.z = w / h < 0.9 ? 5.6 : 4.4;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    /* Interaction */
    const target = { x: 0, y: 0 };
    let dragging = false, lastX = 0, lastY = 0, spin = 0, tiltX = 0;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (dragging) {
        spin += (e.clientX - lastX) * 0.006;
        tiltX = THREE.MathUtils.clamp(tiltX + (e.clientY - lastY) * 0.004, -0.6, 0.6);
        lastX = e.clientX; lastY = e.clientY;
      }
    };
    const onDown = (e: PointerEvent) => { if (variant !== 'section') return; dragging = true; lastX = e.clientX; lastY = e.clientY; host.setPointerCapture(e.pointerId); };
    const onUp = (e: PointerEvent) => { dragging = false; if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId); };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerdown', onDown);
    host.addEventListener('pointerup', onUp);
    host.addEventListener('pointercancel', onUp);
    const onWindowMove = (e: PointerEvent) => { if (variant === 'hero' && e.pointerType === 'mouse') onMove(e); };
    window.addEventListener('pointermove', onWindowMove, { passive: true });

    /* "Bengaluru" label pinned to the anchor; hidden on the far side of the globe */
    const label = variant === 'section' ? document.createElement('span') : null;
    const wp = new THREE.Vector3(), normal = new THREE.Vector3(), toCam = new THREE.Vector3(), centre = new THREE.Vector3();
    if (label) {
      label.className = 'nearth-label';
      label.textContent = 'Bengaluru';
      host.appendChild(label);
    }
    const placeLabel = () => {
      if (!label) return;
      earth.anchor.getWorldPosition(wp);
      earth.group.getWorldPosition(centre);
      normal.copy(wp).sub(centre).normalize();
      toCam.copy(camera.position).sub(wp).normalize();
      const facing = normal.dot(toCam);
      const sp = wp.clone().project(camera);
      label.style.transform = `translate(${((sp.x + 1) / 2) * host.clientWidth}px, ${((1 - sp.y) / 2) * host.clientHeight}px)`;
      label.style.opacity = facing > 0.15 ? String(Math.min(1, (facing - 0.15) * 4)) : '0';
    };

    /* Loop — only while on screen and the tab is visible */
    let last = performance.now();
  const frameDelta = () => { const n = performance.now(); const d = (n - last) / 1000; last = n; return d; };
    let frame = 0, visible = false, elapsed = 0;
    const render = () => {
      const delta = Math.min(frameDelta(), 0.05);
      elapsed += delta;
      earth.update(elapsed, reduced ? 0 : delta);
      pivot.rotation.y += (spin + target.x * 0.18 - pivot.rotation.y) * 0.06;
      pivot.rotation.x += (tiltX + target.y * (variant === 'hero' ? 0.05 : 0.12) - pivot.rotation.x) * 0.06;
      renderer.render(scene, camera);
      if (label) placeLabel();
      if (visible && !reduced) frame = requestAnimationFrame(render);
    };
    const start = () => { if (!visible) { visible = true; frameDelta(); frame = requestAnimationFrame(render); } };
    const stop = () => { visible = false; cancelAnimationFrame(frame); };
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop()), { rootMargin: '120px' });
    io.observe(host);
    const onVis = () => (document.hidden ? stop() : host.getBoundingClientRect().bottom > 0 && start());
    document.addEventListener('visibilitychange', onVis);
    render();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onWindowMove);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      label?.remove();
      earth.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [variant]);

  return <div ref={hostRef} className={`nearth nearth-${variant}`} />;
}
