"use client";

import { Moon, Sun } from "lucide-react";
import { useNatureTheme } from "@/components/nature/NatureThemeContext";
import { cn } from "@/lib/utils";
import { chip } from "./chip";
import { useDark } from "./use-dark";

// The page follows the sky, so this moves the whole page (and the sky) to night or back to
// day. The choice is saved; the sky goes back to following the clock when you sync it in
// the time dial.
export function ThemeToggle() {
  const dark = useDark();
  const { toggleDark } = useNatureTheme();

  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={cn(chip, "w-8")}
    >
      {dark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}
