import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const metricSchema = z.object({
  label: z.string(),
  before: z.string(),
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
  order: z.number().default(99),
  cover: z.string().optional(),
  coverLabel: z.string().optional(),
  icon: z.string().optional(),
  draftNote: z.string().optional(),
  externalUrl: z.string().optional(),
});

export type CaseStudyMeta = z.infer<typeof frontmatterSchema> & {
  slug: string;
  content: string;
};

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

export function getWork(): CaseStudyMeta[] {
  return readCollection(WORK_DIR);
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
