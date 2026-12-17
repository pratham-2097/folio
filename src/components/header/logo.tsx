// "PP" monogram drawn on a pixel grid. Each letter is 6 cells wide and 7 tall,
// with 2-cell strokes so it reads as bold at small sizes.
const P = [
  "111110",
  "110011",
  "110011",
  "111110",
  "110000",
  "110000",
  "110000",
];

const CELL = 4;
const GAP = 1; // empty column between the letters

const cells = [0, 1].flatMap((letter) =>
  P.flatMap((row, y) =>
    [...row].flatMap((on, x) =>
      on === "1" ? [{ x: letter * (6 + GAP) + x, y }] : [],
    ),
  ),
);

const width = (6 * 2 + GAP) * CELL;
const height = 7 * CELL;

export function Logo() {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Pratham Prabhu"
    >
      <defs>
        {/* Dusk sky across the whole mark (not per pixel): blue on top, orange below */}
        <linearGradient
          id="logo-sky"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2={height}
        >
          <stop offset="0" stopColor="#1e3a8a" />
          <stop offset="0.55" stopColor="#6d5bd0" />
          <stop offset="1" stopColor="#f59e6b" />
        </linearGradient>
      </defs>
      <g fill="url(#logo-sky)">
        {cells.map(({ x, y }) => (
          <rect
            key={`${x}-${y}`}
            x={x * CELL}
            y={y * CELL}
            width={CELL - 0.6}
            height={CELL - 0.6}
          />
        ))}
      </g>
    </svg>
  );
}
