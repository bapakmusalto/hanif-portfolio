"use client";

import { useEffect, useRef } from "react";

/**
 * Pixel scramble: each glyph cycles through noise, then settles.
 * Reveal order runs outward from the centre of the line (stagger from center).
 */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-/<>[]{}=";

export function ScrambleLines({
  lines,
  className,
}: {
  lines: string[];
  className?: string;
}) {
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const chars = Array.from(
      el.querySelectorAll<HTMLElement>("[data-char]"),
    );
    if (!chars.length) return;

    const final = chars.map((c) => c.dataset.char ?? "");
    const total = chars.length;
    const centre = (total - 1) / 2;
    const START = performance.now() + 140;
    const STEP = 55; // ms added per distance ring from the centre
    const RUN = 520; // ms of noise per glyph
    const TICK = 68; // ms between glyph changes
    const ring = chars.map((_, i) => Math.abs(i - centre));
    const phase = new Array<number>(total).fill(-1);
    const settled = new Array<boolean>(total).fill(false);
    let raf = 0;

    const frame = (now: number) => {
      let alive = false;

      for (let i = 0; i < total; i++) {
        const ends = START + RUN + ring[i] * STEP;

        if (now >= ends) {
          if (!settled[i]) {
            chars[i].textContent = final[i];
            settled[i] = true;
          }
          continue;
        }

        alive = true;
        if (now < START) continue;
        if (final[i] === " ") continue;

        const p = Math.floor((now - START) / TICK);
        if (p === phase[i]) continue;
        phase[i] = p;

        const seed = (i + 1) * 977 + p * 131;
        chars[i].textContent = GLYPHS[seed % GLYPHS.length];
      }

      if (alive) raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <span ref={host} className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden="true">
        {lines.map((line, li) => {
          const words = line.split(/\s+/).filter(Boolean);
          return (
            <span className="pxs-line" key={li}>
              {words.map((word, wi) => (
                <span key={wi} className="whitespace-pre">
                  {Array.from(word).map((ch, ci) => (
                    <span key={ci} data-char={ch}>
                      {ch}
                    </span>
                  ))}
                  {wi < words.length - 1 ? " " : null}
                </span>
              ))}
            </span>
          );
        })}
      </span>
    </span>
  );
}
