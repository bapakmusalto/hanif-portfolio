import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { mdxComponents } from "@/components/mdx";
import { CaseSnapshot, MetricDelta } from "@/components/case-study/blocks";
import { getCaseStudies, getNeighbours, getWorkBySlug } from "@/lib/content";

type Params = { slug: string };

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

  return (
    <article className="mx-auto w-full max-w-[1180px] px-5 pt-10 sm:px-8 sm:pt-14">
      <Link
        href="/work"
        className="tap link-underline px-1 font-mono text-[11px] uppercase tracking-widest text-ink-mute hover:text-ink"
      >
        ← All work
      </Link>

      <header className="mt-8 max-w-[46rem]">
        <div className="flex flex-wrap items-center gap-2">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="border-2 border-ink/25 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-mute"
            >
              {tag}
            </span>
          ))}
        </div>

        <h1 className="display mt-5 text-5xl leading-[0.95] text-balance sm:text-6xl">
          {item.title}
        </h1>

        <p className="mt-5 text-[17.5px] leading-relaxed text-ink-soft">
          {item.summary}
        </p>
      </header>

      <div className="mt-10" data-reveal>
        <CaseSnapshot item={item} />
      </div>

      {process.env.NODE_ENV !== "production" && item.draftNote ? (
        <aside className="mt-6 border-2 border-dashed border-orange px-4 py-3">
          <p className="kicker text-orange">Draft note (dev only)</p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
            {item.draftNote}
          </p>
        </aside>
      ) : null}

      <MetricDelta item={item} />

      <div className="prose prose-case mt-14" data-reveal>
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
              <p className="kicker text-ink-mute">{label}</p>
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
