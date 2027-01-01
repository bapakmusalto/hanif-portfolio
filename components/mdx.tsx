import Link from "next/link";
import type { ReactNode } from "react";

type CalloutTone = "lime" | "orange" | "ink";

const CALLOUT_STYLES: Record<
  CalloutTone,
  { wrapper: string; kicker: string; dot: string }
> = {
  lime: {
    wrapper: "border-l-ink bg-lime/35",
    kicker: "text-ink",
    dot: "bg-lime border border-ink",
  },
  orange: {
    wrapper: "border-l-orange bg-cream-deep/55",
    kicker: "text-orange-ink",
    dot: "bg-orange",
  },
  ink: {
    wrapper: "border-l-ink bg-cream-deep/45",
    kicker: "text-ink-mute",
    dot: "bg-ink",
  },
};

export const mdxComponents = {
  a: ({
    href = "",
    children,
  }: {
    href?: string;
    children?: ReactNode;
  }) => {
    const internal = href.startsWith("/");
    const className =
      "underline decoration-orange/40 decoration-2 underline-offset-4 hover:decoration-orange";

    return internal ? (
      <Link href={href} className={className}>
        {children}
      </Link>
    ) : (
      <a
        href={href}
        className={className}
        target="_blank"
        rel="noreferrer noopener"
      >
        {children}
      </a>
    );
  },

  Callout: ({
    title,
    tone = "lime",
    children,
  }: {
    title: string;
    tone?: CalloutTone;
    children?: ReactNode;
  }) => {
    const style = CALLOUT_STYLES[tone] ?? CALLOUT_STYLES.lime;

    return (
      <aside
        className={`not-prose my-7 border-2 border-l-[6px] border-ink px-5 py-4 shadow-[4px_4px_0_0_var(--color-ink)] ${style.wrapper}`}
      >
        <p
          className={`flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider ${style.kicker}`}
        >
          <span aria-hidden="true" className={`size-2 ${style.dot}`} />
          <span>{title}</span>
        </p>
        <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-ink-soft [&_strong]:font-semibold [&_strong]:text-ink">
          {children}
        </div>
      </aside>
    );
  },

  FlowSteps: ({
    title,
    children,
  }: {
    title?: string;
    children?: ReactNode;
  }) => (
    <section className="not-prose my-8 border-2 border-ink bg-cream-deep/35 p-4 shadow-[4px_4px_0_0_var(--color-ink)] sm:p-5">
      {title ? (
        <p className="mb-4 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-mute">
          {title}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{children}</div>
    </section>
  ),

  Step: ({
    num,
    label,
    detail,
  }: {
    num: string;
    label: string;
    detail: string;
  }) => (
    <div className="flex flex-col border-2 border-ink bg-cream p-4">
      <div className="flex items-center gap-2.5">
        <span className="border-2 border-ink bg-lime px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none text-ink">
          {num}
        </span>
        <h4 className="display text-[22px] leading-none text-ink">{label}</h4>
      </div>
      <p className="mt-2.5 text-[14px] leading-relaxed text-ink-soft">
        {detail}
      </p>
    </div>
  ),

  BeforeAfter: ({
    title,
    children,
  }: {
    title?: string;
    children?: ReactNode;
  }) => (
    <section className="not-prose my-8 border-2 border-ink shadow-[4px_4px_0_0_var(--color-ink)]">
      <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2.5 text-cream">
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-lime">
          {title ?? "Before vs. After"}
        </p>
        <span className="hidden font-mono text-[10px] uppercase tracking-wider text-cream/70 sm:inline">
          Workflow shift
        </span>
      </div>
      <div className="hidden grid-cols-[0.85fr_1fr_1fr] border-b-2 border-ink/20 bg-cream-deep/60 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-mute sm:grid">
        <span className="px-4 py-2">Area</span>
        <span className="border-l-2 border-ink/15 px-4 py-2">Before</span>
        <span className="border-l-2 border-ink/15 bg-lime/25 px-4 py-2 text-ink">
          After
        </span>
      </div>
      <div className="divide-y-2 divide-ink/15 bg-cream">{children}</div>
    </section>
  ),

  CompareRow: ({
    label,
    before,
    after,
  }: {
    label: string;
    before: string;
    after: string;
  }) => (
    <div className="grid grid-cols-1 sm:grid-cols-[0.85fr_1fr_1fr]">
      <div className="px-4 py-3 font-medium text-[14px] text-ink">
        {label}
      </div>
      <div className="border-t border-ink/10 bg-cream-deep/55 px-4 py-3 text-[13.5px] leading-relaxed text-ink-mute sm:border-l-2 sm:border-t-0 sm:border-ink/15">
        <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-mute sm:hidden">
          Before
        </span>
        <span className="line-through decoration-ink/25">{before}</span>
      </div>
      <div className="border-t border-ink/10 bg-cream px-4 py-3 text-[13.5px] leading-relaxed text-ink sm:border-l-2 sm:border-t-0 sm:border-ink/15">
        <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-ink sm:hidden">
          After
        </span>
        <span className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-1.5 inline-block size-2 shrink-0 border border-ink bg-lime"
          />
          <span>{after}</span>
        </span>
      </div>
    </div>
  ),

  RuleGrid: ({
    title,
    children,
  }: {
    title?: string;
    children?: ReactNode;
  }) => (
    <section className="not-prose my-8">
      {title ? (
        <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-mute">
          {title}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">{children}</div>
    </section>
  ),

  Rule: ({ title, detail }: { title: string; detail: string }) => (
    <div className="border-2 border-ink bg-cream p-4 shadow-[3px_3px_0_0_var(--color-ink)]">
      <p className="flex items-start gap-2 text-[14.5px] font-semibold leading-snug text-ink">
        <span
          aria-hidden="true"
          className="mt-1.5 inline-block size-2 shrink-0 bg-orange"
        />
        <span>{title}</span>
      </p>
      <p className="mt-1.5 pl-4 text-[13.5px] leading-relaxed text-ink-soft">
        {detail}
      </p>
    </div>
  ),

  Artifact: ({
    src,
    label,
    note,
  }: {
    src?: string;
    label: string;
    note?: string;
  }) => (
    <figure className="not-prose my-8 overflow-hidden border-2 border-ink shadow-[5px_5px_0_0_var(--color-ink)]">
      {src ? (
        <img src={src} alt={label} className="block w-full bg-cream-deep/40" />
      ) : (
        <div className="flex aspect-16/9 items-center justify-center bg-[repeating-linear-gradient(135deg,#14141408_0px,#14141408_1px,transparent_1px,transparent_12px)]">
          <span className="kicker text-ink-mute">{label}</span>
        </div>
      )}
      {note ? (
        <figcaption className="border-t-2 border-ink bg-cream px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-ink-mute">
          {note}
        </figcaption>
      ) : null}
    </figure>
  ),
};
