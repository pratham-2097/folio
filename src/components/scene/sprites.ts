// Tiny hand-drawn sprites. Each letter is one 4px art cell; "." is empty.

// Sailboats. L sunlit sail tip, S sail, s sail in shadow, H hull, r reflection.
export const BOAT = [
  "...L.....",
  "...S...L.",
  "..SS...S.",
  "..SS..SS.",
  ".SSS..SS.",
  ".sss..ss.",
  "HHHHHHHHH",
  ".HHHHHHH.",
  "..rrrrr..",
  "...rrr...",
];

export const BOAT_SMALL = [
  "....L..",
  ".L..S..",
  ".S..SS.",
  ".s..ss.",
  "HHHHHHH",
  ".rrrrr.",
];

// A leap in three poses. D body, h back, w belly, o fin and tail, e eye.
export const DOLPHIN = [
  [
    ".......hh.",
    "......hDDe",
    "....hDDDw.",
    "..oDDDww..",
    ".oDDw.....",
    "oo........",
  ],
  ["...hhh.....", "..hDDDDhh..", ".oDDDDDDDe.", "oDwwwwwDDDD", "o.......ww."],
  [
    "oo........",
    ".oDDh.....",
    "..DDDDh...",
    "...wDDDDh.",
    "....wwDDe.",
    "......wDD.",
  ],
];

// Flying right, wings up then down. b body, t wing, k tail, g head, y beak.
export const BIRD = [
  ["..tt.....", "...ttt...", "kbbbtbgg.", "..bbbbggy"],
  [".........", "kbbbbbgg.", "..tttbggy", "...tt...."],
];
