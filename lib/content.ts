import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const metricSchema = z.object({
  label: z.string(),
  before: z.string().default(""),
  after: z.string(),
  note: z.string().optional(),
});

const frontmatterSchema = z.object({
  title: z.string(),
  summary: z.string(),
  type: z.enum(["case-study"]).default("case-study"),
  role: z.string().default("—"),
  timeline: z.string().default("—"),
  team: z.string().default("—"),
  surface: z.string().default("—"),
  status: z.string().default("Shipped"),
  tags: z.array(z.string()).default([]),
  stack: z.array(z.string()).default([]),
  metrics: z.array(metricSchema).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().default(99),
  cover: z.string().optional(),
  coverLabel: z.string().optional(),
  icon: z.string().optional(),
  product: z.string().optional(),
  tier: z.enum(["flagship", "supporting", "concept"]).optional(),
  headlineMetric: z.string().optional(),
  accent: z.string().optional(),
  draftNote: z.string().optional(),
  externalUrl: z.string().optional(),
});

export type CaseStudyMeta = z.infer<typeof frontmatterSchema> & {
  slug: string;
  content: string;
};

export function resolveProduct(item: {
  slug: string;
  status: string;
  product?: string;
}): string {
  if (item.product?.trim()) return item.product.trim();
  if (item.slug.startsWith("komtim")) return "Komtim";
  if (item.slug.startsWith("komlabs")) return "Komlabs";
  if (item.status.toLowerCase() === "concept") return "Concept";
  return "Komerce";
}

export function resolveTier(item: {
  featured: boolean;
  status: string;
  tier?: "flagship" | "supporting" | "concept";
}): "flagship" | "supporting" | "concept" {
  if (item.tier) return item.tier;
  if (item.status.toLowerCase() === "concept") return "concept";
  if (
    item.featured ||
    ["shipped", "ongoing"].includes(item.status.toLowerCase())
  ) {
    return "flagship";
  }
  return "supporting";
}

export function estimateReadingTime(markdown: string): number {
  const cleaned = markdown
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`|-]/g, " ");
  const words = cleaned.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 220));
}

export function extractHeadings(
  markdown: string,
): Array<{ id: string; text: string }> {
  const headings: Array<{ id: string; text: string }> = [];
  const counts = new Map<string, number>();
  let inCodeFence = false;

  for (const rawLine of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    if (!trimmed.startsWith("## ")) continue;

    const text = trimmed.slice(3).trim();
    if (!text) continue;

    const base = text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s/g, "-");
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;

    headings.push({ id, text });
  }

  return headings;
}

const WORK_DIR = path.join(process.cwd(), "content", "work");

export function parseWorkMdx(slug: string, raw: string): CaseStudyMeta {
  const { data, content } = matter(raw);
  const parsed = frontmatterSchema.safeParse(data);

  if (!parsed.success) {
    throw new Error(
      `Invalid frontmatter in ${slug}.mdx: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`,
    );
  }

  return {
    ...parsed.data,
    slug,
    content,
  };
}

function readCollection(dir: string): CaseStudyMeta[] {
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      return parseWorkMdx(file.replace(/\.mdx$/, ""), raw);
    })
    .sort((a, b) => a.order - b.order);
}

export function getAllWork(): CaseStudyMeta[] {
  return readCollection(WORK_DIR);
}

export function getWork(): CaseStudyMeta[] {
  return getAllWork().filter((item) => item.published !== false);
}

export function getCaseStudies() {
  return getWork().filter((item) => item.type === "case-study");
}

export function getFeatured() {
  return getWork().filter((item) => item.featured);
}

export function getWorkBySlug(slug: string) {
  return getWork().find((item) => item.slug === slug) ?? null;
}

export function getNeighbours(slug: string) {
  const all = getWork().filter((item) => item.type === "case-study");
  const index = all.findIndex((item) => item.slug === slug);

  if (index === -1) return { prev: null, next: null };

  return {
    prev: all[index - 1] ?? null,
    next: all[index + 1] ?? all[0] ?? null,
  };
}
