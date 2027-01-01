import type { CaseStudyMeta } from "@/lib/content";

function isBlank(value: string) {
  return value.trim() === "—" || value.trim() === "";
}

export function CaseSnapshot({ item }: { item: CaseStudyMeta }) {
  const rows = [
    { label: "Role", value: item.role },
    { label: "Timeline", value: item.timeline },
    { label: "Team", value: item.team },
    { label: "Surface", value: item.surface },
    { label: "Status", value: item.status },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y-2 border-ink py-6 sm:grid-cols-3 lg:grid-cols-5">
      {rows.map((row) => (
        <div key={row.label}>
          <dt className="kicker text-ink-mute">{row.label}</dt>
          <dd className="mt-1.5 text-[14px] leading-snug text-ink">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function MetricDelta({ item }: { item: CaseStudyMeta }) {
  const isDev = process.env.NODE_ENV !== "production";
  const rows = item.metrics.filter(
    (m) => isDev || !(isBlank(m.before) && isBlank(m.after)),
  );
  if (!rows.length) return null;

  return (
    <section aria-labelledby="metrics-title" className="mt-12">
      <h2 id="metrics-title" className="kicker text-ink-mute">
        What changed
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {rows.map((metric) => {
          const pending = isBlank(metric.before) && isBlank(metric.after);
          const hasBefore = !isBlank(metric.before);
          const hasAfter = !isBlank(metric.after);

          return (
            <div
              key={metric.label}
              className="flex flex-col justify-between gap-3 border-2 border-ink bg-cream-deep/35 p-4 shadow-[3px_3px_0_0_var(--color-ink)]"
            >
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-mute">
                {metric.label}
              </p>

              {pending ? (
                <span className="inline-flex w-fit items-center gap-2 border-2 border-dashed border-ink/30 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-mute">
                  <span className="size-1.5 bg-orange" />
                  pending measurement
                </span>
              ) : hasBefore && hasAfter ? (
                <div className="flex flex-wrap items-baseline gap-2 text-[14px] leading-snug">
                  <span className="font-mono text-[13px] text-ink-mute line-through decoration-ink/30">
                    {metric.before}
                  </span>
                  <span aria-hidden="true" className="font-mono text-ink-mute">
                    →
                  </span>
                  <span className="inline-block border border-ink/20 bg-lime/80 px-1.5 py-0.5 font-mono text-[13.5px] font-bold text-ink">
                    {metric.after}
                  </span>
                </div>
              ) : (
                <p className="font-mono text-[14px] font-bold leading-snug text-ink">
                  {hasAfter ? metric.after : metric.before}
                </p>
              )}

              {metric.note ? (
                <p className="text-[12.5px] leading-relaxed text-ink-mute">
                  {metric.note}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
