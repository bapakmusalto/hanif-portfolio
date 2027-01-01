"use client";

import type { ReactNode } from "react";
import { CaseSnapshot, MetricDelta } from "@/components/case-study/blocks";
import type { CaseStudyMeta } from "@/lib/content";

type Props = {
  item: CaseStudyMeta;
  saving: boolean;
  onBack: () => void;
  onConfirmSave: () => void;
};

/** Render inline markdown: links, bold, italic, inline code */
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let last = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }
    if (match[2] && match[3]) {
      nodes.push(
        <a
          key={key++}
          href={match[3]}
          target="_blank"
          rel="noreferrer noopener"
          className="link-underline"
        >
          {match[2]}
        </a>,
      );
    } else if (match[4]) {
      nodes.push(<code key={key++}>{match[4]}</code>);
    } else if (match[5]) {
      nodes.push(<strong key={key++}>{match[5]}</strong>);
    } else if (match[6]) {
      nodes.push(<em key={key++}>{match[6]}</em>);
    }
    last = match.index + match[0].length;
  }

  if (last < text.length) {
    nodes.push(text.slice(last));
  }
  return nodes;
}

/** Lightweight GFM Markdown preview matching app/work/[slug] prose-case styling */
function renderMarkdown(source: string): ReactNode[] {
  const cleaned = source.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\r\n/g, "\n");
  const lines = cleaned.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i].trimEnd();

    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      blocks.push(<h3 key={key++}>{renderInline(line.slice(4))}</h3>);
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(<h2 key={key++}>{renderInline(line.slice(3))}</h2>);
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push(<h2 key={key++}>{renderInline(line.slice(2))}</h2>);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      blocks.push(
        <blockquote key={key++}>
          <p>{renderInline(quoteLines.join(" "))}</p>
        </blockquote>,
      );
      continue;
    }

    // GFM Table
    if (
      line.startsWith("|") &&
      i + 1 < lines.length &&
      lines[i + 1].trim().startsWith("|") &&
      lines[i + 1].includes("---")
    ) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push(
        <table key={key++}>
          <thead>
            <tr>
              {headers.map((h, idx) => (
                <th key={idx}>{renderInline(h)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, rIdx) => (
              <tr key={rIdx}>
                {r.map((cell, cIdx) => (
                  <td key={cIdx}>{renderInline(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={key++}>
          {items.map((it, idx) => (
            <li key={idx}>{renderInline(it)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={key++}>
          {items.map((it, idx) => (
            <li key={idx}>{renderInline(it)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={key++} />);
      i++;
      continue;
    }

    // Custom MDX visual blocks preview stub
    const mdxMatch = /^<(Callout|FlowSteps|BeforeAfter|RuleGrid|Artifact)\b([^>]*)/.exec(
      line.trim(),
    );
    if (mdxMatch) {
      const tagName = mdxMatch[1];
      const selfClosing = line.trim().endsWith("/>");
      let attrChunk = mdxMatch[2];
      while (!selfClosing && i + 1 < lines.length && !lines[i].includes(`</${tagName}>`)) {
        i++;
        attrChunk += ` ${lines[i]}`;
      }
      const titleMatch = /(?:title|label)="([^"]+)"/.exec(attrChunk);
      blocks.push(
        <div
          key={key++}
          className="not-prose my-5 border-2 border-dashed border-ink/40 bg-cream-deep/45 px-4 py-3 font-mono text-[12px] text-ink-soft"
        >
          <span className="font-bold uppercase tracking-wider text-ink">
            [{tagName}]
          </span>
          {titleMatch ? ` — ${titleMatch[1]}` : ""}
        </div>,
      );
      i++;
      continue;
    }

    // Paragraph (collect consecutive text lines)
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("> ") &&
      !lines[i].startsWith("|") &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !/^<(Callout|FlowSteps|BeforeAfter|RuleGrid|Artifact)\b/.test(
        lines[i].trim(),
      )
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push(<p key={key++}>{renderInline(para.join(" "))}</p>);
  }

  return blocks;
}

export function WorkPreview({ item, saving, onBack, onConfirmSave }: Props) {
  return (
    <div className="mt-6">
      {/* Sticky preview action bar */}
      <div className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-lime px-4 py-3 shadow-[4px_4px_0_0_var(--color-ink)]">
        <div className="flex items-center gap-3">
          <span className="border-2 border-ink bg-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-lime">
            Preview
          </span>
          <p className="font-mono text-[12px] uppercase tracking-wider text-ink">
            /work/{item.slug || "untitled"} —{" "}
            {item.published ? "published" : "draft (hidden from public)"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onBack}
            className="tap cursor-pointer border-2 border-ink bg-cream px-4 font-mono text-[12px] uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-cream disabled:opacity-50"
          >
            ← Back to editor
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onConfirmSave}
            className="tap cursor-pointer border-2 border-ink bg-ink px-5 font-mono text-[12px] font-bold uppercase tracking-wider text-lime shadow-[3px_3px_0_0_var(--color-ink)] transition-colors hover:bg-cream hover:text-ink disabled:opacity-50"
          >
            {saving ? "Saving..." : "Confirm & Save →"}
          </button>
        </div>
      </div>

      {/* Exact /work/[slug] layout */}
      <div className="mt-6 border-2 border-ink bg-cream px-5 py-10 shadow-[6px_6px_0_0_var(--color-ink)] sm:px-10 sm:py-14">
        <article className="mx-auto w-full max-w-[1040px]">
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-mute">
            ← All work
          </span>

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
              {item.title || "Untitled project"}
            </h1>

            <p className="mt-5 text-[17.5px] leading-relaxed text-ink-soft">
              {item.summary}
            </p>
          </header>

          <div className="mt-10">
            <CaseSnapshot item={item} />
          </div>

          <MetricDelta item={item} />

          <div className="prose prose-case mt-14">
            {renderMarkdown(item.content)}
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
        </article>
      </div>
    </div>
  );
}
