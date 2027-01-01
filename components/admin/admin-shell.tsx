"use client";

import Link from "next/link";
import { useState } from "react";
import { WorkPreview } from "@/components/admin/work-preview";
import {
  PIXEL_ICON_KEYS,
  PIXEL_ICONS,
  ProjectIcon,
  resolveIconKey,
} from "@/components/pixel/project-icon";
import type { AboutData } from "@/lib/about";
import type { StorageMode } from "@/lib/cms-storage";
import type { CaseStudyMeta } from "@/lib/content";
import { parseWorkMarkdown } from "@/lib/parse-work-markdown";

type Props = {
  initialAuth: boolean;
  isDev: boolean;
  storage: StorageMode;
  initialWork: CaseStudyMeta[];
  initialAbout: AboutData;
};

type WorkDraft = {
  slug: string;
  isNew: boolean;
  title: string;
  summary: string;
  role: string;
  timeline: string;
  team: string;
  surface: string;
  status: string;
  tagsText: string;
  stackText: string;
  featured: boolean;
  published: boolean;
  order: number;
  coverLabel: string;
  icon: string;
  product: string;
  tier: "" | "flagship" | "supporting" | "concept";
  headlineMetric: string;
  accent: string;
  externalUrl: string;
  metrics: Array<{ label: string; before: string; after: string; note: string }>;
  content: string;
};

function toDraft(item: CaseStudyMeta): WorkDraft {
  return {
    slug: item.slug,
    isNew: false,
    title: item.title,
    summary: item.summary,
    role: item.role,
    timeline: item.timeline,
    team: item.team,
    surface: item.surface,
    status: item.status,
    tagsText: item.tags.join(", "),
    stackText: item.stack.join(", "),
    featured: item.featured,
    published: item.published,
    order: item.order,
    coverLabel: item.coverLabel ?? "",
    icon: resolveIconKey(item.slug, item.icon),
    product: item.product ?? "",
    tier: item.tier ?? "",
    headlineMetric: item.headlineMetric ?? "",
    accent: item.accent ?? "",
    externalUrl: item.externalUrl ?? "",
    metrics: item.metrics.map((m) => ({
      label: m.label,
      before: m.before,
      after: m.after,
      note: m.note ?? "",
    })),
    content: item.content.trim(),
  };
}

