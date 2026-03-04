import { prisma } from "@/lib/prisma";
import { comparePassword, generateToken, saveSession } from "@/lib/helpers/authUtils";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, password, deviceId } = await req.json();

    // Validate required fields
    if (!email || !password || !deviceId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Device lock logic
    const privilegedRoles = ["ADMIN", "COURSEREP", "FACULTYHEAD", "DEVELOPER"];

    // If no device linked yet
    if (!user.deviceId) {
      await prisma.user.update({
        where: { id: user.id },
        data: { deviceId, deviceLocked: true },
      });
      const token = generateToken(user.id);
      await saveSession(user.id, deviceId, token);
      const { password: _, ...userWithoutPassword } = user;
      return NextResponse.json({
        success: true,
        token,
        user: userWithoutPassword,
      });
    }

    // If same device
    if (user.deviceId === deviceId) {
      const token = generateToken(user.id);
      await saveSession(user.id, deviceId, token);
      const { password: _, ...userWithoutPassword } = user;
      return NextResponse.json({
        success: true,
        token,
        user: userWithoutPassword,
      });
    }

    // Privileged roles can switch devices freely
    if (privilegedRoles.includes(user.role)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { deviceId, deviceLocked: true },
      });
      const token = generateToken(user.id);
      await saveSession(user.id, deviceId, token);
      const { password: _, ...userWithoutPassword } = user;
      return NextResponse.json({
        success: true,
        token,
        user: userWithoutPassword,
      });
    }

    // Different device detected
    return NextResponse.json({
      message: "Login blocked. Account already linked to another device.",
      action: "Request device unlock from settings.",
    }, { status: 403 });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}