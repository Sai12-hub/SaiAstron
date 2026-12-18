/**
 * Neural-network Earth — shared by the hero, the "connected team" section and
 * the opening intro. Continents come from Natural Earth (world-atlas 110m),
 * rasterised once into a land mask; everything else is generated.
 *
 * Palette (from the AstronUp peacock design system):
 *   base #04202E · land #0F5E83 · pathways #1786B4 · active #4FB3DA
 *   nodes #98D5EE · highlights #E1F2FA
 */
import * as THREE from 'three';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { FeatureCollection, MultiPolygon, Polygon, Feature } from 'geojson';
import landTopo from 'world-atlas/land-110m.json';

export const PEACOCK = {
  base: new THREE.Color('#071D36'),
  midnight: new THREE.Color('#0B2942'),
  deep: new THREE.Color('#0A3C55'),
  land: new THREE.Color('#0F5E83'),
  path: new THREE.Color('#1786B4'),
  active: new THREE.Color('#4FB3DA'),
  node: new THREE.Color('#98D5EE'),
  glow: new THREE.Color('#E1F2FA'),
};

export type Quality = 'high' | 'medium' | 'low';

export function pickQuality(): Quality {
  const narrow = window.innerWidth < 760;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (cores <= 4 || mem <= 4) return 'low';
  return narrow ? 'medium' : 'high';
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function latLonToVec(lat: number, lon: number, r = 1, out = new THREE.Vector3()) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return out.set(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/* ── Soft round points with optional pulse ───────────────── */
export function pointsMaterial(opts: { pulse?: boolean; opacity?: number; additive?: boolean } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uPulse: { value: opts.pulse ? 1 : 0 },
      uOpacity: { value: opts.opacity ?? 1 },
    },
    vertexShader: /* glsl */ `
      attribute float size; attribute vec3 color; attribute float phase;
      uniform float uTime; uniform float uPixelRatio; uniform float uPulse;
      varying vec3 vColor; varying float vPulse;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float p = mix(1.0, 0.6 + 0.4 * sin(uTime * 2.2 + phase * 6.2831), uPulse);
        vPulse = p;
        gl_PointSize = size * uPixelRatio * p * (5.0 / max(0.5, -mv.z));
        gl_Position = projectionMatrix * mv;
        vColor = color;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; varying vec3 vColor; varying float vPulse;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vColor, a * uOpacity * (0.55 + 0.45 * vPulse)); 
#include <colorspace_fragment>

      }`,
    transparent: true,
    depthWrite: false,
    blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
}

/* ── Land mask (equirectangular raster of Natural Earth land) ── */
let landCache: { data: Uint8ClampedArray; w: number; h: number; rings: [number, number][][]; canvas: HTMLCanvasElement } | null = null;
function landMask() {
  if (landCache) return landCache;
  const w = 1024, h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topo = landTopo as any;
  const geo = feature(topo, topo.objects.land) as unknown as FeatureCollection<Polygon | MultiPolygon> | Feature<Polygon | MultiPolygon>;
  const projection = geoEquirectangular().scale(w / (2 * Math.PI)).translate([w / 2, h / 2]);
  const path = geoPath(projection, ctx);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  path(geo);
  ctx.fill();
  const rings: [number, number][][] = [];
  const feats = 'features' in geo ? geo.features : [geo];
  for (const f of feats) {
    const g = f.geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const poly of polys) for (const ring of poly) rings.push(ring as [number, number][]);
  }
  landCache = { data: ctx.getImageData(0, 0, w, h).data, w, h, rings, canvas };
  return landCache;
}
function isLand(lat: number, lon: number) {
  const { data, w, h } = landMask();
  const x = Math.floor(((lon + 180) / 360) * w) % w;
  const y = Math.min(h - 1, Math.floor(((90 - lat) / 180) * h));
  return data[(y * w + x) * 4 + 3] > 128;
}

