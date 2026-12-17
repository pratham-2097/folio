"use client";

import { ChevronDown } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { chip } from "./chip";

const format = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

// Re-render once a minute, right as the minute changes.
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    onChange();
    timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  };
  timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  return () => clearTimeout(timer);
}

// The server can't know the visitor's time, so it renders a placeholder.
// The real time fills in after hydration, which avoids a mismatch.
const getTime = () => format.format(new Date());
const getServerTime = () => null;

export function LiveClock() {
  const time = useSyncExternalStore(subscribe, getTime, getServerTime);

  return (
    <button
      type="button"
      aria-label={time ? `Local time ${time}` : "Local time"}
      className={cn(chip, "gap-1.5 px-3 text-[13px] sm:gap-2 sm:px-4")}
    >
      <span className="hidden text-muted sm:inline">Live</span>
      <span aria-hidden className="hidden text-muted sm:inline">
        ·
      </span>
      <span className="min-w-[3.75rem] text-left font-medium text-foreground tabular-nums">
        {time ?? "--:--"}
      </span>
      <ChevronDown size={14} className="text-muted" />
    </button>
  );
}
