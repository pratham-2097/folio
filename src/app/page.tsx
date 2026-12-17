import { SiteHeader } from "@/components/header/site-header";
import { Frame } from "@/components/layout/frame";
import { Container, Section } from "@/components/layout/section";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";

const sections = [
  { id: "achievements", title: "Achievements" },
  { id: "contact", title: "Get in touch" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <Frame>
        <main className="pt-[72px]">
          <Hero />
          <Projects />
          <Skills />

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
