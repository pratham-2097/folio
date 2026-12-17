import { ArrowDown, ArrowRight } from "lucide-react";
import { Container, Section } from "@/components/layout/section";
import { PixelScene } from "@/components/scene/pixel-scene";
import { RotatingText } from "@/components/ui/rotating-text";

const focus = [
  "AI agents",
  "RAG systems",
  "Next.js",
  "security tools",
  "TypeScript",
];

const links = [
  { label: "Email", href: "mailto:prabhupv@mail.uc.edu" },
  { label: "GitHub", href: "https://github.com/pratham-2097" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/pratham-prabhu-a6062a257",
  },
];

// Key phrases stand out in full color against the softer paragraph text.
function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-foreground">{children}</strong>;
}

export function Hero() {
  return (
    <Section id="about" className="py-24 sm:py-32">
      <PixelScene variant="sky" />
      <Container className="relative z-10 text-center">
        <h1 data-clear className="font-display text-display font-medium">
          Hi, I&apos;m Pratham.
        </h1>

        <p
          data-clear
          className="mt-8 text-xl text-foreground/80 sm:text-[1.375rem]"
        >
          I build things with{" "}
          <RotatingText
            words={focus}
            className="font-semibold text-foreground"
          />
        </p>

        <div className="mx-auto mt-8 max-w-[36rem] space-y-5 text-[1.0625rem] leading-relaxed text-foreground/75">
          <p data-clear>
            I study computer science at the <B>University of Cincinnati</B> and
            have done five co-ops across <B>machine learning</B>, <B>data</B>{" "}
            and <B>AI</B>. Most recently I owned a compliance platform used by
            five client companies.
          </p>
          <p data-clear>
            These days I&apos;m building <B>AI agents</B> that triage production
            incidents and <B>security tools</B> that find APIs nobody
            documented, with a focus on making them reliable, not just
            impressive.
          </p>
        </div>

        <div
          data-clear
          className="mt-11 flex flex-wrap items-center justify-center gap-x-7 gap-y-4"
        >
          <a
            href="#contact"
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-opacity hover:opacity-90"
          >
            Let&apos;s connect
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </a>

          <ul className="flex items-center gap-6 text-[15px]">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="text-foreground/75 transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#projects"
                className="group inline-flex items-center gap-1 text-foreground/75 transition-colors hover:text-foreground"
              >
                Projects
                <ArrowDown
                  size={14}
                  className="transition-transform group-hover:translate-y-0.5"
                />
              </a>
            </li>
          </ul>
        </div>
      </Container>
    </Section>
  );
}
