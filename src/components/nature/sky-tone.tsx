"use client";

import type { CSSProperties } from "react";
import { useNatureTheme } from "./NatureThemeContext";

/**
 * Wraps the words that sit on the lake. The sky changes with the time of day,
 * so the text colour is taken from it: dark on the bright day sky, light after
 * dark. Everything inside keeps using the normal foreground and background
 * tokens, which are re-pointed here.
 */
export function SkyTone({
  children,
  style,
  ...rest
}: React.ComponentProps<"div">) {
  const { atmosphere } = useNatureTheme();
  const vars = atmosphere.cssVars;
  return (
    <div
      style={
        {
          ...style,
          "--foreground": vars["--sky-fg"],
          "--background": vars["--sky-fg-inverse"],
          // Text inherits the body's colour, so set it from the re-pointed token here
          color: "var(--foreground)",
        } as CSSProperties
      }
      {...rest}
    >
      {children}
    </div>
  );
}
