/** Lightweight WebGL check that doesn't pull Three.js into the main bundle.
    `failIfMajorPerformanceCaveat` rejects software-only renderers (no GPU),
    where the 3D globe would be CPU-bound — those visitors get the CSS fallback. */
let cached: boolean | null = null;

export function hasWebGLSupport(): boolean {
  if (cached !== null) return cached;
  try {
    const c = document.createElement('canvas');
    const opts = { failIfMajorPerformanceCaveat: true } as WebGLContextAttributes;
    const gl = (c.getContext('webgl2', opts) || c.getContext('webgl', opts)) as WebGLRenderingContext | null;
    cached = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
