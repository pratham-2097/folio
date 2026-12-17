import { SiteHeader } from "@/components/header/site-header";
import { Frame } from "@/components/layout/frame";
import { Container, Section } from "@/components/layout/section";
import { Achievements } from "@/components/sections/achievements";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";

const sections = [{ id: "contact", title: "Get in touch" }];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <Frame>
        <main className="pt-[72px]">
          <Hero />
          <Projects />
          <Skills />
          <Achievements />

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
