import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  isValidEthiopianPhone,
  normalizeEthiopianPhone,
  setUserSessionCookie,
  verifyPassword,
} from "@/lib/user-auth";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = body.identifier?.trim() ?? "";
    const password = body.password ?? "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Phone or email and password are required." },
        { status: 400 }
      );
    }

    const isPhone = isValidEthiopianPhone(identifier);
    const normalizedPhone = isPhone
      ? normalizeEthiopianPhone(identifier)
      : null;

    const user = await prisma.user.findFirst({
      where: isPhone
        ? { phone: normalizedPhone! }
        : { email: identifier.toLowerCase() },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid phone/email or password." },
        { status: 401 }
      );
    }

    const safeUser = {
      id: user.id,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      defaultZone: user.defaultZone,
      defaultAddress: user.defaultAddress,
    };

    const response = NextResponse.json({ user: safeUser }, { status: 200 });
    setUserSessionCookie(response, user.id);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 400 }
    );
  }
}
