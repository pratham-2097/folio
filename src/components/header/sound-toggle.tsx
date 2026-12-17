"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { chip } from "./chip";

// Muted by default: a page should never start making noise on its own.
// The ambient sound itself comes later; this holds the on/off state.
export function SoundToggle() {
  const [on, setOn] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      aria-pressed={on}
      aria-label={on ? "Mute sound" : "Turn sound on"}
      className={cn(chip, "w-8")}
    >
      {on ? <Volume2 size={15} /> : <VolumeX size={15} />}
    </button>
  );
}
