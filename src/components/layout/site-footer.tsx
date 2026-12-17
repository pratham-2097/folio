import { ArrowUp } from "lucide-react";
import { Container, Section } from "@/components/layout/section";

const links = [
  { label: "GitHub", href: "https://github.com/pratham-2097" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/pratham-prabhu-a6062a257",
  },
  { label: "Email", href: "mailto:prabhupv@mail.uc.edu" },
];

export function SiteFooter() {
  return (
    <footer className="relative z-10 bg-background">
      <Section>
        <Container className="flex flex-col items-center gap-5 py-8 text-sm text-foreground/60 sm:flex-row sm:justify-between">
          <p>© 2026 Pratham Prabhu</p>

          <ul className="flex items-center gap-6">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#about"
            className="group inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            Back to top
            <ArrowUp
              size={14}
              className="transition-transform group-hover:-translate-y-0.5"
            />
          </a>
        </Container>
      </Section>
    </footer>
  );
}
