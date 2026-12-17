import { bayer, clamp, fbm, hash, noise, smoothstep } from "./noise";
import type { Palette } from "./palette";
import { BIRD, BOAT, BOAT_SMALL } from "./sprites";

/** Size of one art cell in CSS pixels. */
export const CELL = 4;

/** A block of text, in art cells, that the clouds should keep clear of. */
export type Rect = { x0: number; y0: number; x1: number; y1: number };

export type Variant = "sky" | "lake";

// Height map limits between the three sky tones, and how wide the dithered
// blend before each limit is.
const TONE_STEPS: [number, number][] = [
  [0.34, 0.12],
  [0.7, 0.12],
];

const BOATS = [
  { depth: 0.1, x: 0.44, speed: 0.7, small: true },
  { depth: 0.24, x: 0.6, speed: -0.5, small: true },
  { depth: 0.46, x: 0.28, speed: 0.45, small: false },
  { depth: 0.7, x: 0.7, speed: -0.6, small: false },
];

const BIRDS = [
  { y: 0.5, x: 0.15, speed: 6 },
  { y: 0.58, x: 0.62, speed: 4.5 },
];

function mix(a: number, b: number, t: number): number {
  const s = 1 - t;
  const r = (a & 0xff) * s + (b & 0xff) * t;
  const g = ((a >> 8) & 0xff) * s + ((b >> 8) & 0xff) * t;
  const bl = ((a >> 16) & 0xff) * s + ((b >> 16) & 0xff) * t;
  return (0xff << 24) | (bl << 16) | (g << 8) | r;
}

export class Scene {
  cols = 0;
  rows = 0;
  horizon = 0;
  rects: Rect[] = [];
  out: Uint32Array = new Uint32Array(0);

  private land = new Uint32Array(0); // mountains, trees and banks; 0 is sky
  private heights = new Float32Array(0); // sky height map, one value per 4x4 block
  private bcols = 0;
  private brows = 0;
  private mountain = 0; // tallest mountain, in cells

  constructor(
    readonly variant: Variant,
    private pal: Palette,
  ) {}

  resize(cols: number, rows: number, out: Uint32Array) {
    this.cols = cols;
    this.rows = rows;
    this.out = out;
    this.bcols = Math.ceil(cols / 4);
    this.brows = Math.ceil(rows / 4);
    this.heights = new Float32Array(this.bcols * this.brows);
    if (this.variant === "lake") {
      // Water keeps a steady depth so tall phone layouts still fit the words above it
      this.horizon = rows - Math.round(Math.min(Math.max(rows * 0.3, 40), 72));
      this.mountain = Math.min(this.horizon * 0.5, cols * 0.42);
      this.land = new Uint32Array(cols * rows);
      this.buildLand();
    }
  }

  setPalette(pal: Palette) {
    this.pal = pal;
    if (this.variant === "lake" && this.cols) this.buildLand();
  }

  render(t: number) {
    if (!this.cols) return;
    this.skyHeights(t);
    const { cols, out, land, pal } = this;
    const skyRows = this.variant === "lake" ? this.horizon : this.rows;

    for (let y = 0; y < skyRows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (land[i]) {
          out[i] = land[i];
          continue;
        }
        const tone = this.skyTone(x, y);
        out[i] = pal.sky[tone];
        // A few stars at night, away from the words
        if (pal.night && tone > 0 && hash(x, y) > 0.993) {
          if ((hash(x, y + 7) + t * 0.15) % 1 > 0.3) out[i] = pal.star;
        }
      }
    }

