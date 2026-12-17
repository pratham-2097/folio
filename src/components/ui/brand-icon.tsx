import type { SimpleIcon } from "simple-icons";

// Near-black brand colors would vanish in dark mode, so those follow the text color.
function isDark(hex: string) {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
}

export function BrandIcon({
  icon,
  size = 16,
}: {
  icon: SimpleIcon;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden
      fill={isDark(icon.hex) ? "currentColor" : `#${icon.hex}`}
    >
      <path d={icon.path} />
    </svg>
  );
}
