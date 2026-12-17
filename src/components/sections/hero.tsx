import { Container, Section } from "@/components/layout/section";
import { RotatingText } from "@/components/ui/rotating-text";

const focus = [
  "AI agents",
  "RAG systems",
  "Next.js",
  "security tools",
  "TypeScript",
];

// Key phrases stand out in full color against the softer paragraph text.
function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-foreground">{children}</strong>;
}

export function Hero() {
  return (
    <Section id="about" className="py-24 sm:py-32">
      <Container className="text-center">
        <h1 className="font-display text-display font-medium">
          Hi, I&apos;m Pratham.
        </h1>

        <p className="mt-8 text-xl text-foreground/80 sm:text-[1.375rem]">
          I build things with{" "}
          <RotatingText
            words={focus}
            className="font-semibold text-foreground"
          />
        </p>

        <div className="mx-auto mt-8 max-w-[36rem] space-y-5 text-[1.0625rem] leading-relaxed text-foreground/75">
          <p>
            I study computer science at the <B>University of Cincinnati</B> and
            have done five co-ops across <B>machine learning</B>, <B>data</B>{" "}
            and <B>AI</B>. Most recently I owned a compliance platform used by
            five client companies.
          </p>
          <p>
            These days I&apos;m building <B>AI agents</B> that triage production
            incidents and <B>security tools</B> that find APIs nobody
            documented, with a focus on making them reliable, not just
            impressive.
          </p>
        </div>
      </Container>
    </Section>
  );
}
