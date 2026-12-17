import { ArrowUpRight } from "lucide-react";
import { Container, Section } from "@/components/layout/section";
import { CopyEmail } from "@/components/sections/copy-email";

const EMAIL = "prabhupv@mail.uc.edu";

export function Contact() {
  return (
    <Section id="contact" className="py-24 sm:py-32">
      <Container className="text-center">
        <h2 className="font-display text-display font-medium">
          Let&apos;s build something.
        </h2>
        <p className="mx-auto mt-6 max-w-[32rem] text-[1.0625rem] leading-relaxed text-foreground/75">
          I&apos;m open to full-time roles starting spring 2027. If you have a
          problem worth solving, send me a note.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <CopyEmail email={EMAIL} />
          <a
            href="https://www.linkedin.com/in/pratham-prabhu-a6062a257"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex h-11 items-center gap-1.5 text-[15px] text-foreground/75 transition-colors hover:text-foreground"
          >
            Message on LinkedIn
            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </Container>
    </Section>
  );
}
