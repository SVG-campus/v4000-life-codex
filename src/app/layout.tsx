import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "v4000 Life Codex \u2014 Awards, 250 Goals, Literature & Film Subgenres, Art, Music & Hobbies",
  description: "AxiomWeave v4000 RTX 4090 archive: Nobel/Fields/Turing awards, 250 life goals, 60 books across 12 subgenres + Bibliotheca 1000, 50 films across 10 subgenres, Art, Music & Hobbies.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
