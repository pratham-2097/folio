import { cn } from "@/lib/utils";

/**
 * A page section that starts with a full-bleed 1px rule.
 * Dots mark where the rule crosses the frame's side hairlines.
 */
export function Section({
  id,
  children,
  className,
  ...rest
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn("relative scroll-mt-20", className)}
      {...rest}
    >
      <Rule />
      {children}
    </section>
  );
}

/** Full-bleed horizontal hairline with intersection dots. Decorative only. */
export function Rule() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-10"
    >
      <div className="absolute top-0 left-1/2 h-px w-screen -translate-x-1/2 bg-line" />
      <span className="absolute -top-[3px] -left-[3.5px] size-[7px] rounded-full bg-dot" />
      <span className="absolute -top-[3px] -right-[3.5px] size-[7px] rounded-full bg-dot" />
    </div>
  );
}

/** Inner padding shared by every section, so content edges line up. */
export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("frame-pad", className)}>{children}</div>;
}
