import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SmoothScroll } from "@/components/effects/smooth-scroll";

// Fonts are self-hosted from npm, so builds need no network access.

// Body and UI text
const geist = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-geist",
  weight: "100 900",
});

// Large display headings
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
});

// Small uppercase labels and code
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
});

export const metadata: Metadata = {
  title: "Pratham Prabhu",
  description:
    "Pratham Prabhu builds AI agents, security tooling and full-stack products.",
};

// Runs before first paint. The page follows the sky: dark after dark (hours match
// isDayTextDark in the nature theme), unless the visitor chose dark or light with the
// theme button. It also marks the page, so the sky text is in its night colours until
// the real sky is in place (see globals.css). ?hour= pins the time, like the sky does.
const themeScript = `(function(){var d=new Date(),h=d.getHours()+d.getMinutes()/60,m,p;try{p=new URLSearchParams(location.search).get("hour");if(p&&isFinite(+p))h=((+p%24)+24)%24}catch(e){}try{m=localStorage.getItem("theme")}catch(e){}if(m==="dark"||(m!=="light"&&(h<5.64||h>=18.75))){document.documentElement.classList.add("dark");document.documentElement.dataset.skyStart="night"}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Browser extensions (password managers, antivirus) add attributes to the
    // page before React loads. This stops those from showing as hydration errors.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${inter.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full" suppressHydrationWarning>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
