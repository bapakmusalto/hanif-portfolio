import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { mdxComponents } from "@/components/mdx";
import { CaseSnapshot, MetricDelta } from "@/components/case-study/blocks";
import { ProjectIcon } from "@/components/pixel/project-icon";
import {
  estimateReadingTime,
  extractHeadings,
  getCaseStudies,
  getNeighbours,
  getWorkBySlug,
  resolveProduct,
} from "@/lib/content";

type Params = { slug: string };

function statusBadgeClasses(status: string) {
  const s = status.toLowerCase();
  if (s === "shipped") return "border-ink bg-lime text-ink";
  if (s === "ongoing") return "border-ink bg-[#8ed1f5] text-ink";
  return "border-ink bg-cream-deep text-ink";
}

export function generateStaticParams(): Params[] {
  return getCaseStudies().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getWorkBySlug(slug);

  if (!item) return {};

  return {
    title: item.title,
    description: item.summary,
    openGraph: {
      title: item.title,
      description: item.summary,
      type: "article",
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const item = getWorkBySlug(slug);

  if (!item || item.type !== "case-study") notFound();

  const { prev, next } = getNeighbours(slug);
  const product = resolveProduct(item);
  const readingTime = estimateReadingTime(item.content);
  const headings = extractHeadings(item.content);
  const accent = item.accent ?? "#d7ff69";

  return (
    <article className="mx-auto w-full max-w-[1180px] px-5 pt-10 sm:px-8 sm:pt-14">
      <Link
        href="/work"
        className="tap link-underline px-1 font-mono text-[11px] uppercase tracking-widest text-ink-mute hover:text-ink"
      >
        ← All work
      </Link>

      <header className="mt-8 max-w-[48rem]">
        {/* Pixel identity strip */}
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="grid size-12 shrink-0 place-items-center border-2 border-ink p-2 text-ink shadow-[3px_3px_0_0_var(--color-ink)]"
            style={{ backgroundColor: accent }}
          >
            <ProjectIcon
              slug={item.slug}
              icon={item.icon}
              className="size-full"
            />
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <span className="border-2 border-ink bg-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-lime">
              {product}
            </span>
            <span
              className={`border-2 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${statusBadgeClasses(
                item.status,
              )}`}
            >
              {item.status}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-mute">
              {readingTime} min read
            </span>
          </div>
        </div>

        <h1 className="display mt-6 text-5xl leading-[0.95] text-balance sm:text-6xl">
          {item.title}
        </h1>

        <p className="mt-5 text-[17.5px] leading-relaxed text-ink-soft">
          {item.summary}
        </p>

        {item.tags.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="border-2 border-ink/25 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-mute"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      <div className="mt-10" data-reveal>
        <CaseSnapshot item={item} />
      </div>

      {/* Mobile tools strip */}
      {item.stack.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-2 lg:hidden">
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink-mute">
            Tools:
          </span>
          {item.stack.map((tool) => (
            <span
              key={tool}
              className="border-2 border-ink/25 bg-cream-deep/50 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-soft"
            >
              {tool}
            </span>
          ))}
        </div>
      ) : null}

      {process.env.NODE_ENV !== "production" && item.draftNote ? (
        <aside className="mt-6 border-2 border-dashed border-orange px-4 py-3">
          <p className="kicker text-orange">Draft note (dev only)</p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
            {item.draftNote}
          </p>
        </aside>
      ) : null}

      <MetricDelta item={item} />

      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,68ch)_220px] lg:items-start lg:justify-between">
        <div className="prose prose-case" data-reveal>
          <MDXRemote
            source={item.content}
            components={mdxComponents}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm],
                rehypePlugins: [rehypeSlug],
              },
            }}
          />
        </div>

        {/* Sticky desktop reading rail */}
        <aside className="hidden space-y-8 lg:sticky lg:top-24 lg:block">
          {headings.length >= 2 ? (
            <nav
              aria-label="On this page"
              className="border-t-2 border-ink pt-4"
            >
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-ink-mute">
                On this page
              </p>
              <ul className="mt-3 space-y-2">
                {headings.map((heading) => (
                  <li key={heading.id}>
                    <a
                      href={`#${heading.id}`}
                      className="block border-l-2 border-ink/15 pl-3 text-[13px] leading-snug text-ink-soft transition-colors hover:border-orange hover:text-ink"
                    >
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          {item.stack.length > 0 ? (
            <div className="border-t-2 border-ink pt-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-ink-mute">
                Tools &amp; workflow
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {item.stack.map((tool) => (
                  <span
                    key={tool}
                    className="border-2 border-ink/25 bg-cream-deep/50 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-soft"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {item.externalUrl ? (
        <a
          href={item.externalUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="link-underline mt-10 inline-block font-mono text-[12px] uppercase tracking-wider text-ink-soft"
        >
          See the original ↗
        </a>
      ) : null}

      <nav
        aria-label="More projects"
        data-reveal
        className="mt-20 grid grid-cols-1 gap-6 border-t-2 border-ink pt-8 sm:grid-cols-2"
      >
        {[
          { item: prev, label: "Previous" },
          { item: next, label: "Next" },
        ].map(({ item: neighbour, label }) =>
          neighbour ? (
            <Link
              key={label}
              href={`/work/${neighbour.slug}`}
              className="group border-2 border-ink p-5 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--color-ink)]"
            >
              <p className="kicker text-ink-mute">
                {label} · {resolveProduct(neighbour)} · {neighbour.status}
              </p>
              <p className="display mt-2 text-2xl leading-tight">
                {neighbour.title}
              </p>
              <p className="mt-1 line-clamp-2 text-[13.5px] text-ink-soft">
                {neighbour.summary}
              </p>
            </Link>
          ) : (
            <div key={label} />
          ),
        )}
      </nav>
    </article>
  );
}
