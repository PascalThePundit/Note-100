import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { JWT_SECRET, TOKEN_EXPIRY } from "@/lib/config";

/**
 * Hash a password using bcrypt
 * @param password Plain text password
 * @returns Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

/**
 * Compare a password with its hash
 * @param password Plain text password
 * @param hash Hashed password
 * @returns Boolean indicating if password matches
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate a JWT token for a user
 * @param userId User's ID
 * @returns JWT token
 */
export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

/**
 * Save a new session in the database
 * @param userId User's ID
 * @param deviceId Device identifier
 * @param token JWT token
 * @returns Created session
 */
export async function saveSession(userId: string, deviceId: string, token: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  return await prisma.session.create({
    data: { userId, deviceId, token, expiresAt }
  });
}

/**
 * Validate a session token
 * @param token JWT token
 * @returns User ID if valid, null if invalid
 */
export async function validateToken(token: string): Promise<string | null> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const session = await prisma.session.findFirst({
      where: {
        token,
        expiresAt: { gt: new Date() }
      }
    });

    return session ? decoded.userId : null;
  } catch {
    return null;
  }
}

/**
 * Check if a device is already bound to another account
 * @param deviceId Device identifier
 * @param excludeUserId Optional user ID to exclude from check
 * @returns Boolean indicating if device is bound
 */
export async function isDeviceBound(deviceId: string, excludeUserId?: string): Promise<boolean> {
  const existingUser = await prisma.user.findFirst({
    where: {
      deviceId,
      id: { not: excludeUserId }
    }
  });
  return !!existingUser;
}