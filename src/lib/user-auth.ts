import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthUser, DeliveryZoneId } from "@/types/delivery";

export const USER_COOKIE_NAME = "addis_user_session";
const USER_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function getUserSessionSecret(): string {
  return (
    process.env.USER_SESSION_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "addis-express-default-session-secret-change-in-env"
  );
}

export function isValidEthiopianPhone(phone: string): boolean {
  const normalized = phone.replace(/[\s\-()]/g, "");
  return /^(\+?251|0)(9|7)\d{8}$/.test(normalized);
}

export function normalizeEthiopianPhone(phone: string): string {
  const digits = phone.replace(/[\s\-()+]/g, "");
  if (digits.startsWith("251") && digits.length === 12) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, savedHash] = parts;
  if (!salt || !savedHash) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(savedHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createUserSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      exp: Date.now() + USER_SESSION_TTL_MS,
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", getUserSessionSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function verifyUserSessionToken(
  token: string | undefined | null
): { valid: boolean; userId?: string } {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return { valid: false };

  const expectedSig = crypto
    .createHmac("sha256", getUserSessionSecret())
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
    ) as { userId?: string; exp?: number };

    if (!parsed.userId || !parsed.exp || parsed.exp < Date.now()) {
      return { valid: false };
    }

    return { valid: true, userId: parsed.userId };
  } catch {
    return { valid: false };
  }
}

export function setUserSessionCookie(
  response: NextResponse,
  userId: string
): void {
  const token = createUserSessionToken(userId);
  response.cookies.set(USER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearUserSessionCookie(response: NextResponse): void {
  response.cookies.set(USER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthenticatedUserId(
  request?: NextRequest
): Promise<string | null> {
  let token: string | undefined;
  if (request) {
    token = request.cookies.get(USER_COOKIE_NAME)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(USER_COOKIE_NAME)?.value;
  }
  const verified = verifyUserSessionToken(token);
  return verified.valid && verified.userId ? verified.userId : null;
}

export async function getAuthenticatedUser(
  request?: NextRequest
): Promise<AuthUser | null> {
  const userId = await getAuthenticatedUserId(request);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      phone: true,
      email: true,
      defaultZone: true,
      defaultAddress: true,
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    fullName: user.fullName,
    phone: user.phone,
    email: user.email,
    defaultZone: (user.defaultZone as DeliveryZoneId | null) ?? null,
    defaultAddress: user.defaultAddress,
  };
}
