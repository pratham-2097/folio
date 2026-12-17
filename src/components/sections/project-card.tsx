import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Project, Tint } from "@/content/projects";
import { cn } from "@/lib/utils";

// Soft colored backdrop behind each cover, fading lighter toward the bottom.
const tints: Record<Tint, string> = {
  sky: "from-sky-200/80 to-sky-50 dark:from-sky-500/30 dark:to-sky-500/5",
  amber:
    "from-amber-200/80 to-amber-50 dark:from-amber-500/30 dark:to-amber-500/5",
  mint: "from-emerald-200/70 to-emerald-50 dark:from-emerald-500/30 dark:to-emerald-500/5",
  violet:
    "from-violet-200/80 to-violet-50 dark:from-violet-500/30 dark:to-violet-500/5",
};

/**
 * Cover placeholder: an "app window" peeking up from the bottom of a tinted
 * panel. On hover it slides up to show more, like pulling a screenshot into view.
 * Replace the inner window with a real screenshot (next/image) later.
 */
function Cover({ tint }: { tint: Tint }) {
  return (
    <div
      className={cn(
        "relative aspect-[16/9.5] overflow-hidden rounded-2xl bg-gradient-to-b",
        tints[tint],
      )}
    >
      <div className="absolute inset-x-[7%] top-[30%] h-[90%] rounded-lg bg-background shadow-[0_0_0_1px_var(--line),0_10px_30px_rgb(0_0_0/0.08)] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-[22%]">
        <div className="flex gap-1.5 border-b border-line px-3 py-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-line" />
          ))}
        </div>
        <div className="space-y-2 p-3.5">
          <div className="h-2 w-1/3 rounded-full bg-foreground/10" />
          <div className="h-1.5 w-5/6 rounded-full bg-foreground/[0.06]" />
          <div className="h-1.5 w-2/3 rounded-full bg-foreground/[0.06]" />
          <div className="grid grid-cols-3 gap-2 pt-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-9 rounded-md bg-surface" />
            ))}
          </div>
          <div className="h-1.5 w-3/4 rounded-full bg-foreground/[0.06]" />
          <div className="h-1.5 w-1/2 rounded-full bg-foreground/[0.06]" />
        </div>
      </div>
    </div>
  );
}

export function ProjectCard({
  project,
  tabbable = true,
}: {
  project: Project;
  /** False for the duplicate copy in the looping carousel. */
  tabbable?: boolean;
}) {
  const href = `/work/${project.slug}`;

  return (
    <article className="group">
      {/* The cover is a mouse shortcut; keyboard users get the "Read more" link */}
      <Link href={href} tabIndex={-1} aria-hidden className="block">
        <Cover tint={project.tint} />
      </Link>
      <h3 className="mt-5 font-medium">{project.title}</h3>
      <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/70">
        {project.summary}
      </p>
      <Link
        href={href}
        tabIndex={tabbable ? undefined : -1}
        className="mt-2.5 inline-flex items-center gap-1 text-[15px] font-medium text-link"
      >
        Read more
        <ChevronRight
          size={15}
          className="transition-transform group-hover:translate-x-0.5"
        />
        <span className="sr-only">about {project.title}</span>
      </Link>
    </article>
  );
}
