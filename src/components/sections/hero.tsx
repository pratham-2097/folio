import { ArrowRight } from "lucide-react";
import { Container, Section } from "@/components/layout/section";
import { SkyTone } from "@/components/nature/sky-tone";
import { gmailComposeUrl, site } from "@/content/site";
import { RotatingText } from "@/components/ui/rotating-text";

const focus = [
  "AI agents",
  "RAG systems",
  "Next.js",
  "security tools",
  "TypeScript",
];

const links = [
  { label: "Email", href: gmailComposeUrl() },
  { label: "GitHub", href: site.github },
  { label: "LinkedIn", href: site.linkedin },
  { label: "Projects ↓", href: "#projects" },
];

/** Each block rises a little after the one before it (see .hero-rise in globals.css) */
const rise = (order: number) => ({ animationDelay: `${0.12 + order * 0.08}s` });

// Key phrases stand out against the softer paragraph text.
function B({ children }: { children: React.ReactNode }) {
  return <span className="font-medium text-foreground">{children}</span>;
}

// On phones each link is a small frosted pill; from sm up they are plain text.
const link =
  "rounded-full bg-background/65 px-3 py-1.5 shadow-[0_2px_10px_rgba(15,23,42,0.10)] backdrop-blur-md transition-colors hover:text-foreground sm:rounded-none sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none";

/**
 * An open window onto the sky. Each [data-sky-block] is a block of text the
 * clouds part around, so the blocks stay as narrow as their words: the
 * smaller the text, the more sky shows.
 */
export function Hero() {
  return (
    <Section
      id="about"
      data-hero-sky
      className="flex min-h-[calc(100svh-72px-64px)] flex-col justify-center py-16"
    >
      <Container>
        <SkyTone
          data-sky-text="hero"
          className="mx-auto flex w-full max-w-2xl flex-col items-center text-center"
        >
          <h1
            data-sky-block
            style={rise(0)}
            className="hero-rise mb-4 w-fit max-w-full font-display text-[clamp(2.25rem,8.5vw,4.35rem)] leading-[1.06] font-medium tracking-[-0.035em]"
          >
            Hi, I&apos;m Pratham.
          </h1>

          <div className="mt-6 flex max-w-[60ch] flex-col gap-4 sm:mt-8 sm:gap-5">
            <p
              data-sky-block
              style={rise(1)}
              className="hero-rise flex flex-wrap items-baseline justify-center gap-x-[0.28em] gap-y-1 text-base leading-snug text-foreground/85 sm:text-lg"
            >
              <span>I build things with</span>
              <RotatingText
                words={focus}
                className="font-semibold text-foreground"
              />
            </p>

            <p
              data-sky-block
              style={rise(2)}
              className="hero-rise text-[15px] leading-relaxed text-balance text-foreground/85 md:text-base"
            >
              I study computer science at the <B>University of Cincinnati</B>{" "}
              and have done five co-ops across <B>machine learning</B>,{" "}
              <B>data</B> and <B>AI</B>. Most recently I owned a compliance
              platform used by five client companies.
            </p>

            <p
              data-sky-block
              style={rise(3)}
              className="hero-rise text-[15px] leading-relaxed text-balance text-foreground/85 md:text-base"
            >
              These days I&apos;m building <B>AI agents</B> that triage
              production incidents and <B>security tools</B> that find APIs
              nobody documented, with a focus on making them reliable, not just
              impressive.
            </p>
          </div>

          <div
            data-sky-block
            style={rise(4)}
            className="hero-rise mt-8 flex w-fit max-w-full flex-wrap items-center justify-center gap-4 sm:mt-10"
          >
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity duration-150 hover:opacity-85"
            >
              Let&apos;s connect
              <ArrowRight
                size={14}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </a>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[13.5px] font-medium text-foreground sm:gap-x-5 sm:gap-y-2 sm:pl-1 sm:text-[14px] sm:text-foreground/85">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={link}
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </SkyTone>
      </Container>
    </Section>
  );
}
