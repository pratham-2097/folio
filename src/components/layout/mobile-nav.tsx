const links = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

/** Phones have no room for the header links, so they get a bar along the bottom */
export function MobileNav() {
  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-background sm:hidden"
    >
      <div className="flex justify-around py-4">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="px-4 text-[13px] font-medium text-foreground/90 transition-colors hover:text-foreground"
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
