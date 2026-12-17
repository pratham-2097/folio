// Tiny hand-drawn sprites. Each letter is one 4px art cell; "." is empty.
// D dolphin back, W dolphin belly, S main sail, J front sail, m mast, H hull, B bird.

export const BOAT = [
  "....m.....",
  "...Sm.....",
  "..SSm.J...",
  ".SSSmJJ...",
  "SSSSmJJJ..",
  "....m.....",
  "HHHHHHHHHH",
  ".HHHHHHHH.",
];

export const BOAT_SMALL = ["..m..", ".Sm..", "SSmJ.", "HHHHH"];

export const BIRD = [
  ["B.....B", ".B...B.", "..BBB.."],
  ["...B...", ".BBBBB.", "B.....B"],
];

// Rising, top of the leap, diving back in
export const DOLPHIN = [
  ["......DD", "....DDDD", "..DDDDW.", ".DDDW...", "DD......"],
  ["...DD...", ".DDDDDD.", "DDWWWWDD", "D......D"],
  ["DD......", "DDDD....", ".WDDDD..", "...WDDD.", "......DD"],
];
