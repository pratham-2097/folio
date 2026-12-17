// Colours are packed as 0xAABBGGRR so they can be written straight into ImageData.
function c(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return (0xff << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16);
}

export type Palette = {
  night: boolean;
  sky: [number, number, number]; // behind the text, middle, outer
  star: number;
  moon: number;
  haze: [number, number];
  rock: [number, number, number];
  snow: number;
  forest: [number, number];
  grass: [number, number, number];
  pine: [number, number];
  trunk: number;
  water: [number, number, number, number];
  streak: number;
  glint: number;
  sail: [number, number];
  hull: number;
  bird: number;
};

export const day: Palette = {
  night: false,
  sky: [c("#ffffff"), c("#a7cef7"), c("#72a6ea")],
  star: c("#ffffff"),
  moon: c("#ffffff"),
  haze: [c("#a3bad9"), c("#839fc6")],
  rock: [c("#b7c2d4"), c("#7688a8"), c("#4d5e80")],
  snow: c("#f2f5fa"),
  forest: [c("#2f4b3b"), c("#3e6148")],
  grass: [c("#7dab62"), c("#5f8c4b"), c("#4b7540")],
  pine: [c("#23412c"), c("#3f6c46")],
  trunk: c("#4b3327"),
  water: [c("#6d92c0"), c("#5780b1"), c("#436b9f"), c("#345a8c")],
  streak: c("#8aabd3"),
  glint: c("#ebdfae"),
  sail: [c("#f6f3eb"), c("#d9d3c5")],
  hull: c("#1d2331"),
  bird: c("#283141"),
};

export const night: Palette = {
  night: true,
  sky: [c("#0f2462"), c("#193d8b"), c("#0a1a4c")],
  star: c("#e9eefc"),
  moon: c("#f3efdf"),
  haze: [c("#24365f"), c("#1c2c53")],
  rock: [c("#3b4d76"), c("#27375b"), c("#1a2745")],
  snow: c("#91a1c7"),
  forest: [c("#0f2124"), c("#16302c")],
  grass: [c("#1f3c2d"), c("#173024"), c("#11261c")],
  pine: [c("#0b1a15"), c("#183126")],
  trunk: c("#15100f"),
  water: [c("#1b3667"), c("#152d59"), c("#10244a"), c("#0b1b3c")],
  streak: c("#294b83"),
  glint: c("#dbe2f3"),
  sail: [c("#c9cfdd"), c("#9aa3b8")],
  hull: c("#070a12"),
  bird: c("#c9cfdd"),
};
