// Colours are packed as 0xAABBGGRR so they can be written straight into ImageData.
function c(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return (0xff << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16);
}

export type Palette = {
  night: boolean;
  sky: [number, number, number]; // behind the text, middle, outer
  star: number;
  /** Sun or moon: where it sits across the frame (0..1), its size, and its glow from rim to core */
  light: { x: number; size: number; glow: [number, number, number] };
  air: number; // far haze
  mist: number; // low mist drifting over the valley
  hills: [number, number, number]; // farthest ridge, far range, near range
  treeline: number;
  rock: [number, number, number, number]; // deep, mid, lit, snow
  grove: number;
  pine: [number, number, number]; // shade, mid, lit
  trunk: number;
  grass: [number, number, number]; // lit, mid, shadow
  dirt: [number, number];
  water: [number, number, number, number]; // shallow to deep
  ripple: number;
  mirror: number;
  bankMirror: number;
  haze: number; // the far edge of the lake
  depths: number; // the water nearest the viewer
  path: [number, number]; // light on the water
  sail: [number, number, number];
  hull: number;
  dolphin: [number, number, number, number, number]; // body, back, belly, fin, eye
  bird: [number, number, number, number, number]; // body, wing, dark, head, beak
};

export const day: Palette = {
  night: false,
  sky: [c("#fcf9f4"), c("#9ec7f3"), c("#5592e2")],
  star: c("#ffffff"),
  light: {
    x: 0.81,
    size: 0.12,
    glow: [c("#e1e4dc"), c("#f0e7c9"), c("#fbf4df")],
  },
  air: c("#a6bcd8"),
  mist: c("#c8d5e3"),
  hills: [c("#a3b9d6"), c("#93aed3"), c("#7d9dc8")],
  treeline: c("#56707f"),
  rock: [c("#3c526f"), c("#4f698b"), c("#8598b6"), c("#d3dbe0")],
  grove: c("#2a3b3d"),
  pine: [c("#243336"), c("#394b2e"), c("#7a925e")],
  trunk: c("#3e3a39"),
  grass: [c("#86a368"), c("#506940"), c("#2a3b3d")],
  dirt: [c("#71664d"), c("#3e3c3f")],
  water: [c("#4d6f8d"), c("#41668a"), c("#3b648b"), c("#2a527c")],
  ripple: c("#7d9bb0"),
  mirror: c("#45607a"),
  bankMirror: c("#34473f"),
  haze: c("#8fa7c5"),
  depths: c("#1d3b5c"),
  path: [c("#bebb9d"), c("#c6c2a3")],
  sail: [c("#f8e8b8"), c("#bcc0a8"), c("#5e7a8a")],
  hull: c("#1a1f2a"),
  dolphin: [
    c("#4a88cc"),
    c("#9ccbe6"),
    c("#d8e2e8"),
    c("#3a6496"),
    c("#10283c"),
  ],
  bird: [c("#6e4a34"), c("#8c7a4a"), c("#3a2418"), c("#c8c0b0"), c("#e8c060")],
};

export const night: Palette = {
  night: true,
  sky: [c("#0f2254"), c("#17336c"), c("#22488a")],
  star: c("#e9eefc"),
  light: {
    x: 0.38,
    size: 0.11,
    glow: [c("#2a3f74"), c("#7d8db8"), c("#dfe6f4")],
  },
  air: c("#1c2f5a"),
  mist: c("#1a2c58"),
  hills: [c("#1b2f5a"), c("#182c54"), c("#1a2f52")],
  treeline: c("#0e1a2a"),
  rock: [c("#142440"), c("#213a62"), c("#2f4c78"), c("#4a6088")],
  grove: c("#0c1418"),
  pine: [c("#0a0f18"), c("#16262a"), c("#2c4444")],
  trunk: c("#120e0e"),
  grass: [c("#2e4a4a"), c("#162a26"), c("#0c1418")],
  dirt: [c("#2c2a28"), c("#141416")],
  water: [c("#15253f"), c("#11213a"), c("#0d1b32"), c("#091528")],
  ripple: c("#2c4064"),
  mirror: c("#0c1830"),
  bankMirror: c("#0a1420"),
  haze: c("#1b2d4d"),
  depths: c("#050c1a"),
  path: [c("#46566e"), c("#56667f")],
  sail: [c("#c9cfdd"), c("#8a96aa"), c("#34445a")],
  hull: c("#05080e"),
  dolphin: [
    c("#2c4f80"),
    c("#5a7cae"),
    c("#8aa0c0"),
    c("#1c3458"),
    c("#060c18"),
  ],
  bird: [c("#6e4a34"), c("#8c7a4a"), c("#3a2418"), c("#c8c0b0"), c("#e8c060")],
};
