import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "hanif_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function getConfiguredPassword(): string | null {
  if (process.env.ADMIN_PASSWORD) {
    return process.env.ADMIN_PASSWORD;
  }
  // Dev-only fallback so localhost works immediately without .env setup
  if (process.env.NODE_ENV !== "production") {
    return "admin123";
  }
  return null;
}

function getSecret(): string {
  const pw = getConfiguredPassword() ?? "unset";
  return process.env.ADMIN_SESSION_SECRET || `hanif-cms:${pw}`;
}

function sign(payload: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function verifyPassword(input: string): { ok: boolean; error?: string } {
  const expected = getConfiguredPassword();
  if (!expected) {
    return {
      ok: false,
      error: "ADMIN_PASSWORD is not configured in environment variables.",
    };
  }
  if (!safeEqual(input, expected)) {
    return { ok: false, error: "Incorrect password." };
  }
  return { ok: true };
}

export function createSessionToken(): string {
  const exp = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = `admin:${exp}`;
  const sig = sign(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = sign(payload);
  if (!safeEqual(sig, expectedSig)) return false;

  const [, expStr] = payload.split(":");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  return true;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function sessionCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}