    if (this.variant === "lake") {
      if (pal.night) this.drawMoon();
      this.drawWater(t);
      this.drawBoats(t);
      if (!pal.night) this.drawBirds(t);
    }
  }

  /** Soft distance, in cells, from a point to the nearest block of text. */
  private gap(x: number, y: number): number {
    const k = 5;
    let sum = 0;
    for (const r of this.rects) {
      // Measured shorter sideways, so the clearing is wider than it is tall
      const dx = Math.max(r.x0 - x, 0, x - r.x1) * 0.55;
      const dy = Math.max(r.y0 - y, 0, y - r.y1);
      sum += Math.exp(-Math.hypot(dx, dy) / k);
    }
    return sum > 0 ? -k * Math.log(sum) : 999;
  }

  /** One height per 4x4 block: low next to the text, cloud shapes further out. */
  private skyHeights(t: number) {
    const reach = this.variant === "sky" ? 24 : 10;
    const nearHorizon = this.variant === "lake" ? this.horizon / 4 : Infinity;
    for (let by = 0; by < this.brows; by++) {
      for (let bx = 0; bx < this.bcols; bx++) {
        const g = this.gap(bx * 4 + 2, by * 4 + 2);
        let h = 0;
        if (g > 1.5) {
          const body = fbm(bx * 0.13 + t * 0.05, by * 0.19 + 3.1);
          const press = Math.exp(-Math.max(g - 2, 0) / reach);
          const edge = (noise(bx * 0.21 - t * 0.04, by * 0.27 + 8) - 0.5) * 0.3;
          h = 0.58 + (body - 0.5) * 2.4 - press * 0.95 + edge;
          // No stray patches in the gaps between lines of text
          if (g < 7) h = Math.min(h, 0.2);
          // Calmer sky just above the mountains
          if (by > nearHorizon * 0.7) h = Math.min(h, 0.66);
        }
        this.heights[by * this.bcols + bx] = h;
      }
    }
  }

  /** Which of the three sky tones a cell gets: flat, or one even dither pattern. */
  private skyTone(x: number, y: number): number {
    const h = this.heights[(y >> 2) * this.bcols + (x >> 2)];
    const b = bayer(x, y);
    let tone = 0;
    for (const [limit, band] of TONE_STEPS) {
      if (h >= limit) {
        tone++;
        continue;
      }
      const amount = Math.floor(((h - (limit - band)) / band) * 4) / 4;
      if (b < amount) tone++;
      break;
    }
    return tone;
  }

  private bankHeight(x: number): number {
    const f = x / this.cols;
    const left = smoothstep(0.36, 0, f) * (0.1 + Math.sin(f * 16) * 0.015);
    const right = smoothstep(0.64, 1, f) * (0.11 + Math.cos(f * 15) * 0.015);
    return (left + right) * this.mountain;
  }

  /** Draws everything that does not move into `land`, once per size or theme. */
  private buildLand() {
    const { cols: W, horizon: hz, mountain: mh, land, pal } = this;
    land.fill(0);
    const put = (x: number, y: number, col: number) => {
      if (x >= 0 && x < W && y >= 0 && y < hz) land[y * W + x] = col;
    };

    // Distant ranges, hazy and low
    for (let x = 0; x < W; x++) {
      const f = x / W;
      const ridge = Math.abs(((f * 4.2 + 0.3) % 1) * 2 - 1);
      const top = Math.round(
        hz - mh * (0.16 + ridge * 0.12 + noise(x * 0.15, 2) * 0.08),
      );
      for (let y = top; y < hz; y++) {
        const fade = (y - top) / Math.max(1, hz - top);
        put(x, y, bayer(x, y) < fade ? pal.haze[1] : pal.haze[0]);
      }
    }

    // Craggy peaks: [centre, height, left slope, right slope]. Outer ones last, in front.
    const peaks = [
      [0.23, 0.68, 0.12, 0.15],
      [0.78, 0.74, 0.15, 0.12],
      [0.07, 0.96, 0.16, 0.17],
      [0.94, 1.0, 0.17, 0.15],
    ];
    peaks.forEach(([c, ph, lw, rw], seed) => {
      const height = ph * mh;
      for (let x = 0; x < W; x++) {
        const f = x / W;
        const base = 1 - (f < c ? (c - f) / lw : (f - c) / rw);
        if (base <= 0) continue;
        const jag =
          (noise(x * 0.35, seed * 9) - 0.5) * 0.14 +
          (noise(x * 1.2, seed * 9 + 5) - 0.5) * 0.06;
        const top = Math.round(hz - (base + jag * base) * height);
        for (let y = top; y < hz; y++) {
          const elev = (hz - y) / height;
          const spine = c * W + (noise(y * 0.2, seed * 3) - 0.5) * 5;
          const lit = x > spine;
          let lum = lit ? 0.62 : 0.3;
          lum +=
            (noise(x * 0.5 + y * 0.3 * (lit ? 1 : -1), y * 0.4 + seed) - 0.5) *
            0.35;
          if (elev > 0.68 + (noise(x * 0.4, y * 0.2 + seed) - 0.5) * 0.3)
            lum += 0.5;
          lum += (bayer(x, y) - 0.5) * 0.2;
          put(
            x,
            y,
            lum < 0.25
              ? pal.rock[2]
              : lum < 0.5
                ? pal.rock[1]
                : lum < 0.82
                  ? pal.rock[0]
                  : pal.snow,
          );
        }
      }
    });

    // Dark forest behind the shore trees
    for (let x = 0; x < W; x++) {
      const f = x / W;
      const amount = smoothstep(0.34, 0, f) + smoothstep(0.66, 1, f);
      if (amount <= 0) continue;
      const spire = hash(x >> 1, 4);
      const h = amount * mh * 0.12 + (spire > 0.4 ? spire * 4 : 0) * amount;
      const top = Math.round(hz - this.bankHeight(x) - h);
      for (let y = top; y < hz; y++) {
        put(x, y, hash(x, y) > 0.8 ? pal.forest[1] : pal.forest[0]);
      }
    }

    // Shore pines, smaller ones first so bigger ones stand in front
    const pines: { x: number; h: number }[] = [];
    const count = Math.max(4, Math.round(W / 36));
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < count; i++) {
        const r = hash(i, side + 11);
        const f = side === 0 ? 0.015 + r * 0.29 : 0.695 + r * 0.29;
        const edge = side === 0 ? 1 - f / 0.3 : (f - 0.7) / 0.3;
        const h = (0.24 + hash(i, side + 21) * 0.2) * mh * (0.6 + edge * 0.7);
        pines.push({ x: Math.round(f * W), h });
      }
    }
    pines.sort((a, b) => a.h - b.h);
    for (const tree of pines) {
      const base = Math.round(hz - this.bankHeight(tree.x) * 0.5);
      const width = tree.h * 0.3;
      for (let y = 0; y < tree.h * 0.16; y++) put(tree.x, base - y, pal.trunk);
      for (let row = 0; row < tree.h * 0.9; row++) {
        const rel = row / (tree.h * 0.9);
        const tier = (rel * 6) % 1;
        const half = Math.round(
          width * (1 - rel * 0.92) * (0.55 + 0.45 * (1 - tier)),
        );
        const y = Math.round(base - tree.h * 0.1 - row);
        for (let dx = -half; dx <= half; dx++) {
          const lit = dx > 0 && bayer(tree.x + dx, y) < 0.75;
          put(tree.x + dx, y, lit ? pal.pine[1] : pal.pine[0]);
        }
      }
      put(tree.x, Math.round(base - tree.h), pal.pine[0]);
    }

    // Grassy banks sloping into the water
    for (let x = 0; x < W; x++) {
      const top = Math.round(hz - this.bankHeight(x));
      for (let y = top; y < hz; y++) {
        const col =
          y - top < 2
            ? pal.grass[0]
            : hash(x, y) > 0.88
              ? pal.grass[2]
              : pal.grass[1];
        put(x, y, col);
      }
    }
  }

  private drawMoon() {
    const { cols, out, pal } = this;
    const mx = Math.round(cols * 0.88);
    const my = Math.round(this.horizon * 0.14);
    if (this.gap(mx, my) < 8) return;
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        if (x * x + y * y <= 17) {
          const i = (my + y) * cols + mx + x;
          if (!this.land[i]) out[i] = pal.moon;
        }
      }
    }
  }

  private drawWater(t: number) {
    const { cols: W, rows: H, horizon: hz, out, land, pal } = this;
    const glintX = W * (pal.night ? 0.88 : 0.8);
    for (let y = hz; y < H; y++) {
      const d = (y - hz) / Math.max(1, H - hz);
      const band = d * 3;
      const lower = Math.floor(band);
      const wob = Math.round((noise(y * 0.7, t * 0.8) - 0.5) * 3);
      const mirror = hz - 1 - Math.floor((y - hz) * 1.15);
      const glintHalf = W * (pal.night ? 0.025 : 0.035) * (0.6 + d * 0.6);
      const glintShift = (noise(y * 0.35, t * 0.6) - 0.5) * glintHalf;
      for (let x = 0; x < W; x++) {
        const b = bayer(x, y);
        let col = pal.water[Math.min(lower + (b < band - lower ? 1 : 0), 3)];

        // The land, mirrored and softened by the water
        if (d < 0.6 && mirror >= 0) {
          const src = land[mirror * W + clamp(x + wob, 0, W - 1)];
          if (src) col = mix(src, col, 0.62 + d * 0.7);
        }

        const ripple = noise(x * 0.09 + t * 0.25 * (1 + d), y * 0.8);
        if (ripple > 0.7 && b < (ripple - 0.7) * 25) col = pal.streak;

        const off = Math.abs(x - glintX - glintShift);
        const sparkle = noise(x * 0.6, y * 1.3 + t * 1.5);
        if (
          (off < glintHalf && b < 0.4 + sparkle * 0.5) ||
          (off < glintHalf * 1.4 && b < 0.2)
        )
          col = pal.glint;

        out[y * W + x] = col;
      }
    }
  }

  private sprite(
    rows: string[],
    x: number,
    y: number,
    colours: Record<string, number>,
  ) {
    const { cols, rows: H, out } = this;
    rows.forEach((line, dy) => {
      for (let dx = 0; dx < line.length; dx++) {
        const col = colours[line[dx]];
        const px = x + dx;
        const py = y + dy;
        if (col && px >= 0 && px < cols && py >= 0 && py < H)
          out[py * cols + px] = col;
      }
    });
  }

  private drawBoats(t: number) {
    const { cols: W, rows: H, horizon: hz, pal } = this;
    const colours = {
      S: pal.sail[0],
      J: pal.sail[1],
      m: pal.hull,
      H: pal.hull,
    };
    BOATS.forEach((boat, i) => {
      const art = boat.small ? BOAT_SMALL : BOAT;
      const span = W + 24;
      const x =
        Math.round((((boat.x * W + boat.speed * t) % span) + span) % span) - 12;
      const bob = Math.sin(t * 1.4 + i * 2) > 0.6 ? 1 : 0;
      const y = Math.round(hz + boat.depth * (H - hz)) - art.length + 1 + bob;
      this.sprite(art, x, y, colours);
    });
  }

  private drawBirds(t: number) {
    const { cols: W, horizon: hz, pal } = this;
    BIRDS.forEach((bird, i) => {
      const span = W + 20;
      const x = Math.round((bird.x * W + bird.speed * t) % span) - 10;
      const y = Math.round(bird.y * hz + Math.sin(t * 0.7 + i) * 2);
      // Birds keep out of the open sky around the words
      if (this.gap(x + 3, y + 1) < 6) return;
      const frame = BIRD[Math.floor(t * 3 + i) % 2];
      this.sprite(frame, x, y, { B: pal.bird });
    });
  }
}
