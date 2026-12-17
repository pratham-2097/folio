// Small, fast helpers for drawing pixel art in code.

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const N = 256;
const lattice = new Float32Array(N * N);
const rand = seeded(2097);
for (let i = 0; i < lattice.length; i++) lattice[i] = rand();

/** Smooth value noise in [0, 1]. */
export function noise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const x0 = xi & 255;
  const y0 = yi & 255;
  const x1 = (x0 + 1) & 255;
  const y1 = (y0 + 1) & 255;
  const a = lattice[y0 * N + x0];
  const b = lattice[y0 * N + x1];
  const c = lattice[y1 * N + x0];
  const d = lattice[y1 * N + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Three layers of noise: big soft shapes with a little detail on the edges. */
export function fbm(x: number, y: number): number {
  return (
    noise(x, y) * 0.55 +
    noise(x * 2.03 + 17.1, y * 2.03 + 9.2) * 0.3 +
    noise(x * 4.1 + 3.3, y * 4.1 + 41.7) * 0.15
  );
}

/** Stable random number in [0, 1) for a grid cell. */
export function hash(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// 4x4 ordered dither matrix: blends two flat colours with an even pattern.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function bayer(x: number, y: number): number {
  return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
}

export const clamp = (x: number, lo = 0, hi = 1) =>
  x < lo ? lo : x > hi ? hi : x;

export function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
