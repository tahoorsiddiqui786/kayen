import type { Metadata } from "next";
import {
  Space_Grotesk,
  Syne,
  Cormorant_Garamond,
  Bebas_Neue,
  JetBrains_Mono,
  Rubik_Glitch,
  Bangers,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeContext";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { CommandPalette } from "@/components/CommandPalette";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brutalist",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const rubikGlitch = Rubik_Glitch({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anarchy",
  display: "swap",
});

const bangers = Bangers({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-comic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KAYEN — The Infinite Visual Omniverse",
  description:
    "Hyper-aesthetic multi-dimensional visual omniverse uniting cinema noir, anarchy, cosmos, 4D exoverse, hypothetical worlds, luxury craft, and AI art direction.",
  icons: {
    icon: "/assets/brand/kayen-crest-480w.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="obsidian-cinema"
      className={[
        spaceGrotesk.variable,
        syne.variable,
        cormorant.variable,
        bebas.variable,
        jetbrains.variable,
        rubikGlitch.variable,
        bangers.variable,
      ].join(" ")}
    >
      <body className="antialiased selection:bg-[var(--k-accent)] selection:text-black">
        <ThemeProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
          <CommandPalette />
        </ThemeProvider>
      </body>
    </html>
  );
}
