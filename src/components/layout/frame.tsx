import { cn } from "@/lib/utils";

/**
 * The page frame: a centered column with 1px hairlines on both sides.
 * Every section sits inside it, which gives the site its "blueprint" structure.
 */
export function Frame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-frame
      className={cn(
        "frame-col relative min-h-screen border-x border-line",
        className,
      )}
    >
      {children}
    </div>
  );
}
