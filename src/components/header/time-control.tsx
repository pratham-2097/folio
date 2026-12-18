"use client";

import { ChevronDown, Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNatureTheme } from "@/components/nature/NatureThemeContext";
import CometDial from "@/components/ui/CometDial";
import { cn } from "@/lib/utils";
import { chip } from "./chip";
import { useDark } from "./use-dark";

/**
 * The time pill. It shows the hour the sky is at and opens the Sun & Time Dial:
 * drag the dial to move the sun, let it run on its own, or go back to the
 * visitor's own clock.
 */
export function TimeControl() {
  const {
    atmosphere,
    hourFloat,
    timeLabel,
    timeMode,
    setManualHour,
    setTimeMode,
    resetToLive,
  } = useNatureTheme();
  const dark = useDark();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Close on a click outside, or Escape
  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const modeLabel =
    timeMode === "auto" ? "Auto" : timeMode === "live" ? "Live" : "Custom";

  // The popover is frosted glass over the page, so it follows the site theme
  const round = cn(
    "flex h-7 w-7 items-center justify-center rounded-full border transition-colors",
    dark
      ? "border-white/15 bg-white/10 text-white/80 hover:bg-white/20"
      : "border-slate-900/12 bg-white/35 text-slate-800 hover:bg-white/60",
  );

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Open sun and time controls"
        className={cn(
          chip,
          "w-[92px] shrink-0 gap-1.5 text-[13px] whitespace-nowrap sm:w-[160px] sm:gap-2",
        )}
      >
        <span className="hidden text-muted sm:inline">{modeLabel}</span>
        <span aria-hidden className="hidden text-muted sm:inline">
          ·
        </span>
        <span className="font-medium text-foreground tabular-nums">
          {timeLabel}
        </span>
        <ChevronDown
          size={14}
          className={cn(
            "text-muted transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            "absolute top-10 right-0 z-50 w-[min(calc(100vw-2rem),17rem)] rounded-2xl border p-4 backdrop-blur-2xl",
            dark
              ? "border-white/20 bg-slate-950/40 text-slate-50 shadow-[0_24px_56px_rgba(0,0,0,0.48)]"
              : "border-white/50 bg-white/30 text-slate-900 shadow-[0_24px_56px_rgba(15,23,42,0.16)]",
          )}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-medium opacity-90">
              Sun &amp; Time Dial
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetToLive}
                title="Sync to local time"
                aria-label="Sync to local time"
                className={round}
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close time dial"
                className={round}
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="flex justify-center py-1">
            <CometDial
              value={hourFloat}
              min={0}
              max={24}
              step={0.1}
              size={172}
              sweep={270}
              thickness={4.5}
              cometReach={135}
              cometWidth={9}
              label="Sun and time dial"
              ink={dark ? "#e2e8f0" : "#0f172a"}
              accent={dark ? "#fbbf24" : "#1d4ed8"}
              onChange={(val) => setManualHour(val)}
              renderCenter={
                <div className="text-center select-none">
                  <div className="text-lg leading-tight font-semibold tracking-tight tabular-nums">
                    {timeLabel}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium opacity-70">
                    {atmosphere.phase}
                  </div>
                </div>
              }
            />
          </div>

          <div className="mt-1 flex justify-center">
            <button
              type="button"
              onClick={() => setTimeMode(timeMode === "auto" ? "live" : "auto")}
              className="inline-flex items-center justify-center gap-1.5 px-2 py-1 text-xs font-medium opacity-85 transition-opacity hover:opacity-100"
            >
              {timeMode === "auto" ? (
                <>
                  <Pause size={14} />
                  <span>Pause sun</span>
                </>
              ) : (
                <>
                  <Play size={14} />
                  <span>Auto-move sun</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
