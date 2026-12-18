import { bayer, clamp, fbm, hash, noise, smoothstep } from "./noise";
import type { Palette } from "./palette";
import { BIRD, BOAT, BOAT_SMALL, BOAT_TINY, FISH, flip } from "./sprites";

/** Size of one art cell in CSS pixels. */
export const CELL = 4;

/** A block of text in art cells: centre and half size. */
export type Block = { x: number; y: number; hw: number; hh: number };

// Where things sit on the lake: depth is 0 at the far shore and 1 at the bottom of the screen
const BOATS = [
  { depth: 0.07, start: 0.2, speed: 0.5 },
  { depth: 0.19, start: 0.75, speed: 0.7 },
  { depth: 0.4, start: 0.45, speed: 1.0 },
  { depth: 0.62, start: 0.1, speed: 1.3 },
];

// Boats wander between these shares of the width and turn round at each end
const LAKE_FROM = 0.3;
const LAKE_TO = 0.7;

const FISHES = [
  { depth: 0.3, x: 0.47, every: 8, offset: 0 },
  { depth: 0.55, x: 0.3, every: 10, offset: 4.5 },
  { depth: 0.38, x: 0.68, every: 12, offset: 8 },
];

const BIRDS = [
  { y: 0.25, x: 0.1, speed: 3.4, frame: 0 },
  { y: 0.55, x: 0.45, speed: -2.6, frame: 2 },
  { y: 0.85, x: 0.78, speed: 3, frame: 1 },
];

// Craggy peaks: centre, height, left and right reach (shares of the width), in front or not
const PEAKS: [number, number, number, number, boolean][] = [
  [0.088, 0.275, 0.15, 0.17, false],
  [0.913, 0.25, 0.165, 0.145, false],
  [0.215, 0.2, 0.13, 0.155, true],
  [0.79, 0.175, 0.145, 0.135, true],
];

// Shore pines: centre, half width (share of the width), height (share of the land unit)
const PINES: [number, number, number][] = [
  [0.252, 0.022, 0.085],
  [0.768, 0.023, 0.092],
  [0.18, 0.029, 0.127],
  [0.108, 0.035, 0.165],
  [0.855, 0.036, 0.178],
  [0.952, 0.042, 0.215],
  [0.037, 0.044, 0.245],
];

function mix(a: number, b: number, t: number): number {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const s = 1 - t;
  const r = (a & 0xff) * s + (b & 0xff) * t;
  const g = ((a >> 8) & 0xff) * s + ((b >> 8) & 0xff) * t;
  const bl = ((a >> 16) & 0xff) * s + ((b >> 16) & 0xff) * t;
  return (0xff << 24) | (bl << 16) | (g << 8) | r;
}

type Ink = number | ((under: number) => number);

/**
 * The whole backdrop: one screen-sized picture. The sky stays put while the
 * page scrolls over it, and the lake rises from below as the footer comes in.
 */
export class Scene {
  cols = 0;
  rows = 0;
  blocks: Block[] = [];
  out: Uint32Array = new Uint32Array(0);

  // The land never moves, so it is drawn once into two strips that sit right
  // above the waterline: far hills and peaks (which the mist drifts over) and
  // the near shore. 0 means nothing there.
  private back = new Uint32Array(0);
  private front = new Uint32Array(0);
  private landRows = 0;
  private unit = 0; // land height unit, in rows
  private peakTop = new Float32Array(0); // per column, for the mirror image
  private shoreTop = new Float32Array(0); // per column, how far the shore reflects
  private shoreInk = new Uint32Array(0);
  private heights = new Float32Array(0);
  private gaps = new Float32Array(0);
  private bcols = 0;
  private brows = 0;

  constructor(private pal: Palette) {}

