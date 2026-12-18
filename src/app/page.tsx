import { SiteHeader } from "@/components/header/site-header";
import { Frame } from "@/components/layout/frame";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SkyScene } from "@/components/nature/sky-scene";
import { NatureThemeProvider } from "@/components/nature/NatureThemeContext";
import { Achievements } from "@/components/sections/achievements";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";

export default function Home() {
  return (
    <NatureThemeProvider>
      <SiteHeader />
      <MobileNav />
      <Frame>
        <SkyScene />
        <main className="relative z-10 pt-[72px]">
          <Hero />
          {/* Solid sections cover the sky; the hero (cloud sky) and contact (lake) are windows onto it */}
          <div className="bg-background">
            <Projects />
            <Skills />
            <Achievements />
          </div>
          <Contact />
        </main>
        <SiteFooter />
      </Frame>
    </NatureThemeProvider>
  );
}
