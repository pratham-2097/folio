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
