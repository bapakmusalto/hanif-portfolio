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
          <dd className="mt-1.5 text-[14px] leading-snug text-ink">{row.value}</dd>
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
    <section aria-labelledby="metrics-title" className="mt-14">
      <h2 id="metrics-title" className="kicker text-ink-mute">
        What changed
      </h2>

      <div className="mt-4 divide-y-2 divide-ink/15 border-y-2 border-ink">
        {rows.map((metric) => {
          const pending = isBlank(metric.before) && isBlank(metric.after);
          const single = isBlank(metric.before) !== isBlank(metric.after);

          return (
            <div
              key={metric.label}
              className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-10"
            >
              <div className="max-w-[34ch]">
                <p className="text-[15.5px] font-medium leading-snug text-ink">
                  {metric.label}
                </p>
                {metric.note ? (
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-mute">
                    {metric.note}
                  </p>
                ) : null}
              </div>

              {pending ? (
                <span className="inline-flex w-fit items-center gap-2 border-2 border-dashed border-ink/30 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-mute">
                  <span className="size-1.5 bg-orange" />
                  still measuring
                </span>
              ) : (
                <div className="flex items-baseline gap-3 font-mono text-[14px]">
                  {!isBlank(metric.before) && !single ? (
                    <>
                      <span className="text-ink-mute line-through decoration-ink/25">
                        {metric.before}
                      </span>
                      <span className="text-ink-mute">→</span>
                    </>
                  ) : null}
                  <span className="text-ink">{metric.after}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
