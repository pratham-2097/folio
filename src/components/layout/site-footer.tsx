import { Container, Section } from "@/components/layout/section";

export function SiteFooter() {
  return (
    <footer className="relative z-10 bg-background">
      <Section>
        <Container className="flex h-16 items-center text-[13px] text-foreground/60">
          <p>© 2026 Pratham Prabhu</p>
        </Container>
      </Section>
    </footer>
  );
}
