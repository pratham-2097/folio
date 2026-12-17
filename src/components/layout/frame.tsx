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
      className={cn(
        "relative mx-auto min-h-screen w-[calc(100%-3rem)] max-w-[1080px] border-x border-line",
        className,
      )}
    >
      {children}
    </div>
  );
}
