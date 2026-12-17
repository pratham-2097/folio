import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentsNav } from "@/components/work/contents-nav";
import { getProject, projects } from "@/content/projects";

// Pre-render one page per project at build time.
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project
    ? {
        title: `${project.title} · Pratham Prabhu`,
        description: project.summary,
      }
    : {};
}

const sections = [
  { id: "overview", label: "Overview" },
  { id: "highlights", label: "Highlights" },
  { id: "context", label: "Context" },
  { id: "architecture", label: "Architecture" },
  { id: "results", label: "Results" },
  { id: "limitations", label: "Limitations" },
];

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-label text-muted uppercase">{children}</p>
  );
}

function Block({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line py-14">
      <Label>{label}</Label>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const nav = [
  { href: "/#about", label: "About" },
  { href: "/#projects", label: "Projects" },
  { href: "/#contact", label: "Contact" },
];

export default async function CaseStudyPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const cs = project.caseStudy;
  const index = projects.indexOf(project) + 1;
  const body = "max-w-[34rem] text-[15px] leading-relaxed text-foreground/70";

  return (
    // Case studies always read in dark mode, like a focused reading room.
    <div className="dark min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center gap-10 px-6 sm:px-8">
          <Link href="/" className="text-[15px] font-medium">
            Pratham Prabhu
          </Link>
          <nav aria-label="Main" className="hidden sm:block">
            <ul className="flex gap-7 text-sm text-foreground/50">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1080px] gap-12 px-6 pt-12 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_180px] lg:gap-20">
        <article>
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 font-mono text-label text-muted uppercase transition-colors hover:text-foreground"
          >
            <ArrowLeft size={13} />
            Projects
          </Link>

          <div className="mt-10 flex items-center justify-between gap-4">
            <Label>
              {String(index).padStart(2, "0")} — {project.title}
            </Label>
            {cs.github && (
              <a
                href={cs.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-foreground/60 transition-colors hover:text-foreground"
              >
                GitHub
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>

          <h1 className="mt-5 text-[clamp(1.75rem,1.2rem+2vw,2.25rem)] leading-tight font-medium tracking-[-0.02em] whitespace-pre-line">
            {cs.headline}
          </h1>
          <p className="mt-3 text-sm text-muted">{cs.meta}</p>

          <div className="mt-12">
            <Block id="overview" label="Overview">
              <p className={body}>{cs.overview}</p>
              <dl className="mt-10 grid grid-cols-3 gap-6 sm:max-w-[30rem]">
                {cs.stats.map((stat) => (
                  // Label first in the markup (dt before dd), shown below the value
                  <div key={stat.label} className="flex flex-col-reverse">
                    <dt className="mt-1 text-xs text-muted">{stat.label}</dt>
                    <dd className="text-2xl font-medium tabular-nums">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block id="highlights" label="Highlights">
              <ul className="space-y-3">
                {cs.highlights.map((item) => (
                  <li
                    key={item}
                    className="max-w-[34rem] border-l border-foreground/20 py-1 pl-4 text-[15px] text-foreground/80"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Block>

            <Block id="context" label="Context">
              <div className="space-y-8">
                {(
                  [
                    ["Idea", cs.context.idea],
                    ["Problem", cs.context.problem],
                    ["Approach", cs.context.approach],
                  ] as const
                ).map(([title, text]) => (
                  <div key={title}>
                    <h3 className="text-[15px] font-medium">{title}</h3>
                    <p className={`mt-2 ${body}`}>{text}</p>
                  </div>
                ))}
              </div>
            </Block>

            <Block id="architecture" label="Architecture">
              <ol className="space-y-3">
                {cs.architecture.map((step, i) => (
                  <li key={step} className="flex gap-5 text-[15px]">
                    <span className="font-mono text-sm text-muted tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-foreground/80">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-xs text-muted">{cs.stack.join(" · ")}</p>
            </Block>

            <Block id="results" label="Results">
              <p className={body}>{cs.results}</p>
            </Block>

            <Block id="limitations" label="Limitations">
              <p className="max-w-[34rem] text-[15px] leading-relaxed text-orange-400">
                {cs.limitations}
              </p>
            </Block>
          </div>

          <footer className="border-t border-line pt-10 text-xs text-muted">
            © 2026 Pratham Prabhu
          </footer>
        </article>

        <aside className="hidden lg:block">
          <ContentsNav sections={sections} />
        </aside>
      </div>
    </div>
  );
}
