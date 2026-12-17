// Tiny hand-drawn sprites. Each letter is one 4px art cell; "." is empty.
// S sail, H hull, r reflection, B bird, D dolphin back, W dolphin belly.

export const BOAT = [
  ".....S...",
  "..S..SS..",
  "..SS.SS..",
  ".SSS.SSS.",
  "HHHHHHHHH",
  ".HHHHHHH.",
  "..rrrrr..",
  "...rrr...",
];

export const BOAT_SMALL = ["...S.", ".S.SS", "SS.SS", "HHHHH", ".rrr."];

// Wings up, then gliding. B feathers, d body.
export const BIRD = [
  ["B.......B", ".BB...BB.", "..BBdBB..", "....d...."],
  [".........", "BBBBdBBBB", "...BdB...", "........."],
];

export const DOLPHIN = [
  ["......DD", "....DDDD", "..DDDDW.", ".DDDW...", "DD......"],
  ["...DD...", ".DDDDDD.", "DDWWWWDD", "D......D"],
  ["DD......", "DDDD....", ".WDDDD..", "...WDDD.", "......DD"],
];
