import fs from "node:fs";
import path from "node:path";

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

async function getGitHubFileSha(
  repo: string,
  branch: string,
  repoPath: string,
  token: string,
): Promise<string | null> {
  const url = `https://api.github.com/repos/${repo}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, "/")}?ref=${encodeURIComponent(branch)}`;
  const res = await githubRequest(url, token);
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub lookup failed (${res.status}): ${body}`);
  }
  const data = (await res.json()) as { sha?: string };
  return data.sha ?? null;
}

export async function saveCmsFile(
  repoPath: string,
  content: string,
  commitMessage: string,
): Promise<{ mode: "github" | "local"; commitUrl?: string }> {
  const safePath = assertSafeRepoPath(repoPath);
  const gh = getGitHubConfig();

  if (gh) {
    const sha = await getGitHubFileSha(gh.repo, gh.branch, safePath, gh.token);
    const url = `https://api.github.com/repos/${gh.repo}/contents/${encodeURIComponent(safePath).replace(/%2F/g, "/")}`;
    const res = await githubRequest(url, gh.token, {
      method: "PUT",
      body: JSON.stringify({
        message: commitMessage,
        content: Buffer.from(content, "utf8").toString("base64"),
        branch: gh.branch,
        ...(sha ? { sha } : {}),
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
): Promise<{ mode: "github" | "local" }> {
  const safePath = assertSafeRepoPath(repoPath);
  const gh = getGitHubConfig();

  if (gh) {
    const sha = await getGitHubFileSha(gh.repo, gh.branch, safePath, gh.token);
    if (!sha) return { mode: "github" };
    const url = `https://api.github.com/repos/${gh.repo}/contents/${encodeURIComponent(safePath).replace(/%2F/g, "/")}`;
    const res = await githubRequest(url, gh.token, {
      method: "DELETE",
      body: JSON.stringify({
        message: commitMessage,
        sha,
        branch: gh.branch,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`GitHub delete failed (${res.status}): ${body}`);
    }
    return { mode: "github" };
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
