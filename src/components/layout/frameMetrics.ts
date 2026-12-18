/**
 * Where the inside of the page frame sits on screen: just inside the two side
 * hairlines. The sky layers line up with it, so they never cover the rails.
 */
export function getFrameRect(): { left: number; width: number } {
  const frame =
    typeof document === "undefined"
      ? null
      : document.querySelector("[data-frame]");
  if (!frame) return { left: 0, width: window.innerWidth };
  const r = frame.getBoundingClientRect();
  return { left: r.left + 1, width: Math.max(1, r.width - 2) };
}