  resize(cols: number, rows: number, out: Uint32Array) {
    this.cols = cols;
    this.rows = rows;
    this.out = out;
    this.bcols = Math.ceil(cols / 4);
    this.brows = Math.ceil(rows / 4);
    this.heights = new Float32Array(this.bcols * this.brows);
    this.gaps = new Float32Array(this.bcols * this.brows);
    this.unit = rows * clamp((cols / rows) * 0.66, 0.72, 1.06);
    this.landRows = Math.ceil(this.unit * 0.34) + 4;
    this.back = new Uint32Array(cols * this.landRows);
    this.front = new Uint32Array(cols * this.landRows);
    this.peakTop = new Float32Array(cols);
    this.shoreTop = new Float32Array(cols);
    this.shoreInk = new Uint32Array(cols);
    this.buildLand();
  }

  setPalette(pal: Palette) {
    this.pal = pal;
    if (this.cols) this.buildLand();
  }

  /**
   * @param t seconds since start
   * @param horizon waterline, in rows from the top (can be below the screen)
   * @param lake 0..1, how far the footer has come in
   */
  render(t: number, horizon: number, lake: number) {
    if (!this.cols) return;
    const { cols: W, rows: H, out, back, front, landRows: L, pal } = this;
    // The land and lake fade in over the first part of the footer's arrival
    const shown = smoothstep(0.02, 0.24, lake);
    const hz = Math.round(horizon);
    this.skyHeights(t, W < 160, lake > 0);
    const sky = Math.min(H, Math.max(0, hz));
    const sunX = W * pal.light.x;
    const sunY = hz - H * pal.light.y;
    const sunR = H * pal.light.size;
    const mistTop = H * 0.11;

    for (let y = 0; y < sky; y++) {
      const up = hz - 1 - y; // rows above the waterline
      const ly = L - 1 - up;
      const land = shown > 0 && ly >= 0;
      const misty = shown > 0 && up < mistTop;
      for (let x = 0; x < W; x++) {
        const b = bayer(x, y);
        const h = this.heights[(y >> 2) * this.bcols + (x >> 2)];
        // Middle and outer tones, the sun, then the text tone on top
        let col = b < this.part(h, 0.62) ? pal.sky[2] : pal.sky[1];
        if (shown > 0) col = this.glow(col, x, y, b, sunX, sunY, sunR, shown);
        const textPart = 1 - this.part(h, 0.3);
        if (b < textPart) {
          col = pal.sky[0];
          if (
            pal.night &&
            textPart > 0.99 &&
            this.gaps[(y >> 2) * this.bcols + (x >> 2)] > 9 &&
            hash(x + (x >> 6) * 23, y) > 0.9984
          )
            col = pal.star;
        }
        if (!land && !misty) {
          out[y * W + x] = col;
          continue;
        }
        const i = land ? ly * W + x : -1;
        const near = i >= 0 ? front[i] : 0;
        let art = near || (i >= 0 && back[i]) || col;
        if (!near && misty) art = this.mist(art, x, up, b, t);
        out[y * W + x] = shown < 1 ? mix(col, art, shown) : art;
      }
    }

    if (hz < H && shown > 0) {
      this.drawWater(t, hz, shown, sunX);
      if (shown > 0.6) {
        this.drawBoats(t, hz);
        this.drawDolphins(t, hz);
      }
    }
    // Birds only fly over the lake by day, never in the intro
    if (shown > 0.6 && !pal.night && pal.dim < 0.45) this.drawBirds(t, hz);
  }

  /** Dithered share (0..1, in quarters) of a height above a step. */
  private part(h: number, from: number): number {
    return clamp(Math.floor(((h - from) / 0.13) * 4) / 4);
  }

  /** The sun by day or the moon at night: a dithered disc low over the lake. */
  private glow(
    col: number,
    x: number,
    y: number,
    b: number,
    cx: number,
    cy: number,
    r: number,
    shown: number,
  ) {
    const [rim, mid, core] = this.pal.light.glow;
    const d = Math.hypot(x - cx, y - cy) / r;
    if (d >= 1) return col;
    const f = Math.pow(1 - d, 1.55) * shown;
    const q = Math.min(1, Math.floor(f * 8 + b) / 8);
    if (q <= 0) return col;
    if (q < 0.35) return mix(col, mix(col, rim, 0.6), q / 0.35);
    if (q < 0.72) return mix(mix(col, rim, 0.6), mid, (q - 0.35) / 0.37);
    return mix(mid, core, (q - 0.72) / 0.28);
  }

