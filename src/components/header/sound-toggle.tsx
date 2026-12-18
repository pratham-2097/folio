"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useNatureTheme } from "@/components/nature/NatureThemeContext";
import { cn } from "@/lib/utils";
import { chip } from "./chip";

// Muted by default: a page should never start making noise on its own.
// The ambience (breeze, birds by day, crickets by night, and the lake as it
// rises) is made by the nature theme, which also keeps the on/off state.
export function SoundToggle() {
  const { soundEnabled: on, toggleSound } = useNatureTheme();

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={on}
      aria-label={on ? "Mute ambient breeze" : "Unmute ambient breeze"}
      title={on ? "Mute ambience" : "Play ambient sound"}
      className={cn(chip, "w-8")}
    >
      {on ? <Volume2 size={15} /> : <VolumeX size={15} />}
    </button>
  );
}
