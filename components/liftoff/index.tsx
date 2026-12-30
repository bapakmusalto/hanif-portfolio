"use client";

// Hero: "Liftoff" by MetalForge (https://metalforge.xyz) — free edition.
// Pixel rocket, launch smoke and hand physics. Vendored in ./pixelsite.
import { useEffect, useState } from "react";
import Site from "./pixelsite/Liftoff.jsx";
import { ScrambleLines } from "@/components/scramble-text";
import { site } from "@/lib/site";

const WORDS = {
  brand: { label: site.name, href: "/" },
  links: [
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
  ],
  cta: { label: "Let's talk", href: `mailto:${site.email}` },
  kicker: "PRODUCT MANAGER · OPEN TO NEW OPPORTUNITIES",
  title: ["Turning user", "problems into", "launched products."],
  text: site.description,
  primary: { label: "View work", href: "/work" },
  secondary: { label: "About me", href: "/about" },
  waiting: "Ready on the pad",
  hint: "click to launch",
};

const SETTINGS = {
  appearance: "light",
  cell: 8,
  gap: 0,
  chip: true,
  speed: 0.9,
  hand: 1,
  auto: true,
  wait: 7,
  countdown: 3,
  thrust: 1,
  flameLength: 1.1,
  deluge: 1,
  smoke: 1.2,
  smokeLife: 1,
  vapour: 1,
  wind: 1.2,
  swirl: 1,

  // sky scene palette: ink on blue, grass at the horizon
  page: "#7ec8f2",
  pageDark: "#7ec8f2",
  ink: "#141414",
  inkDark: "#141414",
  muted: "#24333d",
  mutedDark: "#24333d",
  line: "#14141466",
  lineDark: "#14141466",
  button: "#141414",
  buttonDark: "#141414",
  buttonInk: "#f4f0e8",
  buttonInkDark: "#f4f0e8",
  accent: "#ff3700",
  accentDark: "#ff3700",
  blue: "#3f7f45",
  blueDark: "#3f7f45",
  field: "#58a85a",
  fieldDark: "#58a85a",
  flame: "#ff3700",
  flameDark: "#ff3700",
};

export function LiftoffHero() {
  // Smaller pixels on phones keep the whole rocket below the copy panel.
  const [cell, setCell] = useState(8);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const apply = () => setCell(mq.matches ? 5 : 8);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <Site
      {...SETTINGS}
      cell={cell}
      onDebug={undefined}
      words={WORDS}
      height="clamp(560px, 82svh, 760px)"
      className="hanif-liftoff"
      renderTitle={(lines: string[]) => <ScrambleLines lines={lines} />}
    />
  );
}