  /** Low mist that drifts sideways along the foot of the mountains. */
  private mist(col: number, x: number, up: number, b: number, t: number) {
    const u = up / this.rows;
    const band = smoothstep(0, 0.02, u) * (1 - smoothstep(0.035, 0.11, u));
    if (band <= 0) return col;
    const n = fbm(x * 0.011 - t * 0.035, up * 0.075 + 3);
    const amount = Math.floor(smoothstep(0.36, 0.66, n) * band * 5 + b) / 5;
    return amount > 0 ? mix(col, this.pal.mist, amount * 0.46) : col;
  }

  /** Soft distance, in cells, from a point to the nearest block of text. */
  private gap(x: number, y: number, reach: number): number {
    let gap = 400;
    for (const b of this.blocks) {
      let qx = Math.abs(x - b.x) - b.hw;
      const qy = Math.abs(y - b.y) - b.hh;
      if (qx > 0) qx *= reach;
      const d =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
        Math.min(Math.max(qx, qy), 0);
      // Melt neighbouring blocks together so the outline has no corners
      const m = Math.max(28 - Math.abs(gap - d), 0) / 28;
      gap = Math.min(gap, d) - m * m * 7;
    }
    return gap;
  }

  /** One sky height per 4x4 block: low near the words, cloud shapes further out. */
  private skyHeights(t: number, small: boolean, footer: boolean) {
    const reach = footer ? 0.85 : 0.55;
    const falloff = small ? 6 : footer ? 8 : 17;
    const zoom = small ? 1.5 : 1;
    for (let by = 0; by < this.brows; by++) {
      for (let bx = 0; bx < this.bcols; bx++) {
        const cx = bx * 4 + 2;
        const cy = by * 4 + 2;
        const px = cx * 0.0095 * zoom + 3.7 + t * 0.03;
        const py = cy * 0.019 * zoom + 1.9 - t * 0.004;
        const body =
          noise(px, py) * 0.6 +
          noise(px * 2.1 + 5.3, py * 2.1 + 5.3) * 0.27 +
          noise(px * 4.3 + 1.7, py * 4.3 + 1.7) * 0.13;
        const g = this.gap(cx, cy, reach);
        const press = Math.exp(-Math.max(g - 4, 0) / falloff);
        let h = 0.67 + (body - 0.5) * 2.4 - press * 0.66;
        // Next to the words the sky climbs gradually along a drifting, wavy edge
        const wave = noise(cx * 0.05 + 3 + t * 0.12, cy * 0.085 + 4);
        const edge = g - clamp((wave - 0.28) * 34, 0, 14);
        h = Math.min(h, 0.3 + (edge - 3) * 0.03);
        this.heights[by * this.bcols + bx] = h;
        this.gaps[by * this.bcols + bx] = g;
      }
    }
  }

  /** Height of the grassy shore, in rows, at a share of the width. */
  private bank(f: number): number {
    const left =
      smoothstep(0.36, 0, f) * (0.07 + (noise(f * 9, 1.5) - 0.5) * 0.022);
    const right =
      smoothstep(0.64, 1, f) * (0.074 + (noise(f * 9, 4.5) - 0.5) * 0.022);
    return (left + right) * this.unit;
  }

  /** Height of the dark wood behind the shore pines, in rows. */
  private grove(x: number): number {
    const f = x / this.cols;
    const base =
      (smoothstep(0.33, 0, f) * 0.09 + smoothstep(0.67, 1, f) * 0.088) *
      this.unit;
    if (base < 0.5) return 0;
    // A row of narrow spires along the top
    const step = this.cols / 76;
    const k = Math.floor(x / step);
    const r = hash(k, 47);
    const tip =
      r > 0.36
        ? Math.max(0, 1 - Math.abs((x / step - k) * 2 - 1) * 1.1) *
          (0.014 + r * 0.028) *
          this.unit
        : 0;
    return base + tip;
  }

