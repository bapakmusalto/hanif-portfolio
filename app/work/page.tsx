import { getWork } from "@/lib/content";
import { AstroCatScene } from "@/components/pixel/astro-cat-scene";
import { PixelStarfield } from "@/components/pixel/starfield";
import { WorkTerminal } from "@/components/work-terminal";

export const metadata = {
  title: "Work",
  description:
    "Product case studies and concept explorations — Kelola Partner Revamp, Kelola Creator Merge, Nescafé Outlet Franchise, and TenderAI CRM.",
};

export default function WorkIndexPage() {
  const work = getWork()
    .filter((item) => item.type === "case-study")
    .map(({ content: _content, ...meta }) => meta);

  return (
    <div className="bg-space text-cream">
      <div className="relative overflow-hidden">
        <PixelStarfield />

        <section className="relative mx-auto w-full max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="kicker text-lime">Index — {work.length} projects</p>
              <h1 className="display mt-3 max-w-[20ch] text-[length:var(--text-mega)] leading-[0.88] text-balance">
                Selected work &amp; product notes.
              </h1>
              <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-cream/65">
                A mix of shipped product work from Komerce and a couple of
                concept explorations. Pick a project on the left to inspect its
                scope, constraints, and outcomes.
              </p>
            </div>

            <AstroCatScene className="hidden w-[340px] shrink-0 lg:block xl:w-[440px]" />
          </div>

          <WorkTerminal items={work} />
        </section>
      </div>
    </div>
  );
}
