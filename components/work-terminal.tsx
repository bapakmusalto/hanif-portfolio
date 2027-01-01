"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ProjectIcon } from "@/components/pixel/project-icon";
import type { CaseStudyMeta } from "@/lib/content";

type WorkItem = Omit<CaseStudyMeta, "content"> & {
  product?: string;
  accent?: string;
  headlineMetric?: string;
  readingTime?: number;
};

const ACCENTS = ["#ffb37a", "#a8a6f5", "#d7ff69", "#8ed1f5", "#ff8fb3", "#ffd23f"];

function statusTone(status: string) {
  const s = status.toLowerCase();
  if (s === "shipped") return "bg-lime text-ink border-lime";
  if (s === "ongoing") return "bg-[#8ed1f5] text-ink border-[#8ed1f5]";
  return "bg-cream/15 text-cream border-cream/35";
}

function statusDot(status: string, active: boolean) {
  if (active) return "bg-ink";
  const s = status.toLowerCase();
  if (s === "shipped") return "bg-lime";
  if (s === "ongoing") return "bg-[#8ed1f5]";
  return "bg-[#ffb37a]";
}

export function WorkTerminal({
  items,
  showStatusFilter = true,
}: {
  items: WorkItem[];
  showStatusFilter?: boolean;
}) {
  const filters = useMemo(() => {
    const seen = new Set<string>();
    const list = ["All"];
    for (const item of items) {
      if (!seen.has(item.status)) {
        seen.add(item.status);
        list.push(item.status);
      }
    }
    return list;
  }, [items]);

  const [filter, setFilter] = useState<string>("All");
  const [selectedSlug, setSelectedSlug] = useState<string>(items[0]?.slug ?? "");

  const filtered = useMemo(() => {
    if (!showStatusFilter || filter === "All") return items;
    return items.filter(
      (item) => item.status.toLowerCase() === filter.toLowerCase(),
    );
  }, [filter, items, showStatusFilter]);

  const activeIndex = useMemo(() => {
    const idx = filtered.findIndex((item) => item.slug === selectedSlug);
    return idx >= 0 ? idx : 0;
  }, [filtered, selectedSlug]);

  const activeItem = filtered[activeIndex] ?? items[0];

  // Keep selectedSlug synced when switching filter tabs
  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((i) => i.slug === selectedSlug)) {
      setSelectedSlug(filtered[0].slug);
    }
  }, [filtered, selectedSlug]);

  const step = (delta: number) => {
    if (!filtered.length) return;
    const next = (activeIndex + delta + filtered.length) % filtered.length;
    setSelectedSlug(filtered[next].slug);
  };

  if (!activeItem) return null;

  const globalIndex = items.findIndex((i) => i.slug === activeItem.slug);
  const accent =
    activeItem.accent ??
    ACCENTS[(globalIndex >= 0 ? globalIndex : 0) % ACCENTS.length];
  const solidMetrics = activeItem.metrics
    .filter((m) => m.after.trim() !== "—" && m.after.trim() !== "")
    .slice(0, 2);

  return (
    <div className={showStatusFilter ? "mt-7" : "mt-6"}>
      {/* Filter bar */}
      {showStatusFilter ? (
      <div
        role="tablist"
        aria-label="Filter projects by status"
        className="flex flex-wrap items-center gap-2"
      >
        {filters.map((tab) => {
          const count =
            tab === "All"
              ? items.length
              : items.filter((i) => i.status.toLowerCase() === tab.toLowerCase())
                  .length;
          const isCurrent = filter === tab;

          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setFilter(tab)}
              className={`tap cursor-pointer gap-2 border-2 px-3 font-mono text-[12px] uppercase tracking-wider transition-colors ${
                isCurrent
                  ? "border-lime bg-lime font-bold text-ink shadow-[3px_3px_0_0_rgba(244,240,232,0.35)]"
                  : "border-cream/25 bg-space-soft/70 text-cream/75 hover:border-cream/60 hover:text-cream"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`text-[11px] ${
                  isCurrent ? "text-ink/70" : "text-cream/45"
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>
      ) : null}

      {/* Split game-select terminal */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-start lg:gap-8">
        {/* Left: selectable mission list */}
        <div
          role="listbox"
          aria-label="Projects"
          onKeyDown={(ev) => {
            if (ev.key === "ArrowDown" || ev.key === "ArrowRight") {
              ev.preventDefault();
              step(1);
            }
            if (ev.key === "ArrowUp" || ev.key === "ArrowLeft") {
              ev.preventDefault();
              step(-1);
            }
          }}
          className="border-2 border-cream/25 bg-space-soft/75"
        >
          <ul className="divide-y-2 divide-cream/15">
            {filtered.map((item, idx) => {
              const isSelected = item.slug === activeItem.slug;

              return (
                <li key={item.slug}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSelectedSlug(item.slug)}
                    className={`group flex w-full cursor-pointer items-center gap-3.5 px-4 py-4 text-left transition-colors ${
                      isSelected
                        ? "bg-lime text-ink"
                        : "text-cream hover:bg-white/5"
                    }`}
                  >
                    <span
                      className={`font-mono text-[12px] ${
                        isSelected ? "font-bold text-ink/70" : "text-cream-mute"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    <span
                      className={`grid size-9 shrink-0 place-items-center border-2 p-1.5 ${
                        isSelected
                          ? "border-ink bg-cream text-ink"
                          : "border-cream/25 bg-space text-cream group-hover:border-lime group-hover:text-lime"
                      }`}
                    >
                      <ProjectIcon
                        slug={item.slug}
                        icon={item.icon}
                        className="size-full"
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="display block truncate text-[22px] leading-tight">
                        {item.title}
                      </span>
                      <span
                        className={`mt-1 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider ${
                          isSelected ? "text-ink/75" : "text-cream-mute"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block size-1.5 ${statusDot(
                            item.status,
                            isSelected,
                          )}`}
                        />
                        <span>
                          {item.product ? `${item.product} · ` : ""}
                          {item.status}
                        </span>
                        <span>·</span>
                        <span className="truncate">{item.timeline}</span>
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`font-mono text-[14px] transition-transform duration-150 ${
                        isSelected
                          ? "font-bold text-ink"
                          : "text-cream-mute group-hover:translate-x-0.5 group-hover:text-lime"
                      }`}
                    >
                      {isSelected ? "◆" : "→"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: rich preview panel with stable height so page never jumps */}
        <div className="flex flex-col border-2 border-cream bg-space-soft shadow-[6px_6px_0_0_rgba(215,255,105,0.85)] lg:sticky lg:top-24 lg:min-h-[560px]">
          {/* Colored pixel header banner */}
          <div
            className="relative flex h-28 items-end justify-between overflow-hidden border-b-2 border-cream px-5 pb-3 pt-4"
            style={{ backgroundColor: accent }}
          >
            <div className="absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(45deg,#141414_0_1px,transparent_1px_10px)]" />

            <div className="relative flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center border-2 border-ink bg-cream p-2 text-ink shadow-[3px_3px_0_0_var(--color-ink)]">
                <ProjectIcon
                  slug={activeItem.slug}
                  icon={activeItem.icon}
                  className="size-full"
                />
              </span>
              <span className="display text-4xl leading-none text-ink sm:text-5xl">
                {activeItem.coverLabel ?? activeItem.title.split(" ")[0]}
              </span>
            </div>

            <div className="relative flex flex-col items-end gap-1.5">
              <span className="border-2 border-ink bg-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cream">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(filtered.length).padStart(2, "0")}
              </span>
              <span className="border-2 border-ink bg-cream px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                {activeItem.product ?? activeItem.status}
              </span>
            </div>
          </div>

          {/* Preview body */}
          <div className="flex flex-1 flex-col gap-6 p-5 sm:p-7">
            <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`border px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${statusTone(
                  activeItem.status,
                )}`}
              >
                {activeItem.status}
              </span>
              {activeItem.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-cream/25 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-cream/75"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h2 className="display mt-4 text-3xl leading-[1.02] text-cream sm:text-4xl">
              {activeItem.title}
            </h2>

            <p className="mt-3 text-[15px] leading-relaxed text-cream/80">
              {activeItem.summary}
            </p>

            {/* Metadata grid */}
            <dl className="mt-6 grid grid-cols-2 gap-px border-2 border-cream/20 bg-cream/20">
              {[
                ["Role", activeItem.role],
                ["Timeline", activeItem.timeline],
                ["Surface", activeItem.surface],
                ["Team", activeItem.team],
              ].map(([label, value]) => (
                <div key={label} className="bg-space p-3">
                  <dt className="font-mono text-[10px] uppercase tracking-widest text-cream-mute">
                    {label}
                  </dt>
                  <dd className="mt-1 text-[13.5px] leading-snug text-cream">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Concrete outcomes when available */}
            {solidMetrics.length > 0 ? (
              <div className="mt-5 border-2 border-cream/20 bg-space/70 p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-lime">
                  Key shift
                </p>
                <ul className="mt-2.5 space-y-2">
                  {solidMetrics.map((m) => (
                    <li
                      key={m.label}
                      className="flex flex-wrap items-baseline justify-between gap-2 text-[13.5px]"
                    >
                      <span className="text-cream/75">{m.label}</span>
                      <span className="font-mono text-[12px] text-lime">
                        {m.before !== "—" && m.before !== ""
                          ? `${m.before} → ${m.after}`
                          : m.after}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : activeItem.headlineMetric ? (
              <div className="mt-5 border-2 border-cream/20 bg-space/70 p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-lime">
                  Key shift
                </p>
                <p className="mt-2 font-mono text-[12.5px] leading-snug text-cream/90">
                  {activeItem.headlineMetric}
                </p>
              </div>
            ) : null}

            </div>

            {/* Primary CTA + prev/next controls */}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t-2 border-cream/15 pt-5">
              <Link
                href={`/work/${activeItem.slug}`}
                className="tap group gap-2 border-2 border-cream bg-lime px-5 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0_0_#f4f0e8] transition-[transform,box-shadow,background-color] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-cream hover:shadow-[5px_5px_0_0_#d7ff69] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <span>Open case study</span>
                <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                  →
                </span>
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous project"
                  className="tap cursor-pointer justify-center border-2 border-cream/35 bg-space px-3 font-mono text-[14px] text-cream transition-colors hover:border-lime hover:text-lime"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next project"
                  className="tap cursor-pointer justify-center border-2 border-cream/35 bg-space px-3 font-mono text-[14px] text-cream transition-colors hover:border-lime hover:text-lime"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
