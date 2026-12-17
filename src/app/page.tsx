import { SiteHeader } from "@/components/header/site-header";
import { Frame } from "@/components/layout/frame";
import { SiteFooter } from "@/components/layout/site-footer";
import { Achievements } from "@/components/sections/achievements";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";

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
          <Contact />
        </main>
        <SiteFooter />
      </Frame>
    </>
  );
}
