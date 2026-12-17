import { SiteHeader } from "@/components/header/site-header";
import { Frame } from "@/components/layout/frame";
import { SiteFooter } from "@/components/layout/site-footer";
import { SkyBackdrop } from "@/components/scene/sky-backdrop";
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
        <SkyBackdrop />
        <main className="relative z-10 pt-[72px]">
          <Hero />
          {/* Solid sections cover the sky; the hero and contact are windows onto it */}
          <div className="bg-background">
            <Projects />
            <Skills />
            <Achievements />
          </div>
          <Contact />
        </main>
        <SiteFooter />
      </Frame>
    </>
  );
}
