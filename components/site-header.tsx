"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const isHome = pathname === "/";
  const isDark = pathname === "/work";
  const bar = useRef<HTMLDivElement>(null);

  // --nav runs 0 → 1 with scroll so the pixel frame settles in smoothly.
  useEffect(() => {
    if (isAdmin) return;
    const el = bar.current;
    if (!el) return;

    if (!isHome) {
      el.style.setProperty("--nav", "1");
      return;
    }

    let raf = 0;
    const paint = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / 64));
      el.style.setProperty("--nav", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isHome, isAdmin]);

  if (isAdmin) return null;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          ref={bar}
          style={
            {
              "--nav": isHome ? 0 : 1,
              maxWidth: "calc(1180px - var(--nav) * 48px)",
            } as React.CSSProperties
          }
          className="relative mx-auto flex h-14 items-center justify-between gap-3 px-3 sm:h-[60px] sm:gap-6 sm:px-4"
        >
          {/* crisp pixel-brutalist floating frame, opacity driven by --nav */}
          <span
            aria-hidden
            className={`nav-glass pointer-events-none absolute inset-0 ${
              isDark ? "nav-glass-dark" : ""
            }`}
            style={{ opacity: "var(--nav)" }}
          />

          {/* Brand mark + wordmark */}
          <Link
            href="/"
            className={`tap group relative flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap ${
              isDark ? "text-cream" : "text-ink"
            }`}
          >
            <span
              aria-hidden="true"
              className={`grid size-7 shrink-0 place-items-center border-2 font-display text-[17px] leading-none transition-transform duration-150 group-hover:-translate-y-0.5 ${
                isDark
                  ? "border-cream bg-lime text-ink"
                  : "border-ink bg-ink text-lime"
              }`}
            >
              H
            </span>
            <span className="flex items-baseline gap-2">
              <span className="display text-[22px] leading-none tracking-tight sm:text-[24px]">
                Hanif<span className="hidden sm:inline"> Maulana</span>
              </span>
              <span
                className={`hidden font-mono text-[11px] uppercase tracking-wider lg:inline ${
                  isDark ? "text-cream-mute" : "text-ink-mute"
                }`}
              >
                / apm
              </span>
            </span>
          </Link>

          {/* Navigation + tactile CTA */}
          <nav
            aria-label="Primary"
            className="relative flex items-center gap-1 sm:gap-2"
          >
            {site.nav.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`tap relative gap-1.5 border-2 px-2.5 font-mono text-[12px] uppercase tracking-wider transition-colors sm:px-3 ${
                    active
                      ? isDark
                        ? "border-cream bg-cream font-bold text-space"
                        : "border-ink bg-ink font-bold text-cream"
                      : isDark
                        ? "border-transparent text-cream/80 hover:border-cream/40 hover:bg-white/5 hover:text-cream"
                        : "border-transparent text-ink/80 hover:border-ink/30 hover:bg-ink/5 hover:text-ink"
                  }`}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className={`size-1.5 ${isDark ? "bg-space" : "bg-lime"}`}
                    />
                  ) : null}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <a
              href={`mailto:${site.email}`}
              aria-label="Email Hanif"
              className={`tap ml-1 gap-1.5 border-2 bg-lime px-3 font-mono text-[12px] font-bold uppercase tracking-wider text-ink transition-[transform,box-shadow,background-color,color] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none sm:ml-2 sm:px-3.5 ${
                isDark
                  ? "border-cream shadow-[3px_3px_0_0_rgba(244,240,232,0.4)] hover:bg-cream hover:text-space hover:shadow-[4px_4px_0_0_rgba(244,240,232,0.5)]"
                  : "border-ink shadow-[3px_3px_0_0_var(--color-ink)] hover:bg-ink hover:text-lime hover:shadow-[4px_4px_0_0_var(--color-ink)]"
              }`}
            >
              <span className="sm:hidden">Mail</span>
              <span className="hidden sm:inline">Let&apos;s talk</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ↗
              </span>
            </a>
          </nav>
        </div>
      </header>

      {/* fixed bar does not take flow space on the hero page */}
      <div
        aria-hidden
        className={
          isHome ? "hidden" : `h-[5.25rem] ${isDark ? "bg-space" : ""}`
        }
      />
    </>
  );
}