/* ── Seeded random so the network looks the same every visit ── */
function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export type Earth = {
  group: THREE.Group;
  /** Sits on Bengaluru; follows the globe's rotation (for a DOM label). */
  anchor: THREE.Object3D;
  update: (time: number, delta: number) => void;
  setOpacity: (o: number) => void;
  dispose: () => void;
};

export function buildEarth(quality: Quality = 'high'): Earth {
  const rand = rng(11);
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };
  const pointMats: THREE.ShaderMaterial[] = [];
  const fadeMats: { m: THREE.Material & { opacity: number }; base: number }[] = [];

  /* Planet surface: deep-navy oceans, peacock-blue continents (Natural Earth mask), soft light + rim */
  const maskTex = track(new THREE.CanvasTexture(landMask().canvas));
  maskTex.anisotropy = 4;
  const oceanMat = track(new THREE.ShaderMaterial({
    uniforms: {
      uMask: { value: maskTex },
      uOceanA: { value: PEACOCK.base }, uOceanB: { value: PEACOCK.midnight },
      uLandA: { value: PEACOCK.deep }, uLandB: { value: PEACOCK.land },
      uRim: { value: PEACOCK.active }, uOpacity: { value: 1 },
    },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D uMask; uniform vec3 uOceanA; uniform vec3 uOceanB; uniform vec3 uLandA; uniform vec3 uLandB; uniform vec3 uRim; uniform float uOpacity;
      varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main(){
        float land = smoothstep(0.25, 0.75, texture2D(uMask, vUv).a);
        float f = 1.0 - max(dot(vN, vV), 0.0);
        float lit = clamp(dot(vN, normalize(vec3(-0.45, 0.55, 0.75))) * 0.5 + 0.5, 0.0, 1.0);
        vec3 ocean = mix(uOceanA, uOceanB, lit);
        vec3 ground = mix(uLandA, uLandB, 0.35 + lit * 0.65);
        vec3 c = mix(ocean, ground, land);
        c = mix(c, uRim, pow(f, 2.6) * 0.55);
        gl_FragColor = vec4(c, uOpacity);
#include <colorspace_fragment>
      }`,
    transparent: true,
  }));
  const ocean = new THREE.Mesh(track(new THREE.SphereGeometry(1, 64, 48)), oceanMat);
  ocean.renderOrder = -2; // always under the land dots, lines and packets
  group.add(ocean);

  /* Atmosphere */
  const atmoMat = track(new THREE.ShaderMaterial({
    uniforms: { uColor: { value: PEACOCK.active }, uOpacity: { value: 1 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.6); gl_FragColor = vec4(uColor, f * 0.9 * uOpacity); 
#include <colorspace_fragment>
 }`,
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  group.add(new THREE.Mesh(track(new THREE.SphereGeometry(1.16, 64, 48)), atmoMat));

  /* Land + ocean nodes (Fibonacci lattice) */
  const total = quality === 'high' ? 16000 : quality === 'medium' ? 9000 : 5200;
  const pos: number[] = [], col: number[] = [], size: number[] = [], phase: number[] = [];
  const landPts: { lat: number; lon: number }[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const v = new THREE.Vector3();
  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total;
    const lat = (Math.asin(y) * 180) / Math.PI;
    const lon = ((((i * golden * 180) / Math.PI) % 360) + 360) % 360 - 180;
    const land = isLand(lat, lon);
    if (!land && rand() > 0.03) continue;
    if (land && rand() > 0.55) continue;
    latLonToVec(lat, lon, 1.004, v);
    pos.push(v.x, v.y, v.z);
    const c = land ? (rand() > 0.82 ? PEACOCK.node : PEACOCK.land.clone().lerp(PEACOCK.active, rand() * 0.55)) : PEACOCK.path;
    col.push(c.r, c.g, c.b);
    size.push(land ? 1.0 + rand() * 0.8 : 0.8);
    phase.push(rand());
    if (land) landPts.push({ lat, lon });
  }
  const dotsGeo = track(new THREE.BufferGeometry());
  dotsGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  dotsGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  dotsGeo.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
  dotsGeo.setAttribute('phase', new THREE.Float32BufferAttribute(phase, 1));
  const dotsMat = track(pointsMaterial({ opacity: 0.95 }));
  pointMats.push(dotsMat);
  group.add(new THREE.Points(dotsGeo, dotsMat));

  /* Coastline outlines */
  const coast: number[] = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const ring of landMask().rings) {
    for (let i = 1; i < ring.length; i++) {
      latLonToVec(ring[i - 1][1], ring[i - 1][0], 1.006, a);
      latLonToVec(ring[i][1], ring[i][0], 1.006, b);
      coast.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const coastGeo = track(new THREE.BufferGeometry());
  coastGeo.setAttribute('position', new THREE.Float32BufferAttribute(coast, 3));
  const coastMat = track(new THREE.LineBasicMaterial({ color: PEACOCK.active, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  fadeMats.push({ m: coastMat, base: 0.55 });
  group.add(new THREE.LineSegments(coastGeo, coastMat));

  /* Hubs and curved connection paths between regions */
  const hubCount = quality === 'low' ? 14 : 22;
  /* Bengaluru — AstronUp's stated base. Other nodes are an abstract network, not offices or clients. */
  const home = latLonToVec(12.97, 77.59, 1.01);
  const hubs: THREE.Vector3[] = [home];
  for (let i = 0; i < hubCount && landPts.length; i++) {
    const p = landPts[Math.floor(rand() * landPts.length)];
    hubs.push(latLonToVec(p.lat, p.lon, 1.008));
  }
  const arcs: THREE.Vector3[][] = [];
  const arcPos: number[] = [];
  const arcCount = quality === 'low' ? 16 : 30;
  for (let i = 0; i < arcCount && hubs.length > 1; i++) {
    const s = i % 2 === 0 ? home : hubs[1 + Math.floor(rand() * (hubs.length - 1))];
    let e = hubs[Math.floor(rand() * hubs.length)];
    if (e === s) e = hubs[(hubs.indexOf(s) + 1) % hubs.length];
    const dist = s.distanceTo(e);
    if (dist < 0.25) continue;
    const mid = s.clone().add(e).multiplyScalar(0.5).normalize().multiplyScalar(1 + dist * 0.38);
    const pts = new THREE.QuadraticBezierCurve3(s, mid, e).getPoints(64);
    arcs.push(pts);
    for (let k = 1; k < pts.length; k++) arcPos.push(pts[k - 1].x, pts[k - 1].y, pts[k - 1].z, pts[k].x, pts[k].y, pts[k].z);
  }
  const arcGeo = track(new THREE.BufferGeometry());
  arcGeo.setAttribute('position', new THREE.Float32BufferAttribute(arcPos, 3));
  const arcMat = track(new THREE.LineBasicMaterial({ color: PEACOCK.path, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  fadeMats.push({ m: arcMat, base: 0.7 });
  group.add(new THREE.LineSegments(arcGeo, arcMat));

  /* Pulsating hub nodes */
  const hubGeo = track(new THREE.BufferGeometry());
  hubGeo.setAttribute('position', new THREE.Float32BufferAttribute(hubs.flatMap((h) => [h.x, h.y, h.z]), 3));
  hubGeo.setAttribute('color', new THREE.Float32BufferAttribute(hubs.flatMap((_, i) => (i === 0 ? [PEACOCK.glow.r, PEACOCK.glow.g, PEACOCK.glow.b] : [PEACOCK.node.r, PEACOCK.node.g, PEACOCK.node.b])), 3));
  hubGeo.setAttribute('size', new THREE.Float32BufferAttribute(hubs.map((_, i) => (i === 0 ? 11 : 5.5)), 1));
  hubGeo.setAttribute('phase', new THREE.Float32BufferAttribute(hubs.map(() => rand()), 1));
  const hubMat = track(pointsMaterial({ pulse: true }));
  pointMats.push(hubMat);
  group.add(new THREE.Points(hubGeo, hubMat));

  /* Data packets travelling along the arcs */
  const packetN = arcs.length * (quality === 'low' ? 1 : 2);
  const packetState = Array.from({ length: packetN }, (_, i) => ({ arc: i % Math.max(1, arcs.length), t: rand(), speed: 0.12 + rand() * 0.18 }));
  const packetPos = new Float32Array(packetN * 3);
  const packetGeo = track(new THREE.BufferGeometry());
  packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPos, 3));
  packetGeo.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: packetN }).flatMap(() => [PEACOCK.glow.r, PEACOCK.glow.g, PEACOCK.glow.b]), 3));
  packetGeo.setAttribute('size', new THREE.Float32BufferAttribute(Array.from({ length: packetN }, () => 4.2), 1));
  packetGeo.setAttribute('phase', new THREE.Float32BufferAttribute(Array.from({ length: packetN }, () => 0), 1));
  const packetMat = track(pointsMaterial());
  pointMats.push(packetMat);
  group.add(new THREE.Points(packetGeo, packetMat));

  /* Orbital rings (kept outside the rotating globe so they drift on their own) */
  const rings = new THREE.Group();
  const ringMats: THREE.LineBasicMaterial[] = [];
  [[1.42, 0.35, 0.18], [1.62, -0.5, 0.42], [1.85, 0.12, -0.3]].forEach(([r, rx, rz], i) => {
    const curve = new THREE.EllipseCurve(0, 0, r, r, 0, Math.PI * 2, false, 0);
    const g = track(new THREE.BufferGeometry().setFromPoints(curve.getPoints(180).map((p) => new THREE.Vector3(p.x, 0, p.y))));
    const m = track(new THREE.LineBasicMaterial({ color: i === 1 ? PEACOCK.active : PEACOCK.node, transparent: true, opacity: i === 1 ? 0.22 : 0.14, blending: THREE.AdditiveBlending, depthWrite: false }));
    ringMats.push(m);
    fadeMats.push({ m, base: m.opacity });
    const line = new THREE.Line(g, m);
    line.rotation.set(rx, 0, rz);
    rings.add(line);
  });

  const globe = new THREE.Group();
  globe.add(...group.children);
  group.add(globe, rings);
  globe.rotation.y = 2.95; // start with India rotating into view
  const anchor = new THREE.Object3D();
  anchor.position.copy(home);
  globe.add(anchor);

  const update = (time: number, delta: number) => {
    globe.rotation.y += delta * 0.06;
    rings.rotation.y -= delta * 0.03;
    for (const m of pointMats) m.uniforms.uTime.value = time;
    for (let i = 0; i < packetN; i++) {
      const p = packetState[i];
      const arc = arcs[p.arc];
      if (!arc) continue;
      p.t += delta * p.speed;
      if (p.t > 1) { p.t = 0; p.arc = Math.floor(rand() * arcs.length); }
      const k = Math.min(arc.length - 1, Math.floor(p.t * (arc.length - 1)));
      packetPos[i * 3] = arc[k].x; packetPos[i * 3 + 1] = arc[k].y; packetPos[i * 3 + 2] = arc[k].z;
    }
    packetGeo.attributes.position.needsUpdate = true;
  };

  const setOpacity = (o: number) => {
    oceanMat.uniforms.uOpacity.value = o;
    atmoMat.uniforms.uOpacity.value = o;
    for (const m of pointMats) m.uniforms.uOpacity.value = o;
    for (const f of fadeMats) f.m.opacity = f.base * o;
  };

  return {
    group,
    anchor,
    update,
    setOpacity,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
