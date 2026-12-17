"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { chip } from "@/components/header/chip";
import { Container, Section } from "@/components/layout/section";
import { projects } from "@/content/projects";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./project-card";

/**
 * Horizontal carousel built on native scroll-snap: it works with touch,
 * trackpad and keyboard out of the box. The arrows just scroll by one card.
 */
export function Projects() {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 1,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  function scroll(direction: 1 | -1) {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: "smooth",
    });
  }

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
              onClick={() => scroll(dir)}
              disabled={dir === -1 ? edges.start : edges.end}
              aria-label={dir === -1 ? "Previous project" : "Next project"}
              className={cn(
                chip,
                "size-10 bg-surface shadow-none disabled:opacity-40",
              )}
            >
              {dir === -1 ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          ))}
        </div>
      </Container>

      <ul
        ref={track}
        onScroll={update}
        className="mt-12 flex snap-x snap-mandatory scroll-px-6 gap-6 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project) => (
          <li
            key={project.slug}
            className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)]"
          >
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