  /** Draws everything that does not move, once per size or theme. */
  private buildLand() {
    const { cols: W, rows: H, landRows: L, unit: R, back, front, pal } = this;
    back.fill(0);
    front.fill(0);
    this.peakTop.fill(0);
    const put = (layer: Uint32Array, x: number, up: number, col: number) => {
      const y = L - 1 - up;
      if (x >= 0 && x < W && y >= 0 && y < L) layer[y * W + x] = col;
    };
    const lightRight = pal.light.x > 0.5;

    // The farthest ridge: a pale line of hills right on the horizon
    for (let x = 0; x < W; x++) {
      const f = x / W;
      const h = Math.round(
        (0.036 +
          0.02 * Math.sin(f * 6.4 + 0.6) +
          (noise(x * 0.05, 2.4) - 0.5) * 0.02) *
          R,
      );
      for (let up = 0; up < h; up++) {
        const t = up / h;
        put(back, x, up, bayer(x, up) < t * 0.8 + 0.1 ? pal.hills[0] : pal.air);
      }
      this.peakTop[x] = Math.max(this.peakTop[x], h);
    }

    // Two hazy ranges in the gap between the mountains, the far one first
    const nearRange = new Float32Array(W);
    for (let plane = 0; plane < 2; plane++) {
      const ridgeAt = (x: number) => {
        const f = x / W;
        const gap = smoothstep(0.1, 0.33, f) * smoothstep(0.93, 0.66, f);
        const ridge =
          noise(f * 5.2 + plane * 3.1, plane * 11 + 1) * 0.58 +
          noise(f * 13 + plane, plane * 5 + 2) * 0.28 +
          noise(f * 36, plane + 7) * 0.14;
        const h = plane
          ? 0.012 + 0.05 * ridge * ridge * 1.6
          : 0.04 + 0.07 * ridge;
        return h * R * gap;
      };
      for (let x = 0; x < W; x++) {
        const h = Math.round(ridgeAt(x));
        if (h < 1) continue;
        if (plane) nearRange[x] = h;
        else this.peakTop[x] = Math.max(this.peakTop[x], h);
        const slope = ridgeAt(x + 2) - ridgeAt(x - 2);
        const facing = lightRight ? slope < -0.4 : slope > 0.4;
        // Little treetops poke up along the near range
        const step = W / 130;
        const k = Math.floor(x / step);
        const tip =
          (1 - Math.abs((x / step - k) * 2 - 1)) * hash(k, 42) * 3.2 + 0.6;
        for (let up = 0; up < h; up++) {
          const haze = 1 - up / h;
          const q =
            Math.floor(
              clamp(haze * haze * (plane ? 0.62 : 0.78)) * 6 + bayer(x, up),
            ) / 6;
          let col = mix(pal.hills[plane + 1], pal.air, q * 0.55);
          if (!pal.night && facing && h - up <= 2)
            col = mix(col, pal.rock[4], 0.45);
          if (plane && up < tip) col = mix(pal.treeline, pal.air, 0.3);
          put(back, x, up, col);
        }
      }
    }

    // Craggy peaks, the ones further back first
    const order = [...PEAKS].sort((a, b) => Number(a[4]) - Number(b[4]));
    order.forEach(([c, ph, lw, rw, isFront], seed) => {
      const height = ph * R;
      const cx = c * W;
      for (let x = 0; x < W; x++) {
        const f = x / W;
        const cone = 1 - (f < c ? (c - f) / lw : (f - c) / rw);
        if (cone <= 0) continue;
        const crag =
          ((noise(x * 0.095, seed * 9 + 1) - 0.5) * 0.042 +
            (noise(x * 0.21, seed * 9 + 5) - 0.5) * 0.018 +
            Math.sin(x * 0.087 + seed * 4) * 0.014) *
          H *
          smoothstep(0.05, 0.35, cone);
        const top = Math.round(Math.max(0, cone * height + crag));
        this.peakTop[x] = Math.max(this.peakTop[x], top);
        for (let up = 0; up <= top; up++) {
          const b = bayer(x, up);
          const elev = up / height;
          // The ridge line leans away from the light on the way down
          const spine =
            cx +
            (noise(up * 0.085, seed * 5 + 2) - 0.5) * W * 0.036 -
            (top - up) * 0.12 * (W / H) * (lightRight ? 1 : -1);
          const lit = lightRight ? x >= spine : x <= spine;
          const dir = lightRight ? 1 : -1;
          const gully = fbm(
            (x - spine) * 0.1 + up * 0.07 * dir,
            up * 0.16 + seed * 3,
          );
          const rib = noise(x * 0.15 - up * 0.11 * dir, up * 0.1 + seed);
          let lum = lit ? 0.54 : 0.18;
          lum += (gully - 0.5) * 0.34 + (rib - 0.5) * 0.18;
          lum += elev * (lit ? 0.24 : 0.08);
          // A sliver of light along the crest on the shaded side
          const fromSpine = Math.abs(x - spine) / W;
          if (!lit && fromSpine < 0.016 && elev > 0.45)
            lum += 0.26 * (1 - fromSpine / 0.016);
          lum += (b - 0.5) * 0.22;
          const r = pal.rock;
          let col =
            lum > 0.84 && elev > 0.4
              ? r[5]
              : lum > 0.66
                ? r[4]
                : lum > 0.5
                  ? r[3]
                  : lum > 0.36
                    ? r[2]
                    : lum > 0.22
                      ? r[1]
                      : r[0];
          // Haze settles in the valley, and the back peaks sit in the air
          const valley = Math.exp((-up / R) * 18) * 0.24;
          col = mix(col, mix(pal.air, pal.rock[4], 0.55), valley);
          if (!isFront) col = mix(col, pal.air, 0.1);
          put(back, x, up, col);
        }
      }
    });

    // Dark wood behind the shore trees
    const groveH = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const h = Math.round(this.grove(x));
      groveH[x] = h;
      for (let up = 0; up < h; up++) put(front, x, up, pal.grove);
    }

