import { Send } from "lucide-react";
import { Container, Section } from "@/components/layout/section";
import { CopyEmail } from "@/components/sections/copy-email";

const EMAIL = "prabhupv@mail.uc.edu";

const pill =
  "inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium transition-opacity hover:opacity-90";

export function Contact() {
  return (
    <Section
      id="contact"
      className="min-h-[calc(62svh+24px)] pt-16 pb-[28svh] sm:min-h-[calc(62svh+80px)] sm:pt-[120px]"
    >
      <Container className="relative z-10 text-center">
        <h2 data-clear className="font-display text-display font-medium">
          Get in touch
        </h2>
        <p
          data-clear
          className="mx-auto mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-foreground/80"
        >
          Working on something interesting, or hiring for a role I might fit?
          Send me a note and tell me a bit about it.
        </p>

        <div data-clear className="mt-7 flex justify-center">
          <CopyEmail email={EMAIL} />
        </div>

        <div
          data-clear
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href={`mailto:${EMAIL}`}
            className={`${pill} bg-foreground text-background`}
          >
            Let&apos;s connect
            <Send size={16} />
          </a>
          <a
            href="https://www.linkedin.com/in/pratham-prabhu-a6062a257"
            target="_blank"
            rel="noreferrer"
            className={`${pill} bg-background text-foreground shadow-[0_0_0_1px_var(--line)]`}
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/pratham-2097"
            target="_blank"
            rel="noreferrer"
            className={`${pill} bg-background text-foreground shadow-[0_0_0_1px_var(--line)]`}
          >
            GitHub
          </a>
        </div>
      </Container>
    </Section>
  );
}
