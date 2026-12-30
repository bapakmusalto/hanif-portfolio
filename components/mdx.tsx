import Link from "next/link";

export const mdxComponents = {
  a: ({ href = "", children }: { href?: string; children?: React.ReactNode }) => {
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
  Artifact: ({
    label,
    note,
  }: {
    label: string;
    note?: string;
  }) => (
    <figure className="my-8 overflow-hidden border-2 border-ink">
      <div className="flex aspect-16/9 items-center justify-center bg-[repeating-linear-gradient(135deg,#14141408_0px,#14141408_1px,transparent_1px,transparent_12px)]">
        <span className="kicker text-ink-mute">{label}</span>
      </div>
      {note ? (
        <figcaption className="border-t-2 border-ink px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-ink-mute">
          {note}
        </figcaption>
      ) : null}
    </figure>
  ),
};
