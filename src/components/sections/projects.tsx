"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { chip } from "@/components/header/chip";
import { Container, Section } from "@/components/layout/section";
import { projects } from "@/content/projects";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./project-card";

const SPEED = 24; // px per second for the idle drift

/**
 * An endless, slowly drifting row of project cards.
 * The list is rendered twice side by side; when the first copy has scrolled
 * fully out of view, the position jumps back by one copy's width. Because the
 * second copy looks identical, the jump is invisible and the loop never ends.
 * Hovering (or focusing a card) pauses the drift; the arrows step one card.
 */
export function Projects() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const firstCopy = useRef<HTMLUListElement>(null);
  const loopWidth = useRef(0); // width of one copy, including the gap after it
  const stepping = useRef(false);
  const [paused, setPaused] = useState(false);

  // Measure one copy now and whenever the layout changes size.
  useEffect(() => {
    const el = firstCopy.current;
    if (!el) return;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      loopWidth.current = el.offsetWidth + gap;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keep x inside (-loopWidth, 0] so the duplicate copy always covers the gap.
  function wrap(value: number) {
    const w = loopWidth.current;
    if (!w) return value;
    return ((value % w) - w) % w;
  }

  useAnimationFrame((_, delta) => {
    if (reduce || paused || stepping.current) return;
    x.set(wrap(x.get() - (SPEED * delta) / 1000));
  });

  function step(direction: 1 | -1) {
    const el = firstCopy.current;
    const card = el?.querySelector("li");
    if (!el || !card || stepping.current) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    stepping.current = true;
    animate(x, x.get() - direction * (card.offsetWidth + gap), {
      duration: 0.6,
      ease: [0.32, 0.72, 0, 1],
      onComplete: () => {
        x.set(wrap(x.get()));
        stepping.current = false;
      },
    });
  }

  const list = (copy: 0 | 1) => (
    <ul
      ref={copy === 0 ? firstCopy : undefined}
      aria-hidden={copy === 1 || undefined}
      className="flex shrink-0 gap-6"
    >
      {projects.map((project) => (
        <li
          key={project.slug}
          className="w-[78vw] shrink-0 sm:w-[clamp(260px,30vw,380px)]"
        >
          <ProjectCard project={project} tabbable={copy === 0} />
        </li>
      ))}
    </ul>
  );

  return (
    <Section id="projects" className="py-20 sm:py-24">
      <Container className="flex items-end justify-between gap-4">
        <h2 className="text-heading font-medium whitespace-nowrap">
          Recent projects
        </h2>
        <div className="flex shrink-0 gap-1.5 sm:gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              aria-label={dir === -1 ? "Previous project" : "Next project"}
              className={cn(chip, "size-9 bg-surface shadow-none sm:size-10")}
            >
              {dir === -1 ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          ))}
        </div>
      </Container>

      {/* Clipped at the left content edge, fading out on the right */}
      <Container className="mt-12">
        <div
          className="overflow-hidden [mask-image:linear-gradient(to_right,black_calc(100%-80px),transparent)]"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <motion.div style={{ x }} className="flex w-max gap-6">
            {list(0)}
            {list(1)}
          </motion.div>
        </div>
      </Container>
    </Section>
  );
}
