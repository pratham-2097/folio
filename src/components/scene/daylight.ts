import { clamp, smoothstep } from "./noise";
import { day, hexColor as c, mixColor as mix, night } from "./palette";
import type { Palette } from "./palette";

type Mapper = (col: number) => number;

/** Applies a colour function to every colour in a palette, leaving the numbers alone. */
function recolour(p: Palette, f: Mapper): Palette {
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(p)) {
    if (key === "dim") out[key] = v;
    else if (typeof v === "number") out[key] = f(v);
    else if (Array.isArray(v)) out[key] = v.map((n: number) => f(n));
    else out[key] = v;
  }
  out.light = { ...p.light, glow: p.light.glow.map(f) };
  out.night = p.night;
  out.dim = p.dim;
  return out as Palette;
}

/** A colour from one palette pulled towards the same slot in another. */
function blend(a: Palette, b: Palette, t: number): Palette {
  const out: Record<string, unknown> = {};
  const B = b as unknown as Record<string, unknown>;
  for (const [key, v] of Object.entries(a)) {
    const w = B[key];
    if (typeof v === "number" && typeof w === "number" && key !== "dim")
      out[key] = mix(v, w, t);
    else if (Array.isArray(v) && Array.isArray(w))
      out[key] = v.map((n: number, i: number) => mix(n, w[i], t));
    else out[key] = v;
  }
  out.light = {
    ...a.light,
    glow: a.light.glow.map((n, i) => mix(n, b.light.glow[i], t)),
  };
  out.night = false;
  out.dim = t;
  return out as Palette;
}

/** Hour of the visitor's clock, with minutes as a fraction. */
export function clockHour(): number {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}

/**
 * ?hour=18 (or 18.5) pins the time of day so the lighting can be checked.
 * It only changes the picture, and is ignored if the value is not a number.
 */
export function hourFromUrl(): number | null {
  if (typeof location === "undefined") return null;
  const v = new URLSearchParams(location.search).get("hour");
  if (v === null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? ((n % 24) + 24) % 24 : null;
}

const MORNING = {
  sky: c("#f4cfc8"),
  hi: c("#f7d6b0"),
  cool: c("#9aa4dc"),
  path: c("#f6cf9c"),
  water: c("#b69488"),
};
const EVENING = {
  sky: c("#f6bd9c"),
  hi: c("#f4a860"),
  cool: c("#8a8ccc"),
  path: c("#f4b668"),
  water: c("#b27a6c"),
};
const INK = c("#0b1430");

/**
 * The palette for a time of day. By day the sun crosses from the left shore
 * at six to the right shore at six in the evening; low sun warms everything
 * and lengthens the light on the water, and after dark the lake dims towards
 * the night palette. The dark theme always stays night, with the moon riding
 * the same arc.
 */
export function paletteAt(hour: number, dark: boolean): Palette {
  const angle = ((hour - 6) / 24) * Math.PI * 2;
  const elev = Math.sin(angle);
  const moonElev = -elev;
  const moonAngle = angle - Math.PI;

  if (dark) {
    const lift = Math.max(moonElev, 0.32);
    return {
      ...night,
      light: {
        ...night.light,
        x: 0.5 - Math.cos(moonAngle) * 0.3,
        y: 0.04 + 0.5 * Math.pow(lift, 0.8),
      },
    };
  }

  const dayness = smoothstep(-0.34, -0.04, elev);
  const warm =
    (1 - smoothstep(0.1, 0.55, elev)) * smoothstep(-0.16, 0.03, elev);
  const evening = hour >= 12;
  const tint = evening ? EVENING : MORNING;

  // Warm light first
  let p = recolour(day, (col) => col);
  const w = warm;
  const p0 = p;
  p = {
    ...p0,
    sky: [
      p0.sky[0],
      mix(p0.sky[1], tint.sky, w * 0.85),
      mix(p0.sky[2], tint.cool, w * 0.7),
    ],
    hills: p0.hills.map((n) => mix(n, tint.hi, w * 0.22)) as Palette["hills"],
    air: mix(p0.air, tint.sky, w * 0.5),
    mist: mix(p0.mist, tint.sky, w * 0.6),
    haze: mix(p0.haze, tint.water, w * 0.5),
    rock: p0.rock.map((n, i) =>
      mix(n, tint.hi, w * (0.05 + i * 0.045)),
    ) as Palette["rock"],
    grass: p0.grass.map((n, i) =>
      mix(n, tint.hi, w * (0.3 - i * 0.05)),
    ) as Palette["grass"],
    pine: p0.pine.map((n, i) =>
      mix(n, tint.hi, w * (0.04 + i * 0.07)),
    ) as Palette["pine"],
    water: p0.water.map((n, i) =>
      mix(n, tint.water, w * (0.4 - i * 0.05)),
    ) as Palette["water"],
    ripple: mix(p0.ripple, tint.hi, w * 0.4),
    path: p0.path.map((n, i) =>
      mix(n, tint.path, w * (0.8 + i * 0.08)),
    ) as Palette["path"],
    light: {
      ...p0.light,
      glow: [
        mix(p0.light.glow[0], tint.hi, w * 0.7),
        mix(p0.light.glow[1], tint.hi, w * 0.55),
        mix(p0.light.glow[2], c("#fff0c8"), w * 0.5),
      ],
    },
  };

  // Lower sun, less light overall
  const level = 0.86 + 0.14 * smoothstep(0, 0.5, elev);
  const skyKeep = p.sky;
  p = recolour(p, (col) => mix(INK, col, level));
  p.sky = skyKeep;

  // After dark the light theme settles towards the night palette, but the
  // clearing behind the words stays pale so the text keeps its contrast
  const n = 1 - dayness;
  if (n > 0) {
    const cream = p.sky[0];
    const faded = blend(p, night, n * 0.66);
    faded.sky = [
      cream,
      mix(p.sky[1], night.sky[1], n * 0.8),
      mix(p.sky[2], night.sky[2], n * 0.85),
    ];
    p = faded;
  }
  p.night = false;
  p.dim = n;

  // The light itself: sun by day, moon after dark
  const sun = elev > -0.12;
  const a = sun ? angle : moonAngle;
  const e = sun ? Math.max(elev, 0) : Math.max(moonElev, 0);
  p.light = {
    ...p.light,
    x: 0.5 - Math.cos(a) * (sun ? 0.36 : 0.3),
    y: 0.03 + 0.52 * Math.pow(e, 0.8),
    reach: clamp(1.55 - 0.55 * smoothstep(0, 0.75, elev), 0.7, 1.55) * (sun ? 1 : 0.6),
  };
  if (!sun)
    p.light.glow = night.light.glow.map((g, i) =>
      mix(p.light.glow[i], g, 0.8),
    ) as Palette["light"]["glow"];
  return p;
}
