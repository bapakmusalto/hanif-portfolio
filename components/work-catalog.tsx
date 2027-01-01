"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ProjectIcon } from "@/components/pixel/project-icon";
import { WorkTerminal } from "@/components/work-terminal";
import type { CaseStudyMeta } from "@/lib/content";
import type { ShippedItem } from "@/lib/shipped";

export type CatalogItem = Omit<CaseStudyMeta, "content"> & {
  product: string;
  tier: "flagship" | "supporting" | "concept";
  readingTime: number;
};

function statusPillClasses(status: string) {
  const s = status.toLowerCase();
  if (s === "shipped") return "border-ink bg-lime text-ink";
  if (s === "ongoing" || s === "scoped")
    return "border-ink bg-[#8ed1f5] text-ink";
  return "border-cream/40 bg-space text-cream";
}

export function WorkCatalog({
  items,
  shippedLog,
}: {
  items: CatalogItem[];
  shippedLog: ShippedItem[];
}) {
  const flagships = useMemo(
    () => items.filter((item) => item.tier !== "concept"),
    [items],
  );
  const concepts = useMemo(
    () => items.filter((item) => item.tier === "concept"),
    [items],
  );

  const filterTabs = useMemo(() => {
    const products = new Set<string>();
    for (const item of flagships) products.add(item.product);
    for (const entry of shippedLog) products.add(entry.product);

    const tabs = [
      { id: "All", label: "All", count: items.length },
      ...[...products].map((product) => ({
        id: product,
        label: product,
        count: flagships.filter((i) => i.product === product).length,
      })),
    ];

    if (concepts.length > 0) {
      tabs.push({
        id: "Concepts",
        label: "Concepts",
        count: concepts.length,
      });
    }

    return tabs;
  }, [concepts.length, flagships, items.length, shippedLog]);

  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const visibleFlagships = useMemo(() => {
    if (activeFilter === "Concepts") return [];
    if (activeFilter === "All") return flagships;
    return flagships.filter((item) => item.product === activeFilter);
  }, [activeFilter, flagships]);

  const visibleLog = useMemo(() => {
    if (activeFilter === "Concepts") return [];
    if (activeFilter === "All") return shippedLog;
    return shippedLog.filter((entry) => entry.product === activeFilter);
  }, [activeFilter, shippedLog]);

  const showConcepts = activeFilter === "All" || activeFilter === "Concepts";

  return (
    <div className="mt-8 space-y-16">
      {/* Product filter bar */}
      <div
        role="tablist"
        aria-label="Filter work by product"
        className="flex flex-wrap items-center gap-2"
      >
        {filterTabs.map((tab) => {
          const isCurrent = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setActiveFilter(tab.id)}
              className={`tap cursor-pointer gap-2 border-2 px-3.5 font-mono text-[12px] uppercase tracking-wider transition-colors ${
                isCurrent
                  ? "border-lime bg-lime font-bold text-ink shadow-[3px_3px_0_0_rgba(244,240,232,0.35)]"
                  : "border-cream/25 bg-space-soft/75 text-cream/80 hover:border-cream/65 hover:text-cream"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] ${
                  isCurrent ? "text-ink/70" : "text-cream/45"
                }`}
              >
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Chapter 1: Flagship Case Studies */}
      {visibleFlagships.length > 0 ? (
        <section aria-labelledby="chapter-flagship">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-cream/20 pb-3">
            <div>
              <p className="kicker text-lime">01 — Product case studies</p>
              <h2
                id="chapter-flagship"
                className="display mt-1 text-3xl leading-none text-cream sm:text-4xl"
              >
                {activeFilter === "All"
                  ? "Shipped & ongoing work at Komerce"
                  : `${activeFilter} case studies`}
              </h2>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-cream-mute">
              {visibleFlagships.length}{" "}
              {visibleFlagships.length === 1 ? "project" : "projects"}
            </p>
          </div>

          <WorkTerminal items={visibleFlagships} showStatusFilter={false} />
        </section>
      ) : null}

      {/* Chapter 2: Also Shipped & Scoped Ledger */}
      {visibleLog.length > 0 ? (
        <section aria-labelledby="chapter-shipped">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-cream/20 pb-3">
            <div>
              <p className="kicker text-lime">02 — Also shipped</p>
              <h2
                id="chapter-shipped"
                className="display mt-1 text-3xl leading-none text-cream sm:text-4xl"
              >
                Smaller shipped releases
              </h2>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-cream-mute">
              Click any row for scope notes
            </p>
          </div>

          <ul className="mt-6 divide-y-2 divide-cream/15 border-2 border-cream/25 bg-space-soft/75">
            {visibleLog.map((entry) => {
              const isExpanded = expandedLogId === entry.id;
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedLogId(isExpanded ? null : entry.id)
                    }
                    className={`group flex w-full cursor-pointer flex-col gap-2 px-4 py-4 text-left transition-colors sm:px-5 ${
                      isExpanded ? "bg-space" : "hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border border-cream/35 bg-space px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-lime">
                          {entry.product}
                        </span>
                        <span
                          className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${statusPillClasses(
                            entry.status,
                          )}`}
                        >
                          {entry.status}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-cream-mute">
                          {entry.surface} · {entry.quarter}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`grid size-7 shrink-0 place-items-center border-2 font-mono text-[14px] leading-none transition-colors ${
                          isExpanded
                            ? "border-lime bg-lime font-bold text-ink"
                            : "border-cream/30 text-cream/75 group-hover:border-lime group-hover:text-lime"
                        }`}
                      >
                        {isExpanded ? "−" : "+"}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
                      <h3 className="display text-[23px] leading-tight text-cream group-hover:text-lime">
                        {entry.title}
                      </h3>
                      <p className="max-w-[52ch] text-[13.5px] leading-snug text-cream/70 md:text-right">
                        {entry.oneLiner}
                      </p>
                    </div>
                  </button>

                  {isExpanded ? (
                    <div className="border-t border-cream/15 bg-space/90 px-4 py-4 sm:px-5">
                      <p className="max-w-[74ch] text-[14px] leading-relaxed text-cream/85">
                        {entry.detail}
                      </p>
                      {entry.tags.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {entry.tags.map((tag) => (
                            <span
                              key={tag}
                              className="border border-cream/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cream-mute"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* Chapter 3: Concept Explorations */}
      {showConcepts && concepts.length > 0 ? (
        <section aria-labelledby="chapter-concepts">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-cream/20 pb-3">
            <div>
              <p className="kicker text-cream-mute">
                {activeFilter === "Concepts" ? "01" : "03"} — Concept explorations
              </p>
              <h2
                id="chapter-concepts"
                className="display mt-1 text-3xl leading-none text-cream sm:text-4xl"
              >
                Solo design &amp; workflow studies
              </h2>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-cream-mute">
              Unshipped exercises
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {concepts.map((item) => (
              <Link
                key={item.slug}
                href={`/work/${item.slug}`}
                className="group flex flex-col gap-3.5 border-2 border-cream/30 bg-space-soft/55 p-5 transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-cream hover:shadow-[4px_4px_0_0_rgba(244,240,232,0.35)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="grid size-10 shrink-0 place-items-center border-2 border-ink p-1.5 text-ink"
                    style={{ backgroundColor: item.accent ?? "#e9e3d6" }}
                  >
                    <ProjectIcon
                      slug={item.slug}
                      icon={item.icon}
                      className="size-full"
                    />
                  </span>
                  <span className="border border-cream/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cream/75">
                    Concept · {item.timeline}
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-cream-mute">
                    {item.surface} · {item.team}
                  </p>
                  <h3 className="display mt-1 text-2xl leading-tight text-cream transition-colors group-hover:text-lime">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-cream/75">
                    {item.summary}
                  </p>
                </div>

                <span className="mt-auto flex items-center justify-between pt-1 font-mono text-[11px] uppercase tracking-wider text-cream/75 group-hover:text-lime">
                  <span>Read note</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-150 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
