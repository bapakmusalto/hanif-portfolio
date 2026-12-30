import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { ProjectIcon } from "@/components/pixel/project-icon";
import type { CaseStudyMeta } from "@/lib/content";

const accents = ["#ffb37a", "#a8a6f5", "#d7ff69", "#8ed1f5"] as const;

type Props = {
  item: CaseStudyMeta;
  index: number;
};

export function ProjectCard({ item, index }: Props) {
  const accent = accents[index % accents.length];

  return (
    <Link
      href={`/work/${item.slug}`}
      data-reveal
      style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}
      className="group relative flex w-[82%] shrink-0 snap-start flex-col border-2 border-ink bg-cream transition-colors duration-200 hover:border-orange-deep focus-visible:border-orange-deep sm:w-auto sm:shrink"
    >
      <div
        className="relative flex h-32 items-end overflow-hidden border-b-2 border-ink sm:h-36"
        style={{ backgroundColor: accent }}
      >
        {item.cover ? (
          <Image
            src={item.cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <>
            <div className="absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(45deg,#141414_0_1px,transparent_1px_10px)]" />
            <span className="absolute left-3 top-3 block size-10 border-2 border-ink bg-cream p-1.5 text-ink transition-transform duration-200 group-hover:-translate-y-0.5">
              <ProjectIcon
                slug={item.slug}
                icon={item.icon}
                className="size-full"
              />
            </span>
            <span className="absolute right-3 top-2 font-mono text-[12px] text-ink/70">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="display px-3 pb-2 leading-none text-ink text-4xl">
              {item.coverLabel ?? item.title.split(" ")[0]}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-mute">
          {item.status} · {item.surface}
        </p>
        <h3 className="display text-[26px] leading-[1.05] text-ink transition-colors group-hover:text-orange-deep">
          {item.title}
        </h3>
        <p className="line-clamp-2 text-[14px] leading-relaxed text-ink-soft">
          {item.summary}
        </p>
        <span className="mt-auto flex items-center justify-between pt-2 font-mono text-[11px] uppercase tracking-wider text-ink">
          <span className="link-underline">Read case study</span>
          <span className="transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
