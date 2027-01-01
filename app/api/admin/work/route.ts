import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import matter from "gray-matter";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteCmsFile,
  getStorageMode,
  listCmsWorkItems,
  saveCmsFile,
} from "@/lib/cms-storage";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const workPayloadSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  role: z.string().trim().default("Product Manager"),
  timeline: z.string().trim().default("—"),
  team: z.string().trim().default("—"),
  surface: z.string().trim().default("—"),
  status: z.string().trim().default("Shipped"),
  tags: z.array(z.string().trim().min(1)).default([]),
  stack: z.array(z.string().trim().min(1)).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.coerce.number().int().min(1).max(999).default(99),
  cover: z.string().trim().optional(),
  coverLabel: z.string().trim().optional(),
  icon: z.string().trim().optional(),
  product: z.string().trim().optional(),
  tier: z.enum(["flagship", "supporting", "concept"]).optional(),
  headlineMetric: z.string().trim().optional(),
  accent: z.string().trim().optional(),
  draftNote: z.string().trim().optional(),
  externalUrl: z.string().trim().optional(),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        before: z.string().trim().default(""),
        after: z.string().trim().default(""),
        note: z.string().trim().optional(),
      }),
    )
    .default([]),
  content: z.string().default(""),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    items: await listCmsWorkItems(),
    storage: getStorageMode(),
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = workPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { slug, content, ...meta } = parsed.data;

    // Strip empty optional fields so frontmatter stays tidy
    const frontmatter: Record<string, unknown> = {
      title: meta.title,
      summary: meta.summary,
      role: meta.role,
      timeline: meta.timeline,
      team: meta.team,
      surface: meta.surface,
      status: meta.status,
      tags: meta.tags,
      stack: meta.stack,
      featured: meta.featured,
      published: meta.published,
      order: meta.order,
    };
    if (meta.cover) frontmatter.cover = meta.cover;
    if (meta.coverLabel) frontmatter.coverLabel = meta.coverLabel;
    if (meta.icon) frontmatter.icon = meta.icon;
    if (meta.product) frontmatter.product = meta.product;
    if (meta.tier) frontmatter.tier = meta.tier;
    if (meta.headlineMetric) frontmatter.headlineMetric = meta.headlineMetric;
    if (meta.accent) frontmatter.accent = meta.accent;
    if (meta.draftNote) frontmatter.draftNote = meta.draftNote;
    if (meta.externalUrl) frontmatter.externalUrl = meta.externalUrl;
    if (meta.metrics.length > 0) {
      frontmatter.metrics = meta.metrics.map((m) => {
        const row: Record<string, string> = {
          label: m.label,
          before: m.before ?? "",
          after: m.after ?? "",
        };
        if (m.note) row.note = m.note;
        return row;
      });
    }

    const mdx = matter.stringify(`${content.trim()}\n`, frontmatter);
    const result = await saveCmsFile(
      `content/work/${slug}.mdx`,
      mdx,
      `cms: update work/${slug}`,
    );

    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath(`/work/${slug}`);

    return NextResponse.json({ ok: true, slug, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save project";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug")?.trim() ?? "";
    if (!slugRegex.test(slug)) {
      return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    }

    const result = await deleteCmsFile(
      `content/work/${slug}.mdx`,
      `cms: delete work/${slug}`,
    );

    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath(`/work/${slug}`);

    return NextResponse.json({ ok: true, slug, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete project";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
