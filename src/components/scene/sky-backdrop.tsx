"use client";

import { useEffect, useRef } from "react";
import { clamp, smoothstep } from "./noise";
import { clockHour, hourFromUrl, paletteAt } from "./daylight";
import { CELL, Scene } from "./scene";

// The art drifts slowly, so about 11 frames a second is plenty unless the page scrolls.
const FRAME_MS = 90;

/**
 * The pixel sky behind the page. It is fixed to the screen inside the frame
 * rails: sections with a background cover it, and the hero and the contact
 * section are open windows onto it. Elements marked `data-clear` keep a patch
 * of open sky around them, and the lake rises as `#contact` scrolls in.
 */
export function SkyBackdrop() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const frame = box?.parentElement;
    if (!box || !canvas || !ctx || !frame) return;

    const root = document.documentElement;
    const isDark = () => root.classList.contains("dark");
    // The pinned hour (?hour=) is read once; otherwise follow the visitor's clock
    const pinned = hourFromUrl();
    let hour = pinned ?? clockHour();
    let tick = 0;
    const scene = new Scene(paletteAt(hour, isDark()));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = matchMedia("(max-width: 639px)");
    const range = document.createRange();
    let image: ImageData | null = null;
    let dirty = true;
    let last = -Infinity;
    let raf = 0;
    const start = performance.now();

    // Line the backdrop up with the inside of the frame rails
    function place() {
      const r = frame!.getBoundingClientRect();
      const left = r.left + 1;
      const width = r.width - 2;
      box!.style.left = `${left}px`;
      box!.style.width = `${width}px`;
      const cols = Math.ceil(width / CELL);
      const rows = Math.ceil(innerHeight / CELL);
      if (cols === scene.cols && rows === scene.rows) return left;
      canvas!.width = cols;
      canvas!.height = rows;
      canvas!.style.width = `${cols * CELL}px`;
      canvas!.style.height = `${rows * CELL}px`;
      image = ctx!.createImageData(cols, rows);
      scene.resize(cols, rows, new Uint32Array(image.data.buffer));
      return left;
    }

    // Where the words are on screen, in art cells. Each block is as wide as its
    // longest line of text, not its full-width box.
    function measure(left: number) {
      scene.blocks = [];
      for (const el of document.querySelectorAll("[data-clear]")) {
        const box = el.getBoundingClientRect();
        if (box.bottom < -200 || box.top > innerHeight + 200) continue;
        range.selectNodeContents(el);
        const words = range.getBoundingClientRect();
        scene.blocks.push({
          x: ((words.left + words.right) / 2 - left) / CELL,
          y: (box.top + box.bottom) / 2 / CELL,
          hw: words.width / 2 / CELL,
          hh: box.height / 2 / CELL,
        });
      }
    }

    // How far the contact section has come in (0..1), and where that puts the waterline
    function lake() {
      const footer = document.getElementById("contact");
      if (!footer) return { progress: 0, horizon: Infinity };
      const r = footer.getBoundingClientRect();
      const vh = innerHeight;
      let progress: number;
      let fromBottom: number;
      if (phone.matches) {
        // On phones the lake only settles at the very end of the page
        const span = root.scrollHeight - scrollY - r.top;
        progress = clamp((vh - r.top) / Math.max(1, span));
        fromBottom = 0.28 - 0.8 * (1 - progress);
      } else {
        progress = clamp((vh - r.top) / Math.max(vh * 0.65, r.height));
        fromBottom = -0.34 + 0.62 * smoothstep(0, 0.88, progress);
      }
      return { progress, horizon: ((1 - fromBottom) * vh) / CELL };
    }

    // The sky only shows through the hero and the contact section
    function showing() {
      return ["about", "contact"].some((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r && r.bottom > 0 && r.top < innerHeight;
      });
    }

    function refreshLight(now: number) {
      if (pinned !== null || now - tick < 30000) return;
      tick = now;
      const h = clockHour();
      // Re-colour the scene only once the light has moved a little
      if (Math.abs(h - hour) < 0.05) return;
      hour = h;
      scene.setPalette(paletteAt(hour, isDark()));
    }

    function draw(now: number) {
      if (!showing()) return;
      refreshLight(now);
      const left = place();
      if (!image) return;
      measure(left);
      const { progress, horizon } = lake();
      // The words fade and sharpen in once the lake is on its way up
      document
        .getElementById("contact")
        ?.style.setProperty(
          "--reveal",
          smoothstep(0.24, 0.54, progress).toFixed(3),
        );
      // Never let the sky show past the bottom of the contact section
      const end = document.getElementById("contact")?.getBoundingClientRect();
      const below = end ? Math.max(0, innerHeight - end.bottom) : 0;
      box!.style.clipPath = below ? `inset(0 0 ${below}px 0)` : "";
      scene.render(
        still ? 0 : Math.max(0, now - start) / 1000,
        horizon,
        progress,
      );
      ctx!.putImageData(image, 0, 0);
      last = now;
      dirty = false;
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      if (dirty || now - last >= (still ? 1000 : FRAME_MS)) draw(now);
    }
    raf = requestAnimationFrame(loop);

    const redraw = () => (dirty = true);
    addEventListener("scroll", redraw, { passive: true });
    addEventListener("resize", redraw);
    document.fonts?.ready.then(redraw);

    const theme = new MutationObserver(() => {
      scene.setPalette(paletteAt(hour, isDark()));
      dirty = true;
    });
    theme.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", redraw);
      removeEventListener("resize", redraw);
      theme.disconnect();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="pointer-events-none fixed inset-y-0 z-0 overflow-hidden bg-[#fcf9f4] dark:bg-[#0f2254]"
    >
      <canvas ref={canvasRef} className="block [image-rendering:pixelated]" />
    </div>
  );
}
