import { NextRequest, NextResponse } from "next/server";
import { DELIVERY_ZONES } from "@/data/catalog";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  isValidEthiopianPhone,
  normalizeEthiopianPhone,
  setUserSessionCookie,
} from "@/lib/user-auth";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      fullName?: string;
      phone?: string;
      email?: string;
      password?: string;
      defaultZone?: string;
      defaultAddress?: string;
    };

    const fullName = body.fullName?.trim() ?? "";
    const rawPhone = body.phone?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() || null;
    const password = body.password ?? "";
    const defaultZone = body.defaultZone?.trim() || null;
    const defaultAddress = body.defaultAddress?.trim() || null;

    if (!fullName) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    if (!rawPhone || !isValidEthiopianPhone(rawPhone)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid Ethiopian phone number (09..., 07..., or +251...).",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (defaultZone && !DELIVERY_ZONES.some((z) => z.id === defaultZone)) {
      return NextResponse.json(
        { error: "Invalid default delivery zone." },
        { status: 400 }
      );
    }

    const phone = normalizeEthiopianPhone(rawPhone);

    const existingPhone = await prisma.user.findUnique({
      where: { phone },
      select: { id: true },
    });
    if (existingPhone) {
      return NextResponse.json(
        { error: "An account with this phone number already exists." },
        { status: 409 }
      );
    }

    if (email) {
      const existingEmail = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (existingEmail) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
    }

    const user = await prisma.user.create({
      data: {
        fullName,
        phone,
        email,
        passwordHash: hashPassword(password),
        defaultZone,
        defaultAddress,
      },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        defaultZone: true,
        defaultAddress: true,
      },
    });

    const response = NextResponse.json({ user }, { status: 201 });
    setUserSessionCookie(response, user.id);
    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to register account.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
