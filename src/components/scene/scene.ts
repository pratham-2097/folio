import { bayer, clamp, hash, noise, smoothstep } from "./noise";
import type { Palette } from "./palette";
import { BIRD, BOAT, BOAT_SMALL, DOLPHIN } from "./sprites";

/** Size of one art cell in CSS pixels. */
export const CELL = 4;

/** A block of text in art cells: centre and half size. */
export type Block = { x: number; y: number; hw: number; hh: number };

const BOATS = [
  { depth: 0.12, x: 0.46, speed: 0.6, small: true },
  { depth: 0.3, x: 0.58, speed: -0.45, small: true },
  { depth: 0.5, x: 0.4, speed: 0.4, small: false },
  { depth: 0.78, x: 0.72, speed: -0.55, small: false },
];

const DOLPHINS = [
  { depth: 0.42, x: 0.3, every: 7, offset: 0 },
  { depth: 0.62, x: 0.52, every: 9, offset: 3.5 },
  { depth: 0.36, x: 0.62, every: 11, offset: 6 },
];

const BIRDS = [
  { y: 0.2, x: 0.08, speed: 3.2 },
  { y: 0.55, x: 0.55, speed: 2.4 },
  { y: 0.8, x: 0.82, speed: 2.8 },
];

function mix(a: number, b: number, t: number): number {
  const s = 1 - t;
  const r = (a & 0xff) * s + (b & 0xff) * t;
  const g = ((a >> 8) & 0xff) * s + ((b >> 8) & 0xff) * t;
  const bl = ((a >> 16) & 0xff) * s + ((b >> 16) & 0xff) * t;
  return (0xff << 24) | (bl << 16) | (g << 8) | r;
}

/**
 * The whole backdrop: one screen-sized picture. The sky stays put while the
 * page scrolls over it, and the lake rises from below as the footer comes in.
 */
export class Scene {
  cols = 0;
  rows = 0;
  blocks: Block[] = [];
  out: Uint32Array = new Uint32Array(0);

  // Everything that never moves (mountains, trees, banks), drawn once in a strip
  // that sits right above the waterline. 0 means sky shows through.
  private land = new Uint32Array(0);
  private landRows = 0;
  private mountain = 0;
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
    const landScale = clamp((cols / rows) * 0.66, 0.72, 1.06);
    this.mountain = rows * 0.28 * landScale;
    this.landRows = Math.ceil(this.mountain * 1.1) + 4;
    this.land = new Uint32Array(cols * this.landRows);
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
    const { cols, rows, out, land, landRows, pal } = this;
    // Keep the land below the words while they scroll into place
    let lowest = -Infinity;
    for (const b of this.blocks) lowest = Math.max(lowest, b.y + b.hh);
    const hz = Math.round(
      lake > 0 ? Math.max(horizon, lowest + this.mountain * 0.3) : horizon,
    );
    const landTop = hz - landRows;
    this.skyHeights(t, cols < 160, lake > 0.2);
    const sky = Math.min(rows, Math.max(0, hz));
    const sunX = cols * 0.8;
    const sunY = hz - this.mountain * 0.75;
    const sunR = rows * 0.15;

