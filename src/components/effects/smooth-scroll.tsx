"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Eased, gliding page scroll. In-page links glide to their section too, stopping
 * below the fixed header. Turned off for people who prefer reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // lerp: how much of the remaining distance each frame covers (higher = shorter glide)
    const lenis = new Lenis({
      lerp: 0.14,
      autoRaf: true,
      anchors: { offset: -72 },
    });
    return () => lenis.destroy();
  }, []);

  return null;
}
