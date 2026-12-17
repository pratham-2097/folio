"use client";

import { useEffect, useRef } from "react";
import { day, night } from "./palette";
import { CELL, Scene, type Variant } from "./scene";

// The art moves slowly, so about 11 frames a second is plenty.
const FRAME_MS = 90;

/**
 * A pixel-art backdrop that fills its section. Elements in the same section
 * marked with `data-clear` keep a calm, open patch of sky around them.
 */
export function PixelScene({ variant }: { variant: Variant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    const section = box?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !section || !ctx) return;

    const root = document.documentElement;
    const isDark = () => root.classList.contains("dark");
    const scene = new Scene(variant, isDark() ? night : day);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let image: ImageData | null = null;
    let visible = false;
    let last = -Infinity;
    let raf = 0;
    const start = performance.now();

    // Where the words are, in art cells. The range measures the text itself,
    // not the full-width box around it.
    function measure() {
      const origin = box!.getBoundingClientRect();
      scene.rects = [...section!.querySelectorAll("[data-clear]")]
        .map((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = range.getBoundingClientRect();
          return {
            x0: (r.left - origin.left) / CELL,
            y0: (r.top - origin.top) / CELL,
            x1: (r.right - origin.left) / CELL,
            y1: (r.bottom - origin.top) / CELL,
          };
        })
        .filter((r) => r.x1 > r.x0);
    }

    function resize() {
      const cols = Math.ceil(box!.clientWidth / CELL);
      const rows = Math.ceil(box!.clientHeight / CELL);
      if (cols === scene.cols && rows === scene.rows) return;
      canvas!.width = cols;
      canvas!.height = rows;
      canvas!.style.width = `${cols * CELL}px`;
      canvas!.style.height = `${rows * CELL}px`;
      image = ctx!.createImageData(cols, rows);
      scene.resize(cols, rows, new Uint32Array(image.data.buffer));
    }

    function draw(now: number) {
      if (!image) return;
      measure();
      scene.render(still ? 0 : (now - start) / 1000);
      ctx!.putImageData(image, 0, 0);
      last = now;
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      if (visible && now - last >= (still ? 500 : FRAME_MS)) draw(now);
    }

    resize();
    draw(performance.now());
    raf = requestAnimationFrame(loop);
    document.fonts?.ready.then(() => draw(performance.now()));

    const sizes = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    sizes.observe(box);

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    seen.observe(box);

    const theme = new MutationObserver(() => {
      scene.setPalette(isDark() ? night : day);
      draw(performance.now());
    });
    theme.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      theme.disconnect();
    };
  }, [variant]);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-px bottom-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block [image-rendering:pixelated]" />
    </div>
  );
}