function emptyDraft(nextOrder: number): WorkDraft {
  return {
    slug: "",
    isNew: true,
    title: "",
    summary: "",
    role: "Associate Product Manager",
    timeline: "2026",
    team: "",
    surface: "",
    status: "Shipped",
    tagsText: "",
    stackText: "Figma, PRD & Gherkin, Notion",
    featured: false,
    published: false,
    order: nextOrder,
    coverLabel: "",
    icon: "window",
    product: "Komtim",
    tier: "flagship",
    headlineMetric: "",
    accent: "#d7ff69",
    externalUrl: "",
    metrics: [],
    content:
      "## Context\n\n## The problem\n\n## Constraints\n\n## Options & decision\n\n## How it works\n\n## Outcome\n\n## Takeaways\n",
  };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

const inputCls =
  "w-full border-2 border-ink bg-cream px-3 py-2 text-[14px] text-ink outline-none focus:border-orange-deep";
const labelCls =
  "block font-mono text-[11px] uppercase tracking-wider text-ink-mute mb-1.5";

export function AdminShell({
  initialAuth,
  isDev,
  storage,
  initialWork,
  initialAbout,
}: Props) {
  const [authed, setAuthed] = useState(initialAuth);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"work" | "about">("work");
  const [workItems, setWorkItems] = useState<CaseStudyMeta[]>(initialWork);
  const [draft, setDraft] = useState<WorkDraft>(() =>
    initialWork[0] ? toDraft(initialWork[0]) : emptyDraft(1),
  );
  const [about, setAbout] = useState<AboutData>(initialAbout);

  const [saving, setSaving] = useState(false);
  const [previewingWork, setPreviewingWork] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [rawMarkdown, setRawMarkdown] = useState("");
  const [importFileName, setImportFileName] = useState<string | undefined>(
    undefined,
  );
  const [notice, setNotice] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  const flash = (kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
  };

  const refreshAll = async () => {
    const [wRes, aRes] = await Promise.all([
      fetch("/api/admin/work", { cache: "no-store" }),
      fetch("/api/admin/about", { cache: "no-store" }),
    ]);
    if (wRes.ok) {
      const wData = (await wRes.json()) as { items: CaseStudyMeta[] };
      setWorkItems(wData.items);
      if (wData.items.length > 0) {
        setDraft((cur) => {
          const match = wData.items.find((i) => i.slug === cur.slug);
          return match ? toDraft(match) : toDraft(wData.items[0]);
        });
      }
    }
    if (aRes.ok) {
      const aData = (await aRes.json()) as { about: AboutData };
      setAbout(aData.about);
    }
  };

  const handleLogin = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setAuthError(data.error ?? "Login failed");
        return;
      }
      setAuthed(true);
      setPassword("");
      await refreshAll();
    } catch {
      setAuthError("Network error while logging in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
    setNotice(null);
  };

  const buildWorkPayload = () => {
    const finalSlug = draft.isNew
      ? slugify(draft.slug || draft.title)
      : draft.slug;

    return {
      slug: finalSlug,
      type: "case-study" as const,
      title: draft.title,
      summary: draft.summary,
      role: draft.role || "—",
      timeline: draft.timeline || "—",
      team: draft.team || "—",
      surface: draft.surface || "—",
      status: draft.status || "Shipped",
      tags: draft.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      stack: draft.stackText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      featured: draft.featured,
      published: draft.published,
      order: Number(draft.order) || 99,
      coverLabel: draft.coverLabel || undefined,
      icon: draft.icon || undefined,
      product: draft.product.trim() || undefined,
      tier: draft.tier || undefined,
      headlineMetric: draft.headlineMetric.trim() || undefined,
      accent: draft.accent.trim() || undefined,
      externalUrl: draft.externalUrl || undefined,
      metrics: draft.metrics
        .filter((m) => m.label.trim())
        .map((m) => ({
          label: m.label.trim(),
          before: m.before.trim(),
          after: m.after.trim(),
          note: m.note.trim() || undefined,
        })),
      content: draft.content,
    };
  };

  const handleOpenPreview = (ev: React.FormEvent) => {
    ev.preventDefault();
    setNotice(null);
    setPreviewingWork(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyParsedMarkdown = (andPreview: boolean) => {
    if (!rawMarkdown.trim()) {
      flash("err", "Paste markdown content or choose a .md/.mdx file first.");
      return;
    }

    const parsed = parseWorkMarkdown(rawMarkdown, importFileName);

    setDraft((cur) => {
      const nextTitle = parsed.title ?? cur.title;
      const nextSlug = cur.isNew
        ? slugify(parsed.slug || nextTitle || cur.slug)
        : cur.slug;

      return {
        ...cur,
        slug: nextSlug,
        title: nextTitle,
        summary: parsed.summary ?? cur.summary,
        role: parsed.role ?? cur.role,
        timeline: parsed.timeline ?? cur.timeline,
        team: parsed.team ?? cur.team,
        surface: parsed.surface ?? cur.surface,
        status: parsed.status ?? cur.status,
        product: parsed.product ?? cur.product,
        tier: parsed.tier ?? cur.tier,
        tagsText: parsed.tagsText ?? cur.tagsText,
        stackText: parsed.stackText ?? cur.stackText,
        featured: parsed.featured ?? cur.featured,
        published: parsed.published ?? cur.published,
        order: parsed.order ?? cur.order,
        coverLabel: parsed.coverLabel ?? cur.coverLabel,
        icon: parsed.icon ?? cur.icon,
        accent: parsed.accent ?? cur.accent,
        headlineMetric: parsed.headlineMetric ?? cur.headlineMetric,
        externalUrl: parsed.externalUrl ?? cur.externalUrl,
        metrics: parsed.metrics ?? cur.metrics,
        content: parsed.content || cur.content,
      };
    });

    setShowImporter(false);
    setRawMarkdown("");
    setImportFileName(undefined);

    if (andPreview) {
      setNotice(null);
      setPreviewingWork(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      flash(
        "ok",
        "Parsed markdown into form fields. Review or click Preview before saving.",
      );
    }
  };

  const handleUploadMarkdownFile = async (
    ev: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawMarkdown(text);
    setImportFileName(file.name);
    ev.target.value = "";
  };

  const handleConfirmSaveWork = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const payload = buildWorkPayload();
      const res = await fetch("/api/admin/work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        mode?: string;
      };
      if (!res.ok) {
        flash("err", data.error ?? "Failed to save project.");
        return;
      }
      await refreshAll();
      setDraft((d) => ({ ...d, slug: payload.slug, isNew: false }));
      setPreviewingWork(false);
      flash(
        "ok",
        data.mode === "github"
          ? `Saved "${draft.title}" to GitHub. Vercel will redeploy shortly.`
          : `Saved "${draft.title}" to content/work/${payload.slug}.mdx.`,
      );
    } catch {
      flash("err", "Network error while saving project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWork = async () => {
    if (draft.isNew || !draft.slug) return;
    if (!window.confirm(`Delete "${draft.title}" (${draft.slug}.mdx)?`)) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/work?slug=${encodeURIComponent(draft.slug)}`,
        { method: "DELETE" },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        mode?: string;
      };
      if (!res.ok) {
        flash("err", data.error ?? "Failed to delete project.");
        return;
      }
      const deletedSlug = draft.slug;
      await refreshAll();
      flash(
        "ok",
        data.mode === "github"
          ? `Deleted ${deletedSlug}.mdx from GitHub. Vercel will redeploy the live site shortly.`
          : `Deleted ${deletedSlug}.mdx.`,
      );
    } catch {
      flash("err", "Network error while deleting project.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAbout = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const cleaned: AboutData = {
        headline: about.headline.trim(),
        bio: about.bio.map((p) => p.trim()).filter(Boolean),
        quickFacts: about.quickFacts.filter(
          (f) => f.label.trim() && f.value.trim(),
        ),
        principles: about.principles.filter(
          (p) => p.title.trim() && p.body.trim(),
        ),
        experience: about.experience.filter(
          (e) => e.role.trim() && e.org.trim(),
        ),
      };

      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        mode?: string;
      };
      if (!res.ok) {
        flash("err", data.error ?? "Failed to save About.");
        return;
      }
      setAbout(cleaned);
      flash(
        "ok",
        data.mode === "github"
          ? "Saved About to GitHub. Vercel will redeploy shortly."
          : "Saved content/about.json.",
      );
    } catch {
      flash("err", "Network error while saving About.");
    } finally {
      setSaving(false);
    }
  };

  if (!authed) {
    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-[440px] flex-col justify-center px-5 py-16">
        <div className="border-2 border-ink bg-cream p-6 shadow-[6px_6px_0_0_var(--color-ink)] sm:p-8">
          <p className="kicker text-ink-mute">Portfolio CMS</p>
          <h1 className="display mt-2 text-4xl leading-none text-ink">
            Admin sign in
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
            Manage Work case studies and About content directly from your
            browser.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className={labelCls}>
                Admin password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                placeholder="Enter password"
                className={inputCls}
              />
              {isDev ? (
                <p className="mt-1.5 font-mono text-[11px] text-ink-mute">
                  Local dev default: <code>admin123</code> (set{" "}
                  <code>ADMIN_PASSWORD</code> in .env)
                </p>
              ) : null}
            </div>

            {authError ? (
              <p className="border-2 border-orange-deep bg-orange/10 px-3 py-2 text-[13px] text-orange-ink">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loggingIn}
              className="tap w-full cursor-pointer justify-center border-2 border-ink bg-lime px-4 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_0_var(--color-ink)] transition-colors hover:bg-ink hover:text-lime disabled:opacity-50"
            >
              {loggingIn ? "Signing in..." : "Sign in →"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-6">
        <div>
          <p className="kicker text-ink-mute">Admin CMS</p>
          <h1 className="display mt-1 text-4xl leading-none text-ink sm:text-5xl">
            Manage Work &amp; About
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 border-2 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider ${
              storage.writable
                ? "border-ink bg-cream-deep text-ink"
                : "border-orange-deep bg-orange/10 text-orange-ink"
            }`}
          >
            <span
              className={`size-2 ${
                storage.writable ? "bg-lime border border-ink" : "bg-orange"
              }`}
            />
            {storage.label}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="tap cursor-pointer border-2 border-ink px-3 font-mono text-[11px] uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-cream"
          >
            Log out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("work");
              setNotice(null);
            }}
            className={`tap cursor-pointer border-2 border-ink px-4 font-mono text-[12px] font-bold uppercase tracking-wider transition-colors ${
              tab === "work"
                ? "bg-ink text-lime shadow-[3px_3px_0_0_var(--color-ink)]"
                : "bg-cream text-ink hover:bg-cream-deep"
            }`}
          >
            Work ({workItems.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("about");
              setNotice(null);
            }}
            className={`tap cursor-pointer border-2 border-ink px-4 font-mono text-[12px] font-bold uppercase tracking-wider transition-colors ${
              tab === "about"
                ? "bg-ink text-lime shadow-[3px_3px_0_0_var(--color-ink)]"
                : "bg-cream text-ink hover:bg-cream-deep"
            }`}
          >
            About &amp; Experience
          </button>
        </div>

        <Link
          href={tab === "work" ? "/work" : "/about"}
          target="_blank"
          className="link-underline font-mono text-[12px] uppercase tracking-wider text-ink-soft hover:text-ink"
        >
          View live {tab === "work" ? "/work" : "/about"} ↗
        </Link>
      </div>

      {notice ? (
        <div
          className={`mt-5 border-2 px-4 py-3 text-[14px] ${
            notice.kind === "ok"
              ? "border-ink bg-lime text-ink"
              : "border-orange-deep bg-orange/15 text-orange-ink"
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      {/* WORK CMS */}
      {tab === "work" ? (
        previewingWork ? (
          <WorkPreview
            item={buildWorkPayload()}
            saving={saving}
            onBack={() => setPreviewingWork(false)}
            onConfirmSave={handleConfirmSaveWork}
          />
        ) : (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[290px_1fr] lg:items-start">
          {/* Sidebar list */}
          <aside className="border-2 border-ink bg-cream-deep/40">
            <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-mute">
                Projects
              </span>
              <button
                type="button"
                onClick={() => {
                  setDraft(emptyDraft(workItems.length + 1));
                  setNotice(null);
                }}
                className="cursor-pointer border-2 border-ink bg-lime px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-lime"
              >
                + New
              </button>
            </div>

            <ul className="divide-y-2 divide-ink/15">
              {workItems.map((item) => {
                const selected = !draft.isNew && draft.slug === item.slug;
                return (
                  <li key={item.slug}>
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(toDraft(item));
                        setNotice(null);
                      }}
                      className={`flex w-full cursor-pointer items-start justify-between gap-2 px-4 py-3.5 text-left transition-colors ${
                        selected
                          ? "bg-ink text-cream"
                          : "text-ink hover:bg-cream-deep"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="display block truncate text-[20px] leading-tight">
                          {item.title}
                        </span>
                        <span
                          className={`mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider ${
                            selected ? "text-lime" : "text-ink-mute"
                          }`}
                        >
                          <span>
                            #{item.order} · {item.status}
                          </span>
                          {!item.published ? (
                            <span
                              className={`border px-1.5 py-0.5 text-[9px] font-bold leading-none ${
                                selected
                                  ? "border-lime text-lime"
                                  : "border-orange-deep bg-orange/15 text-orange-ink"
                              }`}
                            >
                              Draft
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Project editor form */}
          <form
            onSubmit={handleOpenPreview}
            className="space-y-6 border-2 border-ink bg-cream p-5 shadow-[6px_6px_0_0_var(--color-ink)] sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/15 pb-4">
              <h2 className="display text-3xl leading-none">
                {draft.isNew ? "New project" : draft.title || draft.slug}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowImporter((v) => !v)}
                  className={`cursor-pointer border-2 border-ink px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    showImporter
                      ? "bg-ink text-lime"
                      : "bg-cream-deep text-ink hover:bg-lime"
                  }`}
                >
                  {showImporter ? "Close import ×" : "Paste / Import .md"}
                </button>
                {!draft.isNew ? (
                  <Link
                    href={`/work/${draft.slug}`}
                    target="_blank"
                    className="link-underline font-mono text-[11px] uppercase tracking-wider text-ink-soft"
                  >
                    Open /work/{draft.slug} ↗
                  </Link>
                ) : null}
              </div>
            </div>

            {showImporter ? (
              <div className="space-y-3 border-2 border-ink bg-cream-deep/55 p-4 shadow-[4px_4px_0_0_var(--color-ink)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="kicker text-ink">Quick Markdown Import</p>
                    <p className="mt-0.5 text-[13px] text-ink-soft">
                      Paste output from your skill (frontmatter + MDX body) or
                      upload a <code>.md</code> / <code>.mdx</code> file.
                    </p>
                  </div>
                  <label className="cursor-pointer border-2 border-ink bg-cream px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink hover:bg-lime">
                    Upload .md/.mdx
                    <input
                      type="file"
                      accept=".md,.mdx,text/markdown,text/plain"
                      onChange={handleUploadMarkdownFile}
                      className="sr-only"
                    />
                  </label>
                </div>

                <textarea
                  rows={10}
                  value={rawMarkdown}
                  onChange={(e) => setRawMarkdown(e.target.value)}
                  placeholder={`---\ntitle: "My Case Study"\nsummary: "..."\nstatus: "Shipped"\nproduct: "Komtim"\npublished: false\n---\n\n## Context\n...`}
                  className={`${inputCls} font-mono text-[12.5px] leading-relaxed`}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyParsedMarkdown(false)}
                    className="tap cursor-pointer border-2 border-ink bg-cream px-4 font-mono text-[11px] font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-cream"
                  >
                    Parse &amp; fill form
                  </button>
                  <button
                    type="button"
                    onClick={() => applyParsedMarkdown(true)}
                    className="tap cursor-pointer border-2 border-ink bg-lime px-4 font-mono text-[11px] font-bold uppercase tracking-wider text-ink shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-ink hover:text-lime"
                  >
                    Parse &amp; preview →
                  </button>
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Title *</label>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setDraft((d) => ({
                      ...d,
                      title,
                      slug: d.isNew ? slugify(title) : d.slug,
                    }));
                  }}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Slug * {draft.isNew ? "(URL path)" : "(locked)"}
                </label>
                <input
                  type="text"
                  required
                  disabled={!draft.isNew}
                  value={draft.slug}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, slug: slugify(e.target.value) }))
                  }
                  placeholder="my-new-project"
                  className={`${inputCls} disabled:bg-cream-deep/60 disabled:text-ink-mute`}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Summary *</label>
              <textarea
                rows={3}
                required
                value={draft.summary}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, summary: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Status</label>
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, status: e.target.value }))
                  }
                  className={inputCls}
                >
                  <option value="Shipped">Shipped</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Concept">Concept</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Order</label>
                <input
                  type="number"
                  min={1}
                  value={draft.order}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      order: Number(e.target.value) || 1,
                    }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="flex flex-wrap items-end gap-4 pb-2">
                <label className="flex cursor-pointer items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-ink">
                  <input
                    type="checkbox"
                    checked={draft.published}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, published: e.target.checked }))
                    }
                    className="size-4 accent-ink"
                  />
                  Published
                </label>
                <label className="flex cursor-pointer items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-ink">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, featured: e.target.checked }))
                    }
                    className="size-4 accent-ink"
                  />
                  Featured
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Role</label>
                <input
                  type="text"
                  value={draft.role}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, role: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Timeline</label>
                <input
                  type="text"
                  value={draft.timeline}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, timeline: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Team</label>
                <input
                  type="text"
                  value={draft.team}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, team: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Surface</label>
                <input
                  type="text"
                  value={draft.surface}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, surface: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Tags (comma-separated)</label>
                <input
                  type="text"
                  value={draft.tagsText}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, tagsText: e.target.value }))
                  }
                  placeholder="B2B, Ops tooling, Mobile"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Stack (comma-separated)</label>
                <input
                  type="text"
                  value={draft.stackText}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, stackText: e.target.value }))
                  }
                  placeholder="Figma, Notion"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Product</label>
                <input
                  type="text"
                  list="product-options"
                  value={draft.product}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, product: e.target.value }))
                  }
                  placeholder="Komtim, Komlabs, Concept"
                  className={inputCls}
                />
                <datalist id="product-options">
                  <option value="Komtim" />
                  <option value="Komlabs" />
                  <option value="Concept" />
                </datalist>
              </div>
              <div>
                <label className={labelCls}>Tier</label>
                <select
                  value={draft.tier}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      tier: e.target.value as WorkDraft["tier"],
                    }))
                  }
                  className={inputCls}
                >
                  <option value="">Auto</option>
                  <option value="flagship">Flagship</option>
                  <option value="supporting">Supporting</option>
                  <option value="concept">Concept</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Key shift (1-line card summary)</label>
                <input
                  type="text"
                  value={draft.headlineMetric}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, headlineMetric: e.target.value }))
                  }
                  placeholder="Manual SKs → Auto-generated per event"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Banner accent (hex)</label>
                <input
                  type="text"
                  value={draft.accent}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, accent: e.target.value }))
                  }
                  placeholder="#d7ff69"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Cover label (short word)</label>
                <input
                  type="text"
                  value={draft.coverLabel}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, coverLabel: e.target.value }))
                  }
                  placeholder="Assign"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>External URL (optional)</label>
                <input
                  type="url"
                  value={draft.externalUrl}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, externalUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className={inputCls}
                />
              </div>
            </div>

            {/* Pixel icon picker */}
            <div>
              <label className={labelCls}>Pixel icon</label>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {PIXEL_ICON_KEYS.map((key) => {
                  const selected = draft.icon === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, icon: key }))}
                      className={`flex cursor-pointer flex-col items-center gap-1.5 border-2 p-2.5 transition-colors ${
                        selected
                          ? "border-ink bg-lime text-ink shadow-[3px_3px_0_0_var(--color-ink)]"
                          : "border-ink/25 bg-cream text-ink-soft hover:border-ink hover:text-ink"
                      }`}
                    >
                      <ProjectIcon slug="" icon={key} className="size-6" />
                      <span className="font-mono text-[10px] uppercase tracking-wider">
                        {PIXEL_ICONS[key].label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metrics */}
            <div className="border-t-2 border-ink/15 pt-5">
              <div className="flex items-center justify-between">
                <p className="kicker text-ink-mute">Metrics / Outcomes</p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      metrics: [
                        ...d.metrics,
                        { label: "", before: "", after: "", note: "" },
                      ],
                    }))
                  }
                  className="cursor-pointer border-2 border-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink hover:bg-ink hover:text-cream"
                >
                  + Add metric
                </button>
              </div>

              {draft.metrics.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {draft.metrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 border-2 border-ink/20 bg-cream-deep/40 p-3 sm:grid-cols-[1.2fr_1fr_1fr_auto]"
                    >
                      <input
                        type="text"
                        placeholder="Label"
                        value={m.label}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            metrics: d.metrics.map((row, i) =>
                              i === idx ? { ...row, label: e.target.value } : row,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Before"
                        value={m.before}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            metrics: d.metrics.map((row, i) =>
                              i === idx ? { ...row, before: e.target.value } : row,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="After"
                        value={m.after}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            metrics: d.metrics.map((row, i) =>
                              i === idx ? { ...row, after: e.target.value } : row,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            metrics: d.metrics.filter((_, i) => i !== idx),
                          }))
                        }
                        className="cursor-pointer border-2 border-ink px-2.5 font-mono text-[12px] text-ink hover:bg-orange hover:text-cream"
                        aria-label="Remove metric"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* MDX body */}
            <div className="border-t-2 border-ink/15 pt-5">
              <label className={labelCls}>Case study body (Markdown / MDX)</label>
              <textarea
                rows={16}
                value={draft.content}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, content: e.target.value }))
                }
                className={`${inputCls} font-mono text-[13px] leading-relaxed`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink pt-5">
              <button
                type="submit"
                disabled={saving}
                className="tap cursor-pointer border-2 border-ink bg-lime px-6 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_0_var(--color-ink)] transition-colors hover:bg-ink hover:text-lime disabled:opacity-50"
              >
                Preview before saving →
              </button>

              {!draft.isNew ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleDeleteWork}
                  className="tap cursor-pointer border-2 border-orange-deep px-4 font-mono text-[11px] uppercase tracking-wider text-orange-ink transition-colors hover:bg-orange hover:text-cream disabled:opacity-50"
                >
                  Delete project
                </button>
              ) : null}
            </div>
          </form>
        </div>
        )
      ) : (
        /* ABOUT CMS */
        <form
          onSubmit={handleSaveAbout}
          className="mt-6 space-y-8 border-2 border-ink bg-cream p-5 shadow-[6px_6px_0_0_var(--color-ink)] sm:p-8"
        >
          <div>
            <label className={labelCls}>Headline</label>
            <input
              type="text"
              required
              value={about.headline}
              onChange={(e) =>
                setAbout((a) => ({ ...a, headline: e.target.value }))
              }
              className={inputCls}
            />
          </div>

          {/* Bio paragraphs */}
          <div className="space-y-3 border-t-2 border-ink/15 pt-6">
            <div className="flex items-center justify-between">
              <p className="kicker text-ink-mute">Bio paragraphs</p>
              <button
                type="button"
                onClick={() => setAbout((a) => ({ ...a, bio: [...a.bio, ""] }))}
                className="cursor-pointer border-2 border-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink hover:bg-ink hover:text-cream"
              >
                + Add paragraph
              </button>
            </div>
            {about.bio.map((para, idx) => (
              <div key={idx} className="flex gap-2">
                <textarea
                  rows={3}
                  value={para}
                  onChange={(e) =>
                    setAbout((a) => ({
                      ...a,
                      bio: a.bio.map((p, i) => (i === idx ? e.target.value : p)),
                    }))
                  }
                  className={inputCls}
                />
                {about.bio.length > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setAbout((a) => ({
                        ...a,
                        bio: a.bio.filter((_, i) => i !== idx),
                      }))
                    }
                    className="h-fit cursor-pointer border-2 border-ink px-2.5 py-1.5 font-mono text-[12px] text-ink hover:bg-orange hover:text-cream"
                    aria-label="Remove paragraph"
                  >
                    ×
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          {/* Quick facts */}
          <div className="space-y-3 border-t-2 border-ink/15 pt-6">
            <div className="flex items-center justify-between">
              <p className="kicker text-ink-mute">Quick facts</p>
              <button
                type="button"
                onClick={() =>
                  setAbout((a) => ({
                    ...a,
                    quickFacts: [...a.quickFacts, { label: "", value: "" }],
                  }))
                }
                className="cursor-pointer border-2 border-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink hover:bg-ink hover:text-cream"
              >
                + Add fact
              </button>
            </div>
            {about.quickFacts.map((fact, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[0.7fr_1.3fr_auto]"
              >
                <input
                  type="text"
                  placeholder="Label"
                  value={fact.label}
                  onChange={(e) =>
                    setAbout((a) => ({
                      ...a,
                      quickFacts: a.quickFacts.map((f, i) =>
                        i === idx ? { ...f, label: e.target.value } : f,
                      ),
                    }))
                  }
                  className={inputCls}
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={fact.value}
                  onChange={(e) =>
                    setAbout((a) => ({
                      ...a,
                      quickFacts: a.quickFacts.map((f, i) =>
                        i === idx ? { ...f, value: e.target.value } : f,
                      ),
                    }))
                  }
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() =>
                    setAbout((a) => ({
                      ...a,
                      quickFacts: a.quickFacts.filter((_, i) => i !== idx),
                    }))
                  }
                  className="cursor-pointer border-2 border-ink px-2.5 font-mono text-[12px] text-ink hover:bg-orange hover:text-cream"
                  aria-label="Remove fact"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {/* Principles */}
          <div className="space-y-3 border-t-2 border-ink/15 pt-6">
            <div className="flex items-center justify-between">
              <p className="kicker text-ink-mute">How I work (principles)</p>
              <button
                type="button"
                onClick={() =>
                  setAbout((a) => ({
                    ...a,
                    principles: [...a.principles, { title: "", body: "" }],
                  }))
                }
                className="cursor-pointer border-2 border-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink hover:bg-ink hover:text-cream"
              >
                + Add principle
              </button>
            </div>
            {about.principles.map((item, idx) => (
              <div
                key={idx}
                className="space-y-2 border-2 border-ink/20 bg-cream-deep/40 p-3"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Title"
                    value={item.title}
                    onChange={(e) =>
                      setAbout((a) => ({
                        ...a,
                        principles: a.principles.map((p, i) =>
                          i === idx ? { ...p, title: e.target.value } : p,
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAbout((a) => ({
                        ...a,
                        principles: a.principles.filter((_, i) => i !== idx),
                      }))
                    }
                    className="cursor-pointer border-2 border-ink px-2.5 font-mono text-[12px] text-ink hover:bg-orange hover:text-cream"
                    aria-label="Remove principle"
                  >
                    ×
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={item.body}
                  onChange={(e) =>
                    setAbout((a) => ({
                      ...a,
                      principles: a.principles.map((p, i) =>
                        i === idx ? { ...p, body: e.target.value } : p,
                      ),
                    }))
                  }
                  className={inputCls}
                />
              </div>
            ))}
          </div>

          {/* Experience */}
          <div className="space-y-3 border-t-2 border-ink/15 pt-6">
            <div className="flex items-center justify-between">
              <p className="kicker text-ink-mute">Experience timeline</p>
              <button
                type="button"
                onClick={() =>
                  setAbout((a) => ({
                    ...a,
                    experience: [
                      { role: "", org: "", period: "", note: "" },
                      ...a.experience,
                    ],
                  }))
                }
                className="cursor-pointer border-2 border-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink hover:bg-ink hover:text-cream"
              >
                + Add role
              </button>
            </div>
            {about.experience.map((exp, idx) => (
              <div
                key={idx}
                className="space-y-2 border-2 border-ink/20 bg-cream-deep/40 p-3"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.2fr_1fr_0.9fr_auto]">
                  <input
                    type="text"
                    placeholder="Role"
                    value={exp.role}
                    onChange={(e) =>
                      setAbout((a) => ({
                        ...a,
                        experience: a.experience.map((row, i) =>
                          i === idx ? { ...row, role: e.target.value } : row,
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Organization"
                    value={exp.org}
                    onChange={(e) =>
                      setAbout((a) => ({
                        ...a,
                        experience: a.experience.map((row, i) =>
                          i === idx ? { ...row, org: e.target.value } : row,
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Period"
                    value={exp.period}
                    onChange={(e) =>
                      setAbout((a) => ({
                        ...a,
                        experience: a.experience.map((row, i) =>
                          i === idx ? { ...row, period: e.target.value } : row,
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAbout((a) => ({
                        ...a,
                        experience: a.experience.filter((_, i) => i !== idx),
                      }))
                    }
                    className="cursor-pointer border-2 border-ink px-2.5 font-mono text-[12px] text-ink hover:bg-orange hover:text-cream"
                    aria-label="Remove role"
                  >
                    ×
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Short note"
                  value={exp.note}
                  onChange={(e) =>
                    setAbout((a) => ({
                      ...a,
                      experience: a.experience.map((row, i) =>
                        i === idx ? { ...row, note: e.target.value } : row,
                      ),
                    }))
                  }
                  className={inputCls}
                />
              </div>
            ))}
          </div>

          <div className="border-t-2 border-ink pt-5">
            <button
              type="submit"
              disabled={saving}
              className="tap cursor-pointer border-2 border-ink bg-lime px-6 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0_0_var(--color-ink)] transition-colors hover:bg-ink hover:text-lime disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save About"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
