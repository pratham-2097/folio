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
  haze: [number, number, number];
  glow: [number, number];
  dolphin: [number, number];
  rock: [number, number, number];
  snow: number;
  forest: [number, number];
  grass: [number, number, number];
  pine: [number, number];
  trunk: number;
  water: [number, number, number, number];
  streak: number;
  dash: number;
  shore: number;
  glint: [number, number];
  sail: [number, number];
  hull: number;
  bird: number;
};

export const day: Palette = {
  night: false,
  sky: [c("#fcf9f4"), c("#9ec7f3"), c("#5592e2")],
  star: c("#ffffff"),
  moon: c("#ffffff"),
  haze: [c("#b4c8e2"), c("#93abcf"), c("#7891bb")],
  glow: [c("#f4efd8"), c("#fdf8e8")],
  dolphin: [c("#5b92d4"), c("#cfe2f6")],
  rock: [c("#b7c2d4"), c("#7688a8"), c("#4d5e80")],
  snow: c("#f2f5fa"),
  forest: [c("#2f4b3b"), c("#3e6148")],
  grass: [c("#7dab62"), c("#5f8c4b"), c("#4b7540")],
  pine: [c("#23412c"), c("#3f6c46")],
  trunk: c("#4b3327"),
  water: [c("#5f87a9"), c("#4d779b"), c("#3f688d"), c("#325b80")],
  streak: c("#7397b6"),
  dash: c("#2c5173"),
  shore: c("#22384b"),
  glint: [c("#cbbd8f"), c("#ddd2ab")],
  sail: [c("#f6f3eb"), c("#d9d3c5")],
  hull: c("#1d2331"),
  bird: c("#6b4a33"),
};

export const night: Palette = {
  night: true,
  sky: [c("#0f2462"), c("#193d8b"), c("#0a1a4c")],
  star: c("#e9eefc"),
  moon: c("#f3efdf"),
  haze: [c("#2a3c66"), c("#22345c"), c("#1b2b50")],
  glow: [c("#3a4f86"), c("#d9def0")],
  dolphin: [c("#3c6aa8"), c("#a9c0e2")],
  rock: [c("#3b4d76"), c("#27375b"), c("#1a2745")],
  snow: c("#91a1c7"),
  forest: [c("#0f2124"), c("#16302c")],
  grass: [c("#1f3c2d"), c("#173024"), c("#11261c")],
  pine: [c("#0b1a15"), c("#183126")],
  trunk: c("#15100f"),
  water: [c("#1d3560"), c("#182e55"), c("#13274a"), c("#0e1f3d")],
  streak: c("#2a4775"),
  dash: c("#0b1a33"),
  shore: c("#0a1424"),
  glint: [c("#56688f"), c("#7d8db3")],
  sail: [c("#c9cfdd"), c("#9aa3b8")],
  hull: c("#070a12"),
  bird: c("#c9cfdd"),
};
