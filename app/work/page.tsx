import {
  estimateReadingTime,
  getWork,
  resolveProduct,
  resolveTier,
} from "@/lib/content";
import { getShippedLog } from "@/lib/shipped";
import { AstroCatScene } from "@/components/pixel/astro-cat-scene";
import { PixelStarfield } from "@/components/pixel/starfield";
import { WorkCatalog } from "@/components/work-catalog";

export const metadata = {
  title: "Work",
  description:
    "Product case studies, shipped releases, and workflow explorations across Komtim and Komlabs at Komerce — plus early 0→1 concepts.",
};

export default function WorkIndexPage() {
  const work = getWork()
    .filter((item) => item.type === "case-study")
    .map(({ content, ...meta }) => ({
      ...meta,
      product: resolveProduct(meta),
      tier: resolveTier(meta),
      readingTime: estimateReadingTime(content),
    }));

  const shippedLog = getShippedLog();

  return (
    <div className="bg-space text-cream">
      <div className="relative overflow-hidden">
        <PixelStarfield />

        <section className="relative mx-auto w-full max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="kicker text-lime">
                Work archive — {work.length} case studies · {shippedLog.length}{" "}
                releases
              </p>
              <h1 className="display mt-3 max-w-[19ch] text-[length:var(--text-mega)] leading-[0.88] text-balance">
                Products shipped, workflows untangled.
              </h1>
              <p className="mt-4 max-w-[54ch] text-[16px] leading-relaxed text-cream/70">
                Shipped product work across Komtim and Komlabs at Komerce — from
                event-driven placement workflows and conflict-safe data tools to
                smaller releases and early 0→1 concepts.
              </p>
            </div>

            <AstroCatScene className="hidden w-[340px] shrink-0 lg:block xl:w-[440px]" />
          </div>

          <div className="rule-steps-light mt-8" aria-hidden="true" />

          <WorkCatalog items={work} shippedLog={shippedLog} />
        </section>
      </div>
    </div>
  );
}
