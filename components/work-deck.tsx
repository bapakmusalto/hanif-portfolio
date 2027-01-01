"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { ProjectIcon } from "@/components/pixel/project-icon";

export type DeckItem = {
  slug: string;
  title: string;
  summary: string;
  status: string;
  surface: string;
  icon?: string;
  product?: string;
  headlineMetric?: string;
  accent?: string;
  coverLabel?: string;
};

const accents = ["#ffb37a", "#a8a6f5", "#d7ff69", "#8ed1f5"];

const VISIBLE = 4;
const LIFT = 18; // px each card behind peeks above
const DEPTH = 70; // px each card behind is pushed back
const SWIPE = 58; // px before a drag counts as a swipe

export function WorkDeck({ items }: { items: DeckItem[] }) {
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const suppress = useRef(false);
  const total = items.length;

  const advance = () => setActive((i) => (i + 1) % total);
  const retreat = () => setActive((i) => (i - 1 + total) % total);

  const onPointerDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    start.current = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
    suppress.current = false;
    setDragX(0);
    setDragging(true);
  };

  const onPointerMove = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dx = ev.clientX - start.current.x;
    setDragX(dx);
    if (Math.abs(dx) > 6) suppress.current = true;
  };

  const endDrag = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dx = ev.clientX - start.current.x;
    start.current = null;
    setDragging(false);
    setDragX(0);
    if (Math.abs(dx) > SWIPE) {
      suppress.current = true;
      advance();
    }
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
      {/* stack */}
      <div className="relative mt-14 [perspective:1400px]">
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Selected case studies"
          tabIndex={0}
          onKeyDown={(ev) => {
            if (ev.key === "ArrowRight" || ev.key === "ArrowDown") {
              ev.preventDefault();
              advance();
            }
            if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") {
              ev.preventDefault();
              setActive((i) => (i - 1 + total) % total);
            }
          }}
          className="relative h-[430px] touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-orange-deep focus-visible:ring-offset-4 focus-visible:ring-offset-cream sm:h-[400px]"
        >
          {items.map((item, index) => {
            const offset = (index - active + total) % total;
            const top = offset === 0;
            const accent = item.accent ?? accents[index % accents.length];

            return (
              <div
                key={item.slug}
                aria-hidden={!top}
                style={
                  {
                    zIndex: total - offset,
                    opacity: offset >= VISIBLE ? 0 : 1,
                    pointerEvents: top ? "auto" : "none",
                    transform: `translate3d(${top ? dragX : 0}px, ${-offset * LIFT}px, ${-offset * DEPTH}px) rotateX(-6deg) scale(${1 - offset * 0.035})`,
                    transition: dragging
                      ? "none"
                      : "transform 460ms cubic-bezier(.2,.8,.2,1), opacity 460ms ease",
                  } as CSSProperties
                }
                className="absolute inset-x-0 top-0 will-change-transform"
                onPointerDown={top ? onPointerDown : undefined}
                onPointerMove={top ? onPointerMove : undefined}
                onPointerUp={top ? endDrag : undefined}
                onPointerCancel={top ? endDrag : undefined}
              >
                <Link
                  href={`/work/${item.slug}`}
                  onClick={(ev) => {
                    if (suppress.current) {
                      ev.preventDefault();
                      suppress.current = false;
                    }
                  }}
                  className="flex h-[380px] flex-col border-2 border-ink bg-cream shadow-[7px_7px_0_0_var(--color-ink)] transition-colors hover:border-orange-deep select-none sm:h-[360px]"
                  draggable={false}
                  onDragStart={(ev) => ev.preventDefault()}
                >
                  <div
                    className="relative flex h-24 shrink-0 items-end border-b-2 border-ink"
                    style={{ backgroundColor: accent }}
                  >
                    <div className="absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(45deg,#141414_0_1px,transparent_1px_10px)]" />
                    <span className="absolute left-3 top-3 block size-10 border-2 border-ink bg-cream p-1.5 text-ink">
                      <ProjectIcon
                        slug={item.slug}
                        icon={item.icon}
                        className="size-full"
                      />
                    </span>
                    <span className="absolute right-3 top-2 font-mono text-[12px] text-ink/70">
                      {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                    </span>
                    <span className="display px-3 pb-1.5 text-4xl leading-none text-ink">
                      {item.coverLabel ?? item.title.split(" ")[0]}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-ink-mute">
                      {item.product ? `${item.product} · ` : ""}
                      {item.status} · {item.surface}
                    </p>
                    <h3 className="display text-[27px] leading-[1.05] text-ink">
                      {item.title}
                    </h3>
                    <p className="line-clamp-2 text-[14px] leading-relaxed text-ink-soft">
                      {item.summary}
                    </p>
                    {item.headlineMetric ? (
                      <p className="line-clamp-1 border-l-2 border-ink bg-cream-deep/65 px-2.5 py-1 font-mono text-[11px] text-ink">
                        {item.headlineMetric}
                      </p>
                    ) : null}
                    <span className="mt-auto flex items-center justify-between pt-2 font-mono text-[11px] uppercase tracking-wider text-ink">
                      <span className="link-underline">Read case study</span>
                      <span>→</span>
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* index + controls */}
      <div className="flex flex-col justify-between">
        <ol className="border-t-2 border-ink">
        {items.map((item, index) => {
          const isActive = index === active;
          return (
            <li key={item.slug}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={isActive ? "true" : undefined}
                className={`group flex w-full items-center gap-4 border-b-2 border-ink/15 px-2 py-4 text-left transition-colors ${
                  isActive ? "bg-ink text-cream" : "hover:bg-cream-deep/60"
                }`}
              >
                <span
                  className={`font-mono text-[11px] ${
                    isActive ? "text-cream/60" : "text-ink-mute"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="display block truncate text-xl leading-tight">
                    {item.title}
                  </span>
                  <span
                    className={`mt-0.5 block font-mono text-[11px] uppercase tracking-wider ${
                      isActive ? "text-cream/60" : "text-ink-mute"
                    }`}
                  >
                    {item.product ? `${item.product} · ` : ""}
                    {item.status} · {item.surface}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`text-[15px] transition-transform duration-200 ${
                    isActive ? "text-lime" : "text-ink-mute group-hover:translate-x-0.5"
                  }`}
                >
                  {isActive ? "◆" : "→"}
                </span>
              </button>
            </li>
          );
        })}
        </ol>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[12px] font-bold tracking-wider text-ink">
              {String(active + 1).padStart(2, "0")}{" "}
              <span className="font-normal text-ink-mute">
                / {String(total).padStart(2, "0")}
              </span>
            </span>
            <p className="hidden font-mono text-[11px] uppercase tracking-wider text-ink-mute sm:block">
              Drag card or use ← →
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={retreat}
              aria-label="Previous card"
              className="tap cursor-pointer justify-center border-2 border-ink bg-cream px-3 font-mono text-[14px] text-ink shadow-[3px_3px_0_0_var(--color-ink)] transition-[transform,box-shadow,background-color] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-cream-deep hover:shadow-[4px_4px_0_0_var(--color-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              ←
            </button>
            <button
              type="button"
              onClick={advance}
              aria-label="Next card"
              className="tap group cursor-pointer gap-2 border-2 border-ink bg-lime px-4 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_0_var(--color-ink)] transition-[transform,box-shadow,background-color] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-ink hover:text-lime hover:shadow-[4px_4px_0_0_var(--color-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <span>Next</span>
              <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
