"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { BirdsLayer } from "./BirdsLayer";

// The 3D library is the heaviest part of the site, so it loads after the text is on screen.
// A flat sky in the same colour stands in until then.
const NatureScene = dynamic(
  () => import("./NatureScene").then((m) => m.NatureScene),
  { ssr: false },
);

/**
 * The pixel sky behind the page: the cloud sky for the hero, and the lake with
 * boats, jumping dolphins and birds for the contact section. The layers are
 * fixed to the screen and only shown while one of those two windows is on
 * screen; everywhere else a solid section covers them.
 */
export function SkyScene() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const targets = document.querySelectorAll(
      "[data-hero-sky], [data-footer-sky]",
    );
    if (!root || targets.length === 0) return;
    const onScreen = new Set<Element>();
    const watcher = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) onScreen.add(e.target);
        else onScreen.delete(e.target);
      }
      root.style.visibility = onScreen.size > 0 ? "visible" : "hidden";
    });
    targets.forEach((t) => watcher.observe(t));
    return () => watcher.disconnect();
  }, []);

  return (
    // "sky-surface" is where the scene reports that the lake has compiled (data-lake-ready)
    <div
      ref={rootRef}
      className="sky-surface"
      style={{ visibility: "hidden" }}
      aria-hidden
    >
      <NatureScene />
      <BirdsLayer count={4} />
    </div>
  );
}
