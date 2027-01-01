import fs from "node:fs";
import path from "node:path";
import { aboutSchema, getAbout, type AboutData } from "@/lib/about";
import { getAllWork, parseWorkMdx, type CaseStudyMeta } from "@/lib/content";

export type StorageMode = {
  mode: "github" | "local";
  label: string;
  writable: boolean;
};

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim(); // "owner/repo"
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";
  if (token && repo && repo.includes("/")) {
    return { token, repo, branch };
  }
  return null;
}

export function getStorageMode(): StorageMode {
  const gh = getGitHubConfig();
  if (gh) {
    return {
      mode: "github",
      label: `GitHub (${gh.repo}@${gh.branch})`,
      writable: true,
    };
  }
  const isProd = process.env.NODE_ENV === "production" || !!process.env.VERCEL;
  return {
    mode: "local",
    label: isProd ? "Read-only (set GITHUB_TOKEN & GITHUB_REPO)" : "Local files",
    writable: !isProd,
  };
}

function assertSafeRepoPath(repoPath: string) {
  const normalized = repoPath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (
    normalized.includes("..") ||
    !(normalized.startsWith("content/work/") || normalized === "content/about.json")
  ) {
    throw new Error(`Disallowed CMS path: ${repoPath}`);
  }
  return normalized;
}

async function githubRequest(url: string, token: string, init?: RequestInit) {
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
}

async function getGitHubFile(
  repo: string,
  branch: string,
  repoPath: string,
  token: string,
): Promise<{ sha: string; content: string } | null> {
  const url = `https://api.github.com/repos/${repo}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, "/")}?ref=${encodeURIComponent(branch)}`;
  const res = await githubRequest(url, token);
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub lookup failed (${res.status}): ${body}`);
  }
  const data = (await res.json()) as { sha?: string; content?: string };
  if (!data.sha) return null;
  const decoded = data.content
    ? Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf8")
    : "";
  return { sha: data.sha, content: decoded };
}

export async function listCmsWorkItems(): Promise<CaseStudyMeta[]> {
  const gh = getGitHubConfig();
  if (!gh) {
    return getAllWork();
  }

  const dirUrl = `https://api.github.com/repos/${gh.repo}/contents/content/work?ref=${encodeURIComponent(gh.branch)}`;
  const res = await githubRequest(dirUrl, gh.token);
  if (res.status === 404) return [];
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub list failed (${res.status}): ${body}`);
  }

  const entries = (await res.json()) as Array<{
    name: string;
    path: string;
    type: string;
  }>;
  const mdxFiles = entries.filter(
    (e) => e.type === "file" && e.name.endsWith(".mdx"),
  );

  const items = await Promise.all(
    mdxFiles.map(async (entry) => {
      const file = await getGitHubFile(gh.repo, gh.branch, entry.path, gh.token);
      if (!file) return null;
      return parseWorkMdx(entry.name.replace(/\.mdx$/, ""), file.content);
    }),
  );

  return items
    .filter((item): item is CaseStudyMeta => item !== null)
    .sort((a, b) => a.order - b.order);
}

export async function readCmsAbout(): Promise<AboutData> {
  const gh = getGitHubConfig();
  if (!gh) {
    return getAbout();
  }

  const file = await getGitHubFile(gh.repo, gh.branch, "content/about.json", gh.token);
  if (!file) {
    return getAbout();
  }
  const parsed = aboutSchema.safeParse(JSON.parse(file.content));
  if (!parsed.success) {
    throw new Error(
      `Invalid content/about.json on GitHub: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`,
    );
  }
  return parsed.data;
}

export async function saveCmsFile(
  repoPath: string,
  content: string,
  commitMessage: string,
): Promise<{ mode: "github" | "local"; commitUrl?: string }> {
  const safePath = assertSafeRepoPath(repoPath);
  const gh = getGitHubConfig();

  if (gh) {
    const existing = await getGitHubFile(gh.repo, gh.branch, safePath, gh.token);
    const url = `https://api.github.com/repos/${gh.repo}/contents/${encodeURIComponent(safePath).replace(/%2F/g, "/")}`;
    const res = await githubRequest(url, gh.token, {
      method: "PUT",
      body: JSON.stringify({
        message: commitMessage,
        content: Buffer.from(content, "utf8").toString("base64"),
        branch: gh.branch,
        ...(existing ? { sha: existing.sha } : {}),
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`GitHub save failed (${res.status}): ${body}`);
    }
    const data = (await res.json()) as { commit?: { html_url?: string } };
    return { mode: "github", commitUrl: data.commit?.html_url };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Cannot write local files on Vercel. Set GITHUB_TOKEN and GITHUB_REPO in Vercel Environment Variables.",
    );
  }

  const abs = path.join(process.cwd(), safePath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, "utf8");
  return { mode: "local" };
}

export async function deleteCmsFile(
  repoPath: string,
  commitMessage: string,
): Promise<{ mode: "github" | "local"; commitUrl?: string }> {
  const safePath = assertSafeRepoPath(repoPath);
  const gh = getGitHubConfig();

  if (gh) {
    const existing = await getGitHubFile(gh.repo, gh.branch, safePath, gh.token);
    if (!existing) {
      throw new Error(
        `File not found on GitHub (${gh.repo}@${gh.branch}): ${safePath}`,
      );
    }
    const url = `https://api.github.com/repos/${gh.repo}/contents/${encodeURIComponent(safePath).replace(/%2F/g, "/")}`;
    const res = await githubRequest(url, gh.token, {
      method: "DELETE",
      body: JSON.stringify({
        message: commitMessage,
        sha: existing.sha,
        branch: gh.branch,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`GitHub delete failed (${res.status}): ${body}`);
    }
    const data = (await res.json()) as { commit?: { html_url?: string } };
    return { mode: "github", commitUrl: data.commit?.html_url };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Cannot delete local files on Vercel. Set GITHUB_TOKEN and GITHUB_REPO in Vercel Environment Variables.",
    );
  }

  const abs = path.join(process.cwd(), safePath);
  if (fs.existsSync(abs)) {
    fs.unlinkSync(abs);
  }
  return { mode: "local" };
}
