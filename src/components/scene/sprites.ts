// Hand-drawn sprites. Each character is one 4px art cell; "." is empty.

/** Mirrors a sprite left to right. */
export function flip(art: string[]): string[] {
  return art.map((line) => [...line].reverse().join(""));
}

// Sailboats. M mast, L sunlit sail edge, S sail, s sail in shadow,
// H hull, W hull stripe. Reflections are made from the picture itself.
export const BOAT = [
  "....M...M...",
  "....ML..ML..",
  "...MLL..MLL.",
  "...MLSS.MLSS",
  "...MLSSsMLSs",
  "..MLSSSsMLSs",
  "..MLSSSs.Lss",
  "HHHHHHHHHHHH",
  ".HWWWWWWWWH.",
  "..HHHHHHHH..",
];

export const BOAT_SMALL = [
  "..M.M..",
  ".ML.ML.",
  ".MLSMLS",
  ".MLSMLs",
  "HHHHHHH",
  ".HWWWH.",
];

export const BOAT_TINY = ["..M..", "..ML.", ".MLS.", "HHHHH"];

// A leaping fish: rising, over the top, and coming down.
// D body, h back, w belly, o fin and tail, e eye.
export const FISH = [
  [
    ".........hh.",
    "........hDDe",
    ".......hDDDw",
    "......hDDDw.",
    ".....ohDDw..",
    "..oohDDw....",
    ".ooowww.....",
    "oo.o........",
  ],
  [
    "....hhhhh....",
    "..hhDDDDDDh..",
    ".oohDDDDDDDDe",
    "oo.wwwwwDDDw.",
    ".o....ww.ww..",
  ],
  [
    "oo..........",
    ".oohh.......",
    "..hDDDh.....",
    "...wDDDDh...",
    "....wwDDDh..",
    "......wDDDe.",
    ".......wwDDD",
  ],
];

// A bird in flight, seen from the side with its head to the right, in four
// wing positions. b body, t wing, k wingtip and tail, g head, y beak.
export const BIRD = [
  [
    "k.........k",
    "tt.......tt",
    ".ttt...ttt.",
    "..ttbbbtt..",
    "...kbbbgy..",
    "...........",
  ],
  [
    "...........",
    "ktt.....ttk",
    ".tttbbbttt.",
    "...kbbbgy..",
    "...........",
    "...........",
  ],
  [
    "...........",
    "...........",
    "kttttbbtttk",
    "...kbbbgy..",
    "...........",
    "...........",
  ],
  [
    "...........",
    "...........",
    "...kbbbgy..",
    ".ttttbbttt.",
    "tt.......tt",
    "k.........k",
  ],
];
