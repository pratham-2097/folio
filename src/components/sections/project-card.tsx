import { ChevronRight } from "lucide-react";
import type { Project, Tint } from "@/content/projects";
import { cn } from "@/lib/utils";

// Soft colored backdrop behind each cover, fading to the page at the bottom.
const tints: Record<Tint, string> = {
  sky: "from-sky-200/80 dark:from-sky-500/25",
  amber: "from-amber-200/80 dark:from-amber-500/25",
  mint: "from-emerald-200/70 dark:from-emerald-500/25",
  violet: "from-violet-200/80 dark:from-violet-500/25",
};

/**
 * Cover placeholder: a small "app window" with skeleton lines.
 * Replace with a real screenshot (next/image) once projects are filled in.
 */
function Cover({ tint }: { tint: Tint }) {
  return (
    <div
      className={cn(
        "relative aspect-[16/9] overflow-hidden rounded-2xl bg-gradient-to-b to-surface",
        tints[tint],
      )}
    >
      <div className="absolute inset-x-[9%] top-[16%] bottom-0 rounded-t-lg bg-background shadow-[0_0_0_1px_var(--line),0_8px_24px_rgb(0_0_0/0.06)]">
        <div className="flex gap-1.5 border-b border-line px-3 py-2.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-line" />
          ))}
        </div>
        <div className="space-y-2.5 p-4">
          <div className="h-2.5 w-1/3 rounded-full bg-foreground/10" />
          <div className="h-2 w-5/6 rounded-full bg-foreground/[0.06]" />
          <div className="h-2 w-2/3 rounded-full bg-foreground/[0.06]" />
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-10 rounded-md bg-surface" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article>
      <Cover tint={project.tint} />
      <h3 className="mt-6 text-lg font-medium">{project.title}</h3>
      <p className="mt-2 text-foreground/70">{project.summary}</p>
      <a
        href={`#${project.slug}`}
        className="group mt-3 inline-flex items-center gap-1 text-[15px] font-medium text-link"
      >
        Read more
        <ChevronRight
          size={15}
          className="transition-transform group-hover:translate-x-0.5"
        />
      </a>
    </article>
  );
}
