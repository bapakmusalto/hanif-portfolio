import Link from "next/link";
import type { CSSProperties } from "react";
import { CopyEmailButton } from "@/components/copy-email-button";
import { CtaGrid } from "@/components/cta-grid";
import { SkyHero } from "@/components/hero/sky-hero";
import { WorkDeck } from "@/components/work-deck";
import { getAbout } from "@/lib/about";
import { getWork, resolveProduct } from "@/lib/content";
import { getShippedLog } from "@/lib/shipped";
import { highlights, site } from "@/lib/site";

const capabilities = [
  {
    title: "Product discovery & scoping",
    body: "Turning rough ideas or real user pain points into clear PRDs, user flows, and realistic sprint plans.",
  },
  {
    title: "0 → 1 & workflow revamps",
    body: "Shaping B2B dashboards, mobile apps, and web products around how people actually work day to day.",
  },
  {
    title: "End-to-end execution",
    body: "Bridging business goals, user experience, and engineering so edge cases are caught early and features ship cleanly.",
  },
];

export default function HomePage() {
  const work = getWork();
  const shippedCount = getShippedLog().length;
  const experience = getAbout().experience.slice(0, 3);
  const caseStudies = work.filter((item) => item.type === "case-study");
  const showcase = [
    ...caseStudies.filter((item) => item.featured),
    ...caseStudies.filter((item) => !item.featured),
  ].slice(0, 4);

  return (
    <>
      {/* Hero — pixel rocket over a parallax sky */}
      <div className="relative">
        <SkyHero />
      </div>

      {/* Proof */}
      <section className="border-b-2 border-ink bg-cream">
        <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 sm:grid-cols-3">
          {highlights.map((item, index) => (
            <div
              key={item.label}
              data-reveal
              style={{ "--reveal-delay": `${index * 80}ms` } as CSSProperties}
              className={`px-5 py-6 sm:px-8 ${
                index > 0
                  ? "border-t-2 border-ink sm:border-l-2 sm:border-t-0"
                  : ""
              }`}
            >
              <p className="display text-5xl leading-none">{item.value}</p>
              <p className="mt-2 text-[14px] font-medium text-ink">
                {item.label}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-mute">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Selected work */}
      <section
        id="work"
        className="grid-paper mx-auto w-full max-w-[1180px] px-5 py-14 sm:px-8 sm:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div data-reveal>
            <p className="kicker text-ink-mute">01 — Selected work</p>
            <h2 className="display mt-2 text-4xl sm:text-5xl">
              Projects I&apos;ve worked on, and how we approached them.
            </h2>
          </div>
          <p className="max-w-[34ch] text-[14px] leading-relaxed text-ink-soft">
            Four highlights to start with — drag the cards or pick one from the
            list. The rest are on the Work page.
          </p>
        </div>

        <div className="rule-steps mt-6" aria-hidden="true" />

        <div className="mt-8" data-reveal>
          <WorkDeck
            items={showcase.map((item) => ({
              slug: item.slug,
              title: item.title,
              summary: item.summary,
              status: item.status,
              surface: item.surface,
              icon: item.icon,
              product: resolveProduct(item),
              headlineMetric: item.headlineMetric,
              accent: item.accent,
              coverLabel: item.coverLabel,
            }))}
          />
        </div>

        <Link
          href="/work"
          data-reveal
          style={{ "--reveal-delay": "180ms" } as CSSProperties}
          className="group mt-5 flex items-center justify-between gap-4 border-2 border-ink bg-cream px-5 py-4 transition-colors hover:bg-ink hover:text-cream"
        >
          <span className="display text-2xl sm:text-3xl">
            See all {caseStudies.length} case studies &amp; {shippedCount}{" "}
            releases
          </span>
          <span className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider">
            <span className="hidden sm:inline">Full index</span>
            <span className="text-[16px] transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </span>
        </Link>
      </section>

      {/* How I can help */}
      <section className="border-t-2 border-ink bg-cream-deep/45">
        <div className="mx-auto w-full max-w-[1180px] px-5 py-14 sm:px-8 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div data-reveal>
              <p className="kicker text-ink-mute">02 — How I can help</p>
              <h2 className="display mt-2 text-4xl sm:text-5xl">
                Focused on products users actually need.
              </h2>
            </div>
            <p className="max-w-[38ch] text-[14px] leading-relaxed text-ink-soft">
              Whether joining a product team full-time or partnering on a
              focused client project, here&apos;s where I bring the most value.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {capabilities.map((item, index) => (
              <div
                key={item.title}
                data-reveal
                style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}
                className="border-2 border-ink bg-cream p-6 shadow-[5px_5px_0_0_var(--color-ink)]"
              >
                <span className="font-mono text-[11px] text-orange-ink">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="display mt-3 text-2xl leading-tight text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About teaser */}
      <section className="border-t-2 border-ink">
        <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 gap-10 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[1fr_1.05fr]">
          <div data-reveal>
            <p className="kicker text-ink-mute">03 — About</p>
            <h2 className="display mt-2 text-4xl text-balance sm:text-5xl">
              Engineering roots, product focus, built around real users.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-ink-soft">
              I graduated cum laude in Informatics Engineering from Universitas
              Muhammadiyah Surakarta (3.59/4.00) and moved into product through
              product design, user experience, and public relations. Today I
              work across Komtim and Komlabs at Komerce, focusing on clear
              specs, practical flows, and shipping what users actually need.
            </p>
            <Link
              href="/about"
              className="tap link-underline mt-3 inline-flex px-1 font-mono text-[12px] uppercase tracking-wider text-ink-soft hover:text-ink"
            >
              Read more
            </Link>
          </div>

          <div className="border-t-2 border-ink" data-reveal style={{ "--reveal-delay": "90ms" } as CSSProperties}>
            {experience.map((item) => (
              <div
                key={item.role}
                className="grid grid-cols-1 gap-1 border-b-2 border-ink/15 py-3.5 sm:grid-cols-[1.4fr_1fr]"
              >
                <div>
                  <p className="text-[15px] font-medium text-ink">{item.role}</p>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-mute">
                    {item.org}
                  </p>
                </div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-mute sm:text-right">
                  {item.period}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-[1180px] px-5 pb-10 sm:px-8">
        <div
          data-reveal
          className="px-box relative overflow-hidden bg-lime px-6 py-12 sm:px-12"
        >
          <div className="absolute -right-10 -top-10 size-40 border-2 border-ink/10" />
          <div className="absolute -bottom-16 right-16 size-52 border-2 border-ink/10" />

          <CtaGrid />

          <div className="relative">
            <p className="kicker text-ink/70">
              Open to full-time roles &amp; client projects
            </p>
            <h2 className="display mt-3 max-w-[22ch] text-5xl leading-[1.02] sm:text-6xl">
              Looking for a PM or building a new product?
            </h2>
            <p className="mt-4 max-w-[50ch] text-[15px] leading-relaxed text-ink-soft">
              I&apos;m open to new full-time product roles and select client
              projects — whether you&apos;re scoping a new product from scratch
              or improving a workflow users struggle with. Resume available on
              request.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${site.email}`}
                className="px-box tap bg-ink px-5 font-mono text-[12px] font-bold uppercase tracking-wider text-cream transition-transform hover:-translate-y-0.5"
              >
                Email me
              </a>
              <CopyEmailButton className="bg-cream/60 hover:text-lime" />
              <a
                href={site.socials[0].href}
                className="tap border-2 border-ink px-5 font-mono text-[12px] uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-lime"
              >
                LinkedIn
              </a>
            </div>
            <p className="mt-4 break-words font-sans text-[14px] text-ink-soft">
              <a href={`mailto:${site.email}`} className="link-underline">
                {site.email}
              </a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
