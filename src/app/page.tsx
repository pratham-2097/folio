import { SiteHeader } from "@/components/header/site-header";
import { Frame } from "@/components/layout/frame";
import { Container, Section } from "@/components/layout/section";

const sections = [
  { id: "projects", title: "Recent projects" },
  { id: "skills", title: "Technologies I work with" },
  { id: "achievements", title: "Achievements" },
  { id: "contact", title: "Get in touch" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <Frame>
        <main className="pt-[72px]">
          <Section id="about" className="py-28 sm:py-36">
            <Container className="text-center">
              <h1 className="font-display text-display font-medium">
                Hi, I&apos;m Pratham.
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lead text-muted">
                I build AI agents, security tooling and full-stack products.
              </p>
            </Container>
          </Section>

          {sections.map((s) => (
            <Section key={s.id} id={s.id} className="py-20">
              <Container>
                <h2 className="text-heading font-medium">{s.title}</h2>
              </Container>
            </Section>
          ))}
        </main>
      </Frame>
    </>
  );
}
