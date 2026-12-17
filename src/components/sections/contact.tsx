import { Send } from "lucide-react";
import { Container, Section } from "@/components/layout/section";
import { CopyEmail } from "@/components/sections/copy-email";

const EMAIL = "prabhupv@mail.uc.edu";

const pill =
  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-85";

export function Contact() {
  return (
    <Section
      id="contact"
      className="min-h-[calc(62svh+24px)] pt-16 pb-[28svh] sm:min-h-[calc(62svh+80px)] sm:pt-[120px]"
    >
      <Container className="relative z-10 text-center">
        {/* Fades and sharpens in as the lake rises; the backdrop sets --reveal */}
        <div
          className="mx-auto flex max-w-xl flex-col items-center"
          style={{
            opacity: "var(--reveal, 1)",
            transform: "translate3d(0, calc((1 - var(--reveal, 1)) * 18px), 0)",
            filter: "blur(calc((1 - var(--reveal, 1)) * 6px))",
          }}
        >
          <h2
            data-clear
            className="font-display text-3xl leading-tight font-medium tracking-[-0.02em] sm:text-[2.75rem]"
          >
            Get in touch
          </h2>
          <p
            data-clear
            className="mt-3.5 max-w-md text-[14px] leading-relaxed text-foreground/80 sm:text-[15px]"
          >
            Working on something interesting, or hiring for a role I might fit?
            Send me a note and tell me a bit about it.
          </p>

          <div data-clear className="mt-4 flex justify-center">
            <CopyEmail email={EMAIL} className="gap-2 text-sm" />
          </div>

          <div
            data-clear
            className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
          >
            <a
              href={`mailto:${EMAIL}`}
              className={`${pill} bg-foreground text-background`}
            >
              Let&apos;s connect
              <Send size={14} className="opacity-80" />
            </a>
            <a
              href="https://www.linkedin.com/in/pratham-prabhu-a6062a257"
              target="_blank"
              rel="noreferrer"
              className={`${pill} bg-background/80 text-foreground dark:bg-white/12 shadow-[0_4px_16px_rgba(15,23,42,0.10)] backdrop-blur-md`}
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/pratham-2097"
              target="_blank"
              rel="noreferrer"
              className={`${pill} bg-background/80 text-foreground dark:bg-white/12 shadow-[0_4px_16px_rgba(15,23,42,0.10)] backdrop-blur-md`}
            >
              GitHub
            </a>
          </div>
        </div>
      </Container>
    </Section>
  );
}
