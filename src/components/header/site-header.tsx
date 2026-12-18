import { Rule } from "@/components/layout/section";
import { Logo } from "./logo";
import { SoundToggle } from "./sound-toggle";
import { ThemeToggle } from "./theme-toggle";
import { TimeControl } from "./time-control";

const links = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

/**
 * Fixed header. The inner row uses the same width and side hairlines as the
 * page frame, so the frame lines run unbroken from the top of the screen.
 */
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-background">
      <div className="frame-col frame-pad relative flex h-[72px] items-center justify-between border-x border-line">
        <div className="flex items-center gap-10">
          <a href="#about" className="rounded-sm">
            <Logo />
          </a>
          <nav aria-label="Main" className="hidden sm:block">
            <ul className="flex items-center gap-8 text-[15px]">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="link-underline text-foreground/75 transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <SoundToggle />
          <ThemeToggle />
          <TimeControl />
        </div>
        {/* Bottom rule: section dots slide up into these as the page scrolls */}
        <div className="absolute inset-x-0 top-full">
          <Rule />
        </div>
      </div>
    </header>
  );
}
