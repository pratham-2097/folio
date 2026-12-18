import { useSyncExternalStore } from "react";

// The source of truth is the "dark" class on <html>. A small inline script in
// the layout sets it before first paint, so there is no flash of the wrong theme.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

/** Whether the site is in its dark theme. */
export function useDark() {
  return useSyncExternalStore(subscribe, isDark, () => false);
}
