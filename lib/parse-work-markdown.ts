import { resolveIconKey } from "@/components/pixel/project-icon";

export type ParsedMetric = {
  label: string;
  before: string;
  after: string;
  note: string;
};

export type ParsedWorkFields = {
  slug?: string;
  title?: string;
  summary?: string;
  role?: string;
  timeline?: string;
  team?: string;
  surface?: string;
  status?: string;
  product?: string;
  tier?: "" | "flagship" | "supporting" | "concept";
  tagsText?: string;
  stackText?: string;
  featured?: boolean;
  published?: boolean;
  order?: number;
  coverLabel?: string;
  icon?: string;
  accent?: string;
  headlineMetric?: string;
  externalUrl?: string;
  metrics?: ParsedMetric[];
  content: string;
};

function stripQuotes(raw: string): string {
  const s = raw.trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  return s;
}

function parseScalar(raw: string): string | boolean | number {
  const s = raw.trim();
  if (s === "true") return true;
  if (s === "false") return false;
  if (/^-?\d+$/.test(s)) return Number(s);
  return stripQuotes(s);
}

function parseInlineArray(raw: string): string[] {
  const inner = raw.trim().slice(1, -1).trim();
  if (!inner) return [];
  const items: string[] = [];
  let cur = "";
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      if (ch === quote && inner[i - 1] !== "\\") {
        quote = null;
      } else {
        cur += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ",") {
      if (cur.trim()) items.push(stripQuotes(cur));
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) items.push(stripQuotes(cur));
  return items;
}

function parseYamlBlock(yaml: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = yaml.replace(/\r\n/g, "\n").split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      i++;
      continue;
    }

    const kv = /^([A-Za-z0-9_]+)\s*:\s*(.*)$/.exec(line);
    if (!kv) {
      i++;
      continue;
    }

    const key = kv[1];
    const rest = kv[2].trim();

    if (rest.startsWith("[") && rest.endsWith("]")) {
      result[key] = parseInlineArray(rest);
      i++;
      continue;
    }

    if (rest === "" || rest === "|" || rest === ">") {
      // Check for indented list items or object items
      const listItems: unknown[] = [];
      i++;
      while (i < lines.length) {
        const sub = lines[i];
        if (!sub.trim()) {
          i++;
          continue;
        }
        // Stop when back at top-level key
        if (!/^\s+/.test(sub) && !sub.trim().startsWith("-")) break;

        const subTrim = sub.trim();
        if (subTrim.startsWith("- ")) {
          const afterDash = subTrim.slice(2).trim();
          const objKv = /^([A-Za-z0-9_]+)\s*:\s*(.*)$/.exec(afterDash);
          if (objKv) {
            const obj: Record<string, unknown> = {
              [objKv[1]]: parseScalar(objKv[2]),
            };
            i++;
            while (i < lines.length) {
              const propLine = lines[i];
              if (!propLine.trim()) {
                i++;
                continue;
              }
              const propTrim = propLine.trim();
              if (propTrim.startsWith("- ") || !/^\s+/.test(propLine)) break;
              const propKv = /^([A-Za-z0-9_]+)\s*:\s*(.*)$/.exec(propTrim);
              if (propKv) {
                obj[propKv[1]] = parseScalar(propKv[2]);
              }
              i++;
            }
            listItems.push(obj);
            continue;
          } else {
            listItems.push(parseScalar(afterDash));
            i++;
            continue;
          }
        }
        i++;
      }
      if (listItems.length > 0) {
        result[key] = listItems;
      }
      continue;
    }

    result[key] = parseScalar(rest);
    i++;
  }

  return result;
}

/**
 * Parses a pasted .md / .mdx document (with or without YAML frontmatter)
 * into Admin WorkDraft fields.
 */
export function parseWorkMarkdown(
  rawInput: string,
  fileName?: string,
): ParsedWorkFields {
  const normalized = rawInput.replace(/\r\n/g, "\n").trim();
  const fmMatch = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);

  const fileSlug = fileName
    ? fileName
        .replace(/\.(mdx|md)$/i, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 72)
    : undefined;

  if (!fmMatch) {
    // Plain markdown fallback: extract first `# Heading` as title if present
    const h1 = /^#\s+(.+)$/m.exec(normalized);
    const body = h1
      ? normalized.replace(/^#\s+.+\n?/, "").trim()
      : normalized;

    return {
      slug: fileSlug,
      title: h1 ? h1[1].trim() : undefined,
      content: body,
    };
  }

  const data = parseYamlBlock(fmMatch[1]);
  const body = fmMatch[2].trim();

  const str = (key: string) =>
    typeof data[key] === "string" ? (data[key] as string) : undefined;
  const bool = (key: string) =>
    typeof data[key] === "boolean" ? (data[key] as boolean) : undefined;
  const num = (key: string) =>
    typeof data[key] === "number" ? (data[key] as number) : undefined;
  const arrStr = (key: string) =>
    Array.isArray(data[key])
      ? (data[key] as unknown[]).map((v) => String(v).trim()).filter(Boolean)
      : undefined;

  const tierRaw = str("tier");
  const tier =
    tierRaw === "flagship" || tierRaw === "supporting" || tierRaw === "concept"
      ? tierRaw
      : undefined;

  const rawMetrics = Array.isArray(data.metrics) ? data.metrics : undefined;
  const metrics: ParsedMetric[] | undefined = rawMetrics
    ? rawMetrics
        .filter((m): m is Record<string, unknown> => !!m && typeof m === "object")
        .map((m) => ({
          label: String(m.label ?? "").trim(),
          before: String(m.before ?? "").trim(),
          after: String(m.after ?? "").trim(),
          note: String(m.note ?? "").trim(),
        }))
        .filter((m) => m.label)
    : undefined;

  const tags = arrStr("tags");
  const stack = arrStr("stack");
  const iconRaw = str("icon");

  return {
    slug: str("slug") ?? fileSlug,
    title: str("title"),
    summary: str("summary"),
    role: str("role"),
    timeline: str("timeline"),
    team: str("team"),
    surface: str("surface"),
    status: str("status"),
    product: str("product"),
    tier,
    tagsText: tags ? tags.join(", ") : undefined,
    stackText: stack ? stack.join(", ") : undefined,
    featured: bool("featured"),
    published: bool("published"),
    order: num("order"),
    coverLabel: str("coverLabel"),
    icon: iconRaw ? resolveIconKey("", iconRaw) : undefined,
    accent: str("accent"),
    headlineMetric: str("headlineMetric"),
    externalUrl: str("externalUrl"),
    metrics,
    content: body,
  };
}
