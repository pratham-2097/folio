// Colours are packed as 0xAABBGGRR so they can be written straight into ImageData.
function c(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return (0xff << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16);
}

/** Blend two packed colours, t = 0 gives a and t = 1 gives b. */
export function mixColor(a: number, b: number, t: number): number {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const s = 1 - t;
  const r = (a & 0xff) * s + (b & 0xff) * t;
  const g = ((a >> 8) & 0xff) * s + ((b >> 8) & 0xff) * t;
  const bl = ((a >> 16) & 0xff) * s + ((b >> 16) & 0xff) * t;
  return (0xff << 24) | (bl << 16) | (g << 8) | r;
}

export function hexColor(hex: string): number {
  return c(hex);
}

export type Palette = {
  night: boolean;
  /** 0 in full daylight, 1 in the dead of night (the light theme dims with the clock) */
  dim: number;
  sky: [number, number, number]; // behind the text, middle, outer
  star: number;
  /** Sun or moon: where it sits across the frame (0..1), its size, and its glow from rim to core */
  light: {
    x: number;
    /** Height above the waterline, as a share of the screen height */
    y: number;
    size: number;
    glow: [number, number, number];
    /** How wide the light on the water runs, 1 is the noon width */
    reach: number;
  };
  air: number; // far haze
  mist: number; // low mist drifting over the valley
  hills: [number, number, number]; // farthest ridge, far range, near range
  treeline: number;
  rock: [number, number, number, number, number, number]; // crevice, deep, mid, light, lit, snow
  grove: number;
  pine: [number, number, number, number]; // shade, dark, mid, lit
  trunk: number;
  grass: [number, number, number, number]; // lit, light, mid, shadow
  dirt: [number, number];
  water: [number, number, number, number, number, number]; // shallow to deep
  ripple: number;
  trough: number;
  mirror: number;
  bankMirror: number;
  haze: number; // the far edge of the lake
  depths: number; // the water nearest the viewer
  path: [number, number, number]; // light on the water, pale to bright
  sail: [number, number, number];
  hull: number;
  dolphin: [number, number, number, number, number]; // body, back, belly, fin, eye
  bird: [number, number, number, number, number]; // body, wing, dark, head, beak
};

export const day: Palette = {
  night: false,
  dim: 0,
  sky: [c("#fcf9f4"), c("#9cc8f4"), c("#609ce8")],
  star: c("#ffffff"),
  light: {
    x: 0.5,
    y: 0.145,
    size: 0.12,
    glow: [c("#e6ecf0"), c("#f4ecc8"), c("#fff8e0")],
    reach: 1,
  },
  air: c("#9cbfe6"),
  mist: c("#bcd6f0"),
  hills: [c("#88b0dc"), c("#6c98d0"), c("#5c84b8")],
  treeline: c("#486c90"),
  rock: [
    c("#2c4868"),
    c("#385470"),
    c("#486c90"),
    c("#5880b0"),
    c("#7ca0c8"),
    c("#d0dcec"),
  ],
  grove: c("#243438"),
  pine: [c("#1e2e32"), c("#2c4a30"), c("#3c5430"), c("#80a068")],
  trunk: c("#3e3a39"),
  grass: [c("#90b470"), c("#7aa05c"), c("#587444"), c("#284040")],
  dirt: [c("#706850"), c("#3c3c40")],
  water: [
    c("#5084a8"),
    c("#447498"),
    c("#3c6c94"),
    c("#386488"),
    c("#2e5c8a"),
    c("#285484"),
  ],
  ripple: c("#6a9cc0"),
  trough: c("#244c78"),
  mirror: c("#3a6288"),
  bankMirror: c("#2a4a50"),
  haze: c("#5c8cb0"),
  depths: c("#1f4a84"),
  path: [c("#bcc4ac"), c("#c4ccb4"), c("#d2dac2")],
  sail: [c("#fdf3d6"), c("#d9e2ea"), c("#7f9bb8")],
  hull: c("#0f1722"),
  dolphin: [
    c("#5aa6ea"),
    c("#c2e6f8"),
    c("#f0f6fa"),
    c("#2e68b0"),
    c("#10283c"),
  ],
  bird: [c("#2c3646"), c("#56667e"), c("#161e2c"), c("#e6eaee"), c("#f0b040")],
};

export const night: Palette = {
  night: true,
  dim: 1,
  sky: [c("#0f2254"), c("#17336c"), c("#22488a")],
  star: c("#e9eefc"),
  light: {
    x: 0.38,
    y: 0.145,
    size: 0.11,
    glow: [c("#2a3f74"), c("#7d8db8"), c("#dfe6f4")],
    reach: 1,
  },
  air: c("#1c2f5a"),
  mist: c("#1a2c58"),
  hills: [c("#1b2f5a"), c("#182c54"), c("#1a2f52")],
  treeline: c("#0e1a2a"),
  rock: [
    c("#0e1a30"),
    c("#142440"),
    c("#1c3052"),
    c("#2a4472"),
    c("#3a5a88"),
    c("#5a7098"),
  ],
  grove: c("#0c1418"),
  pine: [c("#080d14"), c("#0e1a1e"), c("#1a2e30"), c("#34504e")],
  trunk: c("#120e0e"),
  grass: [c("#385a54"), c("#2a4844"), c("#162a26"), c("#0c1418")],
  dirt: [c("#2c2a28"), c("#141416")],
  water: [
    c("#1a2e4c"),
    c("#162a46"),
    c("#132540"),
    c("#10213a"),
    c("#0d1b32"),
    c("#0a1629"),
  ],
  ripple: c("#2c4064"),
  trough: c("#07101f"),
  mirror: c("#0c1830"),
  bankMirror: c("#0a1420"),
  haze: c("#1b2d4d"),
  depths: c("#050c1a"),
  path: [c("#46566e"), c("#56667f"), c("#74849c")],
  sail: [c("#dfe4ee"), c("#a8b2c4"), c("#4a5a72")],
  hull: c("#05080e"),
  dolphin: [
    c("#2c4f80"),
    c("#5a7cae"),
    c("#8aa0c0"),
    c("#1c3458"),
    c("#060c18"),
  ],
  bird: [c("#2c3646"), c("#56667e"), c("#161e2c"), c("#e6eaee"), c("#f0b040")],
};
