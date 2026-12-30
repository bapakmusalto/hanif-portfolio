import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[1180px] flex-col justify-center px-5 sm:px-8">
      <p className="kicker text-orange-ink">404</p>
      <h1 className="display mt-4 max-w-[18ch] text-[length:var(--text-mega)] text-balance">
        Couldn&apos;t find this page.
      </h1>
      <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft">
        It may have been moved, renamed, or removed. You can head back home or
        browse the work index.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="tap border-2 border-ink bg-ink px-5 font-mono text-[11px] uppercase tracking-wider text-cream"
        >
          Home
        </Link>
        <Link
          href="/work"
          className="tap border-2 border-ink px-5 font-mono text-[11px] uppercase tracking-wider text-ink"
        >
          Work
        </Link>
      </div>
    </div>
  );
}
