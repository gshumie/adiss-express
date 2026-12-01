import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "addis_admin_session";
const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 days

function getAdminCredentials(): { username: string; password: string } {
  return {
    username: process.env.ADMIN_USERNAME?.trim() || "admin",
    password: process.env.ADMIN_PASSWORD?.trim() || "addis2026",
  };
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "addis-express-default-session-secret-change-in-env"
  );
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value).digest();
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  const expected = getAdminCredentials();
  const userMatch = crypto.timingSafeEqual(
    sha256(username.trim()),
    sha256(expected.username)
  );
  const passMatch = crypto.timingSafeEqual(
    sha256(password),
    sha256(expected.password)
  );
  return userMatch && passMatch;
}

export function createSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      username,
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null
): { valid: boolean; username?: string } {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return { valid: false };

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { username?: string; exp?: number };

    if (!parsed.exp || parsed.exp < Date.now()) {
      return { valid: false };
    }

    return { valid: true, username: parsed.username };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthenticated(
  request?: NextRequest
): Promise<boolean> {
  if (request) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    return verifySessionToken(token).valid;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token).valid;
}
