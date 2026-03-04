import { NextResponse } from "next/server";
import { validateToken } from "@/lib/helpers/authUtils";
import { prisma } from "@/lib/prisma";

export async function authenticate(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return null;
    }

    const token = authHeader.split(" ")[1];
    const userId = await validateToken(token);
    if (!userId) {
      return null;
    }

    // Get user without password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        faculty: true,
        deviceId: true,
        subscriptionType: true,
        subscriptionExpiry: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  } catch (error) {
    console.error("Authentication error:", error);
    return null;
  }
}

export function withAuth(handler: Function) {
  return async (req: Request) => {
    const user = await authenticate(req);
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    return handler(req, user);
  };
}