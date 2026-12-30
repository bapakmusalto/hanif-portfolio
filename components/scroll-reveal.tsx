"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Reveals every [data-reveal] block once it scrolls into view.
 * `html.reveal-ready` is set by an inline script before paint
 * so the hidden state never flashes.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce || !("IntersectionObserver" in window)) {
      document
        .querySelectorAll("[data-reveal]")
        .forEach((el) => el.setAttribute("data-reveal-in", ""));
      return;
    }

    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-reveal-in", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );

    const nodes = document.querySelectorAll("[data-reveal]");
    nodes.forEach((node) => io.observe(node));

    return () => io.disconnect();
  }, [pathname]);

  return null;
}