    // Shore pines, the small ones first so the big ones stand in front
    for (const [c, half, tall] of PINES)
      this.pine(Math.round(c * W), half * W, tall * R, c * 97, lightRight);

    // Grassy banks sloping into the water
    for (let x = 0; x < W; x++) {
      const bh = this.bank(x / W);
      const top = Math.round(bh);
      for (let up = 0; up < top; up++) {
        const b = bayer(x, up);
        const patch = noise(x * 0.12, up * 0.28) + (b - 0.5) * 0.22;
        const gr = pal.grass;
        let col =
          top - up < 0.018 * R || patch > 0.78
            ? gr[0]
            : up < 0.014 * R || patch < 0.28
              ? gr[3]
              : patch > 0.54
                ? gr[1]
                : gr[2];
        // Rocks and bare earth along the waterline
        if (up < 0.028 * R && noise(x * 0.1 + 2.5, up * 0.2) > 0.68)
          col = up > 0.014 * R ? pal.dirt[0] : pal.dirt[1];
        if (up < 0.006 * R) col = mix(col, pal.grove, 0.4);
        put(front, x, up, col);
      }
      // How far the shore reflects in the water, and in which colour
      this.shoreTop[x] = Math.max(
        bh * 1.6,
        groveH[x] * 0.85,
        nearRange[x] * 0.9,
      );
      this.shoreInk[x] = bh > 1 ? pal.bankMirror : pal.mirror;
    }
  }

  /** One pine: stacked skirts of branches, lit on the side facing the light. */
  private pine(
    cx: number,
    half: number,
    tall: number,
    seed: number,
    lightRight: boolean,
  ) {
    const { cols: W, landRows: L, front, pal } = this;
    const base = Math.round(this.bank(cx / W) * 0.56);
    const put = (x: number, up: number, col: number) => {
      const y = L - 1 - up;
      if (x >= 0 && x < W && y >= 0 && y < L) front[y * W + x] = col;
    };
    const rows = Math.round(tall);
    const trunk = Math.max(1, Math.round(half * 0.13));
    for (let row = 0; row < rows; row++) {
      const rel = row / rows;
      const up = base + row;
      if (rel < 0.22)
        for (let dx = -trunk; dx <= trunk; dx++) put(cx + dx, up, pal.trunk);
      if (rel < 0.15) continue;
      const crown = (rel - 0.12) / 0.88;
      const tiers = 7.5;
      const tier = Math.floor(crown * tiers);
      const inTier = crown * tiers - tier; // 0 at the bottom of a skirt
      for (let side = -1; side <= 1; side += 2) {
        const reach = 0.76 + hash(tier + seed, side + 3) * 0.46;
        const width =
          half *
          (1 - Math.pow(crown, 0.92) * 0.88) *
          (0.58 + 0.42 * (1 - inTier)) *
          reach;
        for (let dx = side < 0 ? -1 : 0; Math.abs(dx) <= width; dx += side) {
          const x = cx + dx;
          const twig = noise(dx * (9 / half) + seed, crown * 14 + seed);
          if (Math.abs(dx) / width > 0.66 && twig < 0.36) continue;
          const lit = lightRight ? dx > -width * 0.08 : dx < width * 0.08;
          const lum =
            (lit ? 0.56 : 0.22) +
            (1 - inTier) * 0.22 +
            (twig - 0.45) * 0.28 +
            crown * 0.14 +
            (bayer(x, up) - 0.5) * 0.24;
          const g = pal.pine;
          put(
            x,
            up,
            lum > 0.78
              ? g[3]
              : lum > 0.6
                ? g[2]
                : lum > 0.4
                  ? g[1]
                  : g[0],
          );
        }
      }
    }
  }

  private drawWater(t: number, hz: number, shown: number, lightX: number) {
    const { cols: W, rows: H, out, pal } = this;
    const span = Math.max(1, H - hz);
    const night = pal.night;
    const tones = pal.water.length;
    const reach = pal.light.reach * (night ? 0.62 : 1);
    const pathAmount = 1 - pal.dim * 0.3;
    for (let y = Math.max(hz, 0); y < H; y++) {
      const down = y - hz;
      const d = (down + 0.5) / span;
      // Ripples are fine and flat far away, broad and open close by
      const row = Math.pow(d, 0.62);
      const fx = (0.085 - row * 0.055) * (1 + 0.15 * Math.sin(row * 7));
      // The path of light widens towards the viewer and waves row by row
      const pathW = W * (0.032 + 0.078 * d) * reach;
      const pathX = lightX - Math.sin(d * 54 - t * 2) * W * 0.003;
      const mistAmt = Math.exp(-d * 30) * 0.7;
      const deep = smoothstep(0.62, 1, d) * 0.7;
      const ripStrength = 0.4 - d * 0.14;
      for (let x = 0; x < W; x++) {
        const b = bayer(x, y);
        // Six depth tones, stepped with a dithered edge
        const wobble =
          (noise((x >> 2) * 0.13, (y >> 2) * 0.55 + 2) - 0.5) * 0.3;
        const level = clamp(Math.pow(d, 0.7) + wobble, 0, 0.999) * tones;
        let tone = Math.floor(level);
        if ((level - tone - 0.5) / 0.5 > b + 0.03) tone++;
        let col = pal.water[Math.min(tone, tones - 1)];

        const w1 = noise((x - W / 2) * fx + t * 0.26, row * 40 - t * 0.55);
        const w2 = noise(
          (x - W / 2) * fx * 1.8 - t * 0.18,
          row * 60 - t * 0.75,
        );
        const swell = w1 * 0.65 + w2 * 0.35 + (b - 0.5) * 0.16;
        const crest = swell > 0.56;
        if (crest) col = mix(col, pal.ripple, ripStrength);
        else if (swell < 0.36) col = mix(col, pal.trough, 0.3);

        // The mountains mirrored upside down, broken up by the ripples
        const mx = Math.round(
          x +
            (w1 - 0.5) * 0.022 * W * (0.3 + d) +
            Math.sin(down * 0.55 - t * 1.3),
        );
        const mh = this.peakTop[clamp(mx, 0, W - 1)] * 0.92;
        if (down < mh)
          col = mix(
            col,
            pal.mirror,
            (1 - (down / mh) * 0.55) * (crest ? 0.22 : 0.5),
          );

        // Dark bars under the shore, wavering
        const edge = this.shoreTop[x] * 0.78;
        if (edge > 1.5) {
          const dist = down + Math.sin(down * 0.68 + t * 1.9 + x * 0.08) * 0.65;
          if (dist < edge && noise(x * 0.2, down * 0.45 - t * 0.8) > 0.36)
            col = mix(col, this.shoreInk[x], (1 - down / edge) * 0.48);
        }

        // Light on the water: a solid core that breaks up towards its edges
        const off = (x - pathX) / pathW;
        if (off > -1.7 && off < 1.7) {
          const sparkle = noise(x * 0.1 + t * 0.2, d * 52 - t * 1.4);
          const v =
            Math.exp(-off * off * 1.5) * (0.6 + sparkle * 0.6 + (1 - d) * 0.2);
          const hit = v + (b - 0.5) * 0.3;
          if (hit > 0.4) {
            const ink =
              hit > 0.98 ? pal.path[2] : b < 0.3 ? pal.path[1] : pal.path[0];
            col = mix(col, ink, pathAmount * (night ? 0.75 : 1));
          }
        }

        // The far edge melts into the haze; the near water deepens
        col = mix(col, pal.haze, mistAmt);
        col = mix(col, pal.depths, deep);
        const i = y * W + x;
        out[i] = shown < 1 ? mix(out[i], col, shown) : col;
      }
    }
  }

  private sprite(
    art: string[],
    x: number,
    y: number,
    inks: Record<string, Ink>,
    floor = Infinity,
  ) {
    const { cols, rows, out } = this;
    art.forEach((line, dy) => {
      for (let dx = 0; dx < line.length; dx++) {
        const ink = inks[line[dx]];
        const px = x + dx;
        const py = y + dy;
        if (!ink || px < 0 || px >= cols || py < 0 || py >= rows || py >= floor)
          continue;
        const i = py * cols + px;
        out[i] = typeof ink === "number" ? ink : ink(out[i]);
      }
    });
  }

  /** Bounces a distance back and forth between 0 and range. */
  private pingPong(d: number, range: number): [number, number] {
    const p = ((d % (2 * range)) + 2 * range) % (2 * range);
    return p < range ? [p, 1] : [2 * range - p, -1];
  }

  private drawBoats(t: number, hz: number) {
    const { cols: W, rows: H, out, pal } = this;
    const span = H - hz;
    const inks: Record<string, Ink> = {
      M: pal.hull,
      L: pal.sail[0],
      S: pal.sail[1],
      s: pal.sail[2],
      H: pal.hull,
      W: pal.sail[2],
    };
    const lo = LAKE_FROM * W;
    const range = (LAKE_TO - LAKE_FROM) * W;
    BOATS.forEach((boat, i) => {
      const art0 = boat.depth < 0.12 ? BOAT_TINY : boat.depth < 0.25 ? BOAT_SMALL : BOAT;
      // Slow drift to one side, then back the other way
      const [along, dir] = this.pingPong(boat.start * range + boat.speed * t, range);
      const art = dir > 0 ? art0 : flip(art0);
      const x = Math.round(lo + along - art[0].length / 2);
      const bob = Math.sin(t * 0.9 + i * 2.1) > 0.45 ? 1 : 0;
      // The hull's bottom row rests on the waterline
      const waterY = Math.round(hz + boat.depth * span) + bob;
      const y = waterY - art.length;
      // Far boats sit in the haze
      const fade = boat.depth < 0.12 ? 0.4 : boat.depth < 0.25 ? 0.15 : 0;
      const ink: Record<string, Ink> = {};
      for (const k in inks) {
        const c = inks[k] as number;
        ink[k] = fade ? (u) => mix(mix(c, pal.haze, fade), u, 0.1) : c;
      }
      this.sprite(art, x, y, ink);
      // Reflection: the boat upside down below the hull, wavering sideways
      const rows = Math.min(art.length, 7);
      for (let k = 0; k < rows; k++) {
        const line = art[art.length - 1 - k];
        const ry = waterY + k;
        if (ry >= H) break;
        const sway = Math.sin(t * 1.6 + k * 1.7 + i) > 0.35 ? 1 : 0;
        const amt = (0.42 - k * 0.05) * (1 - fade);
        for (let dx = 0; dx < line.length; dx++) {
          const ch = line[dx];
          if (ch === ".") continue;
          const px = x + dx + sway;
          if (px < 0 || px >= W) continue;
          const src = inks[ch] as number;
          const idx = ry * W + px;
          out[idx] = mix(out[idx], src, amt);
        }
      }
    });
  }

  private drawDolphins(t: number, hz: number) {
    const { cols: W, rows: H, pal } = this;
    const span = H - hz;
    const [body, back, belly, fin, eye] = pal.dolphin;
    const inks = { D: body, h: back, w: belly, o: fin, e: eye };
    FISHES.forEach((fish) => {
      const f = ((t + fish.offset) % fish.every) / 1.8; // 1.8s in the air
      if (f >= 1) return;
      const water = Math.round(hz + fish.depth * span);
      const x = Math.round(fish.x * W + f * 16);
      const lift = Math.round(Math.sin(f * Math.PI) * 8);
      const pose = FISH[f < 0.3 ? 0 : f < 0.7 ? 1 : 2];
      // Rising it starts under the surface, falling it ends there
      const y =
        f < 0.3
          ? water - pose.length + 2 - lift
          : f < 0.7
            ? water - pose.length - lift + 1
            : water - lift - 1;
      this.sprite(pose, x - 6, y, inks, water);
      // Splash where it breaks the surface and where it lands
      if (f < 0.16 || f > 0.84) {
        const sx = f < 0.16 ? x - 5 : x + 2;
        const drop = pal.sail[1];
        const up = Math.round((f < 0.16 ? f : 1 - f) * 12);
        this.sprite(["w...w", ".w.w.", "wwwww"], sx, water - 2 - (up > 1 ? 1 : 0), {
          w: drop,
        });
        this.sprite(["wwwwwwww"], sx - 1, water, { w: mix(pal.ripple, drop, 0.4) });
      }
    });
  }

  private drawBirds(t: number, hz: number) {
    const { cols: W, unit, pal } = this;
    const [body, wing, dark, head, beak] = pal.bird;
    const inks = { b: body, t: wing, k: dark, g: head, y: beak };
    BIRDS.forEach((bird, i) => {
      const wrap = W + 24;
      const x = Math.round((((bird.x * W + bird.speed * t) % wrap) + wrap) % wrap) - 12;
      const y = Math.round(
        hz - unit * (0.07 + bird.y * 0.16) + Math.sin(t * 0.7 + i) * 2,
      );
      // Birds keep out of the open sky around the words
      if (this.gap(x + 5, y + 3, 0.7) < 4) return;
      // Down, level, up, level again: the beat of a wing
      const beat = [0, 1, 2, 3, 2, 1][Math.floor(t * 4 + bird.frame) % 6];
      const art = bird.speed < 0 ? flip(BIRD[beat]) : BIRD[beat];
      this.sprite(art, x, y, inks);
    });
  }
}
