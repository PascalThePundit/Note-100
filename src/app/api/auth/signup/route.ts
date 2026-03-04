import { prisma } from "@/lib/prisma";
import { hashPassword, generateToken, saveSession, isDeviceBound } from "@/lib/helpers/authUtils";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { name, email, password, department, faculty, deviceId } = await req.json();

    // Validate required fields
    if (!name || !email || !password || !deviceId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if email is already registered
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    // Check if device is bound to another account
    const deviceBound = await isDeviceBound(deviceId);
    if (deviceBound) {
      return NextResponse.json(
        { error: "Device already bound to another account" },
        { status: 403 }
      );
    }

    // Hash password and create user
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        department,
        faculty,
        deviceId,
      },
    });

    // Generate token and save session
    const token = generateToken(user.id);
    await saveSession(user.id, deviceId, token);

    // Return success response without password
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({
      success: true,
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}