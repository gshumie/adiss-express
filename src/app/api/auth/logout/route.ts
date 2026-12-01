import { NextResponse } from "next/server";
import { clearUserSessionCookie } from "@/lib/user-auth";

export async function POST() {
  const response = NextResponse.json({ user: null }, { status: 200 });
  clearUserSessionCookie(response);
  return response;
}
