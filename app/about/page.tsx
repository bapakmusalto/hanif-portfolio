import Link from "next/link";
import type { CSSProperties } from "react";
import { CopyEmailButton } from "@/components/copy-email-button";
import { getAbout } from "@/lib/about";
import { site } from "@/lib/site";

export const metadata = {
  title: "About",
  description:
    "Hanif Maulana — Associate Product Manager at Komerce. Background, experience, and how I work.",
};

export default function AboutPage() {
  const about = getAbout();

  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 pt-16 sm:px-8 sm:pt-24">
      <p className="kicker text-ink-mute">About</p>
      <h1 className="display mt-5 max-w-[20ch] text-[length:var(--text-mega)] text-balance">
        {about.headline}
      </h1>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div
          className="space-y-5 text-[16.5px] leading-relaxed text-ink-soft"
          data-reveal
        >
          {about.bio.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
          <p>
            If you&apos;d like to see how I work, start with the{" "}
            <Link href="/work" className="link-underline text-ink">
              Work page
            </Link>
            .
          </p>
        </div>

        <aside
          className="h-fit border-2 border-ink bg-cream-deep/60 p-6 shadow-[6px_6px_0_0_var(--color-ink)]"
          data-reveal
          style={{ "--reveal-delay": "90ms" } as CSSProperties}
        >
          <p className="kicker text-ink-mute">Quick facts</p>
          <dl className="mt-5 space-y-4">
            {[
              ...about.quickFacts,
              { label: "Email", value: site.email },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="border-b-2 border-ink/10 pb-4 last:border-0 last:pb-0"
              >
                <dt className="font-mono text-[11px] uppercase tracking-widest text-ink-mute">
                  {label}
                </dt>
                <dd className="mt-1 break-words text-[14.5px] text-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      <section className="mt-24">
        <p className="kicker text-ink-mute">How I work</p>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {about.principles.map((item, index) => (
            <div
              key={`${item.title}-${index}`}
              data-reveal
              style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}
              className="border-2 border-ink bg-cream p-6 shadow-[5px_5px_0_0_var(--color-ink)]"
            >
              <span className="font-mono text-[11px] text-orange-ink">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="display mt-4 text-2xl">{item.title}</h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-24">
        <p className="kicker text-ink-mute">Experience</p>
        <div className="mt-6 border-t-2 border-ink">
          {about.experience.map((item, index) => (
            <div
              key={`${item.role}-${item.org}-${index}`}
              data-reveal
              className="grid grid-cols-1 gap-2 border-b-2 border-ink/15 py-5 md:grid-cols-[1.2fr_1fr_auto] md:gap-8"
            >
              <div>
                <p className="text-[15.5px] font-medium text-ink">
                  {item.role}
                </p>
                <p className="font-mono text-[12px] uppercase tracking-wider text-ink-mute">
                  {item.org}
                </p>
              </div>
              <p className="max-w-[46ch] text-[14px] leading-relaxed text-ink-soft">
                {item.note}
              </p>
              <p className="font-mono text-[12px] text-ink-mute md:text-right">
                {item.period}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${site.email}`}
          className="tap border-2 border-ink bg-ink px-5 font-mono text-[11px] uppercase tracking-wider text-cream transition-colors hover:border-orange hover:bg-orange"
        >
          Email me
        </a>
        <CopyEmailButton className="px-4 text-[11px]" />
        <a
          href={site.socials[0].href}
          className="tap border-2 border-ink px-5 font-mono text-[11px] uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-lime"
        >
          LinkedIn
        </a>
        <a
          href={`mailto:${site.email}`}
          className="link-underline break-all font-sans text-[14px] text-ink-soft"
        >
          {site.email}
        </a>
      </section>
    </div>
  );
}
