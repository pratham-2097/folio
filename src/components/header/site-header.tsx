import { LiveClock } from "./live-clock";
import { Logo } from "./logo";
import { SoundToggle } from "./sound-toggle";
import { ThemeToggle } from "./theme-toggle";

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
    <header className="fixed inset-x-0 top-0 z-50 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] w-[calc(100%-3rem)] max-w-[1080px] items-center justify-between border-x border-line px-4 sm:px-8">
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
                    className="text-foreground/75 transition-colors hover:text-foreground"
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
          <LiveClock />
        </div>
      </div>
    </header>
  );
}