    for (let y = 0; y < sky; y++) {
      const ly = y - landTop;
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (ly >= 0 && land[ly * cols + x]) {
          out[i] = land[ly * cols + x];
          continue;
        }
        const b = bayer(x, y);
        const h = this.heights[(y >> 2) * this.bcols + (x >> 2)];
        // Middle and outer tones, then the text tone on top
        let col = b < this.part(h, 0.62) ? pal.sky[2] : pal.sky[1];
        if (lake > 0) col = this.glow(col, x, y, b, sunX, sunY, sunR, lake);
        const textPart = 1 - this.part(h, 0.3);
        if (b < textPart) {
          col = pal.sky[0];
          if (
            pal.night &&
            textPart > 0.99 &&
            this.gaps[(y >> 2) * this.bcols + (x >> 2)] > 9 &&
            hash(x + (x >> 6) * 23, y) > 0.9975
          )
            col = pal.star;
        }
        out[i] = col;
      }
    }

    if (hz < rows) {
      this.drawWater(t, hz);
      this.drawBoats(t, hz);
      this.drawDolphins(t, hz);
    }
    // Birds only fly over the lake, never in the intro
    if (lake > 0.3 && !pal.night) this.drawBirds(t, hz);
  }

  /** Dithered share (0..1, in quarters) of a height above a step. */
  private part(h: number, from: number): number {
    return clamp(Math.floor(((h - from) / 0.13) * 4) / 4);
  }

  /** The sun by day or the moon at night: a soft dithered glow low on the right. */
  private glow(
    col: number,
    x: number,
    y: number,
    b: number,
    cx: number,
    cy: number,
    r: number,
    lake: number,
  ) {
    const { pal } = this;
    const d = Math.hypot(x - cx, (y - cy) * 1.1) / (pal.night ? r * 0.5 : r);
    const f = Math.pow(clamp(1 - d), 1.6) * smoothstep(0.1, 0.5, lake);
    const q = Math.floor(f * 8 + b) / 8;
    if (q <= 0) return col;
    return q < 0.5
      ? mix(col, pal.glow[0], q * 2)
      : mix(pal.glow[0], pal.glow[1], (q - 0.5) * 2);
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

  private bankHeight(x: number): number {
    const f = x / this.cols;
    const left = smoothstep(0.36, 0, f) * (0.24 + Math.sin(f * 16) * 0.03);
    const right = smoothstep(0.64, 1, f) * (0.26 + Math.cos(f * 15) * 0.03);
    return (left + right) * this.mountain;
  }

  /** Draws everything that does not move, once per size or theme. */
  private buildLand() {
    const { cols: W, landRows: L, mountain: mh, land, pal } = this;
    land.fill(0);
    // `up` counts rows above the waterline: 0 is the row just above the water
    const put = (x: number, up: number, col: number) => {
      const y = L - 1 - up;
      if (x >= 0 && x < W && y >= 0 && y < L) land[y * W + x] = col;
    };

    // Two low, hazy ranges filling the gap between the mountains
    for (let plane = 0; plane < 2; plane++) {
      for (let x = 0; x < W; x++) {
        const f = x / W;
        const saw = (f * (4.3 - plane * 1.2) + plane * 0.44) % 1;
        const ridge = 1 - Math.abs(saw * 2 - 1);
        const h = Math.round(
          mh *
            (0.1 +
              ridge * (0.14 - plane * 0.05) +
              noise(x * 0.12, plane * 7) * 0.05),
        );
        for (let up = 0; up < h; up++) {
          const haze = up / Math.max(1, h);
          let col =
            bayer(x, up) < haze * (plane ? 0.5 : 0.8)
              ? pal.haze[0]
              : pal.haze[plane ? 2 : 1];
          // Tiny treetops along the nearer range
          if (plane === 1 && up < 1 + hash(x, 9) * 2) col = pal.forest[0];
          put(x, up, col);
        }
      }
    }

    // Craggy peaks: [centre, height, left slope, right slope]. Outer ones last, in front.
    const peaks = [
      [0.22, 0.72, 0.12, 0.15],
      [0.79, 0.64, 0.15, 0.13],
      [0.08, 1.0, 0.15, 0.17],
      [0.92, 0.9, 0.17, 0.15],
    ];
    peaks.forEach(([c, ph, lw, rw], seed) => {
      const height = ph * mh;
      for (let x = 0; x < W; x++) {
        const f = x / W;
        const base = 1 - (f < c ? (c - f) / lw : (f - c) / rw);
        if (base <= 0) continue;
        const jag =
          (noise(x * 0.3, seed * 9) - 0.5) * 0.16 +
          (noise(x * 1.1, seed * 9 + 5) - 0.5) * 0.06;
        const top = Math.round((base + jag * base) * height);
        for (let up = 0; up <= top; up++) {
          const elev = up / height;
          const spine = c * W + (noise(up * 0.2, seed * 3) - 0.5) * 5;
          const lit = x > spine;
          let lum = lit ? 0.6 : 0.3;
          lum +=
            (noise(x * 0.5 + up * 0.3 * (lit ? -1 : 1), up * 0.4 + seed) -
              0.5) *
            0.4;
          if (elev > 0.66 + (noise(x * 0.4, up * 0.2 + seed) - 0.5) * 0.3)
            lum += 0.5;
          lum += (bayer(x, up) - 0.5) * 0.22;
          put(
            x,
            up,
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
      const h =
        this.bankHeight(x) +
        amount * mh * 0.1 +
        (spire > 0.4 ? spire * 4 : 0) * amount;
      for (let up = 0; up < h; up++)
        put(x, up, hash(x, up) > 0.82 ? pal.forest[1] : pal.forest[0]);
    }

    // Shore pines, smaller ones first so bigger ones stand in front
    const pines: { x: number; h: number }[] = [];
    const count = Math.max(4, Math.round(W / 30));
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < count; i++) {
        const r = hash(i, side + 11);
        const f = side === 0 ? 0.01 + r * 0.3 : 0.69 + r * 0.3;
        const edge = side === 0 ? 1 - f / 0.31 : (f - 0.69) / 0.31;
        const h = (0.3 + hash(i, side + 21) * 0.22) * mh * (0.55 + edge * 0.6);
        pines.push({ x: Math.round(f * W), h });
      }
    }
    pines.sort((a, b) => a.h - b.h);
    for (const tree of pines) {
      const base = Math.round(this.bankHeight(tree.x) * 0.45);
      const width = tree.h * 0.28;
      for (let up = 0; up < tree.h * 0.14; up++)
        put(tree.x, base + up, pal.trunk);
      for (let row = 0; row < tree.h * 0.9; row++) {
        const rel = row / (tree.h * 0.9);
        const tier = (rel * 6.5) % 1;
        const half = Math.round(
          width * (1 - rel * 0.94) * (0.5 + 0.5 * (1 - tier)),
        );
        const up = Math.round(base + tree.h * 0.1 + row);
        for (let dx = -half; dx <= half; dx++) {
          const lit = dx > 0 && bayer(tree.x + dx, up) < 0.7;
          put(tree.x + dx, up, lit ? pal.pine[1] : pal.pine[0]);
        }
      }
      put(tree.x, Math.round(base + tree.h), pal.pine[0]);
    }

    // Grassy banks sloping into the water
    for (let x = 0; x < W; x++) {
      const top = Math.round(this.bankHeight(x));
      for (let up = 0; up < top; up++) {
        const col =
          top - up <= 2
            ? pal.grass[0]
            : hash(x, up) > 0.86
              ? pal.grass[2]
              : pal.grass[1];
        put(x, up, col);
      }
    }
  }

  private drawWater(t: number, hz: number) {
    const { cols: W, rows: H, out, land, landRows: L, pal } = this;
    const depth = Math.max(1, H * 0.3);
    const glintX = W * 0.8;
    for (let y = Math.max(hz, 0); y < H; y++) {
      const down = y - hz;
      const d = down / depth;
      // Long, slow swells: stretched noise drifting sideways
      const sway = Math.round((noise(y * 0.5, t * 0.5) - 0.5) * 2);
      const mirror = L - 1 - Math.floor(down * 1.2);
      // The path of light widens towards the viewer and wobbles row by row
      const half = W * (0.03 + d * 0.025);
      const shift = (noise(y * 0.3, t * 0.4) - 0.5) * half * 0.8;
      for (let x = 0; x < W; x++) {
        const b = bayer(x, y);
        const swell = noise(x * 0.045 + t * 0.12, y * 0.55) - 0.5;
        const level = clamp(0.15 + d * 0.8 + swell * 0.35, 0, 0.999) * 3;
        const lower = Math.floor(level);
        let col = pal.water[Math.min(lower + (b < level - lower ? 1 : 0), 3)];

        // Faint mirror image of the shore right under it
        if (mirror >= 0 && d < 0.3) {
          const src = land[mirror * W + clamp(x + sway, 0, W - 1)];
          if (src) col = mix(src, col, 0.72 + d);
        }

        // Short light and dark dashes that slide along
        const dash = noise(x * 0.16 - t * 0.35, y * 1.1 + 7);
        if (dash > 0.84 && b < 0.75) col = pal.streak;
        else if (dash < 0.16 && b < 0.5) col = pal.dash;

        // Sun or moon path
        const off = Math.abs(x - glintX - shift);
        if (off < half * 1.35) {
          const shimmer = noise(x * 0.5 + 3, y * 0.9 - t * 1.2);
          const inside = off < half;
          if (
            (inside && shimmer > 0.1) ||
            (!inside && b < 0.45 && shimmer > 0.35)
          )
            col = b < 0.3 && inside ? pal.glint[1] : pal.glint[0];
        }

        out[y * W + x] = col;
      }
    }
    // Dark line where the water meets the land
    if (hz >= 0 && hz < H) out.fill(pal.shore, hz * W, hz * W + W);
  }

  private sprite(
    art: string[],
    x: number,
    y: number,
    colours: Record<string, number>,
    floor = Infinity,
  ) {
    const { cols, rows, out } = this;
    art.forEach((line, dy) => {
      for (let dx = 0; dx < line.length; dx++) {
        const col = colours[line[dx]];
        const px = x + dx;
        const py = y + dy;
        if (col && px >= 0 && px < cols && py >= 0 && py < rows && py < floor)
          out[py * cols + px] = col;
      }
    });
  }

  private drawBoats(t: number, hz: number) {
    const { cols: W, rows: H, pal } = this;
    const depth = H * 0.3;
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
      // The waterline sits under the hull; reflection rows hang below it
      const hull = art.findIndex((line) => line.includes("H"));
      const y = Math.round(hz + boat.depth * depth) - hull - 1 + bob;
      this.sprite(art, x, y, colours);
    });
  }

  private drawDolphins(t: number, hz: number) {
    const { cols: W, rows: H, pal } = this;
    const depth = H * 0.3;
    const colours = { D: pal.dolphin[0], W: pal.dolphin[1] };
    DOLPHINS.forEach((dolphin) => {
      const f = ((t + dolphin.offset) % dolphin.every) / 1.4; // 1.4s in the air
      if (f >= 1) return;
      const water = Math.round(hz + dolphin.depth * depth);
      const x = Math.round(dolphin.x * W + f * 12);
      const y = water - Math.round(Math.sin(f * Math.PI) * 6) - 4;
      const frame = DOLPHIN[f < 0.35 ? 0 : f < 0.65 ? 1 : 2];
      this.sprite(frame, x, y, colours, water);
      // A small splash where it leaves and enters the water
      if (f < 0.15 || f > 0.85) {
        const sx = f < 0.15 ? x + 1 : x + 7;
        this.sprite(["S.S", ".S."], sx - 1, water - 1, { S: pal.streak });
      }
    });
  }

  private drawBirds(t: number, hz: number) {
    const { cols: W, mountain, pal } = this;
    BIRDS.forEach((bird, i) => {
      const span = W + 20;
      const x = Math.round((bird.x * W + bird.speed * t) % span) - 10;
      const y = Math.round(
        hz - mountain * (0.25 + bird.y * 0.5) + Math.sin(t * 0.7 + i) * 2,
      );
      // Birds keep out of the open sky around the words
      if (this.gap(x + 4, y + 1, 0.7) < 6) return;
      const frame = BIRD[Math.floor(t * 2.5 + i) % 2];
      this.sprite(frame, x, y, { B: pal.bird, d: pal.trunk });
    });
  }
}
