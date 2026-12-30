"use client";

import { useEffect, useRef } from "react";
import { LiftoffHero } from "@/components/liftoff";

/**
 * Sky hero: pixel sky bands, sun, clouds and hills behind the rocket,
 * grass tufts in front. Each layer moves at a different rate on scroll.
 */
export function SkyHero() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const paint = () => {
      raf = 0;
      el.style.setProperty("--p", `${window.scrollY}px`);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    paint();
    if (!reduced.matches) {
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      id="hero"
      ref={host}
      className="relative isolate overflow-hidden bg-[#7ec8f2]"
    >
      {/* stepped sky bands */}
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-[46%] bg-[#7ec8f2]" />
        <div className="absolute inset-x-0 top-[46%] h-[18%] bg-[#8ed1f5]" />
        <div className="absolute inset-x-0 top-[64%] h-full bg-[#a3ddf8]" />
      </div>

      {/* sun — barely moves */}
      <div
        className="absolute right-[7%] top-[13%] w-16 sm:w-24 lg:w-28"
        style={{ transform: "translate3d(0, calc(var(--p, 0px) * 0.03), 0)" }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-full">
          <g fill="#ffd23f">
            <rect x="6" y="2" width="4" height="12" />
            <rect x="2" y="6" width="12" height="4" />
            <rect x="4" y="4" width="8" height="8" />
          </g>
          <g fill="#ffe680">
            <rect x="7" y="4" width="2" height="8" />
            <rect x="4" y="7" width="8" height="2" />
          </g>
        </svg>
      </div>

      {/* far clouds — drift slowly, parallax on scroll */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[70%] overflow-hidden"
        style={{ transform: "translate3d(0, calc(var(--p, 0px) * 0.07), 0)" }}
        aria-hidden="true"
      >
        <Cloud className="left-[8%] top-[20%] w-32 opacity-80 sm:w-44" drift="22s" driftDelay="-6s" driftBy="26px" />
        <Cloud className="left-[58%] top-[12%] w-24 opacity-70 sm:w-32" drift="17s" driftDelay="-11s" driftBy="18px" />
        <Cloud className="left-[78%] top-[34%] w-36 opacity-65 sm:w-52" drift="26s" driftDelay="-3s" driftBy="30px" />
      </div>

      {/* near clouds */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[70%] overflow-hidden"
        style={{ transform: "translate3d(0, calc(var(--p, 0px) * 0.16), 0)" }}
        aria-hidden="true"
      >
        <Cloud className="left-[-4%] top-[42%] w-40 sm:w-56" tone="near" drift="13s" driftDelay="-4s" driftBy="22px" />
        <Cloud className="left-[42%] top-[30%] w-28 sm:w-40" tone="near" drift="15s" driftDelay="-9s" driftBy="16px" />
        <Cloud className="left-[86%] top-[52%] w-32 sm:w-44" tone="near" drift="12s" driftDelay="-2s" driftBy="20px" />
      </div>

      {/* distant hills */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%]"
        style={{ transform: "translate3d(0, calc(var(--p, 0px) * 0.11), 0)" }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 160 24"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          className="h-full w-full"
        >
          <path
            d="M0 16h4v-3h4v-3h6v-2h6v2h6v2h8v3h8v-2h6v-3h6v-2h8v2h6v3h8v2h8v-2h6v-2h8v2h6v3h8v2h8v-2h6v-3h6v3h10v5H0Z"
            fill="#6fa9c9"
          />
          <path
            d="M0 21h10v-2h8v-2h8v2h8v1h10v-2h8v-2h10v2h8v1h10v-2h8v-2h10v2h8v1h12v-2h8v2h16v4H0Z"
            fill="#5d9a86"
          />
        </svg>
      </div>

      {/* rocket (Liftoff canvas is transparent, sits above the sky) */}
      <div className="relative z-10">
        <LiftoffHero />
      </div>

      {/* foreground grass — fastest layer, corners only so the pad stays clear */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-between"
        style={{ transform: "translate3d(0, calc(var(--p, 0px) * 0.3), 0)" }}
        aria-hidden="true"
      >
        <Grass className="w-40 sm:w-64 lg:w-80" flip />
        <Grass className="w-40 sm:w-64 lg:w-80" />
      </div>

      {/* sky → cream dither */}
      <div className="dither-sky relative z-20" aria-hidden="true" />
    </div>
  );
}

function Cloud({
  className = "",
  tone = "far",
  drift,
  driftDelay,
  driftBy = "20px",
}: {
  className?: string;
  tone?: "far" | "near";
  drift?: string;
  driftDelay?: string;
  driftBy?: string;
}) {
  const body = tone === "near" ? "#ffffff" : "#e9f7ff";
  const shade = tone === "near" ? "#dceffc" : "#d3ebfa";

  return (
    <svg
      viewBox="0 0 40 18"
      shapeRendering="crispEdges"
      className={`absolute ${className}`}
      style={
        drift
          ? {
              animation: `cloud-drift ${drift} ease-in-out ${driftDelay ?? "0s"} infinite alternate`,
              ["--drift" as string]: driftBy,
            }
          : undefined
      }
    >
      <g fill={shade}>
        <rect x="6" y="8" width="30" height="7" />
        <rect x="10" y="5" width="18" height="4" />
        <rect x="14" y="2" width="9" height="4" />
      </g>
      <g fill={body}>
        <rect x="6" y="10" width="30" height="4" />
        <rect x="10" y="7" width="18" height="3" />
        <rect x="14" y="4" width="9" height="3" />
        <rect x="2" y="12" width="6" height="2" />
        <rect x="36" y="12" width="4" height="2" />
      </g>
    </svg>
  );
}

function Grass({
  className = "",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 44 22"
      shapeRendering="crispEdges"
      className={`${className} ${flip ? "-scale-x-100" : ""}`}
    >
      <g fill="#3f9142">
        <rect x="0" y="14" width="44" height="8" />
        <rect x="4" y="9" width="4" height="6" />
        <rect x="12" y="6" width="4" height="9" />
        <rect x="20" y="10" width="4" height="5" />
        <rect x="28" y="4" width="4" height="11" />
        <rect x="36" y="9" width="4" height="6" />
      </g>
      <g fill="#54ab54">
        <rect x="8" y="11" width="2" height="3" />
        <rect x="16" y="8" width="2" height="6" />
        <rect x="24" y="12" width="2" height="3" />
        <rect x="32" y="6" width="2" height="8" />
        <rect x="0" y="14" width="44" height="2" />
      </g>
    </svg>
  );
}
