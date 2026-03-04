import { PrismaClient } from "@prisma/client";
import { NODE_ENV } from "./config";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ["query", "error", "warn"],
  });

if (NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Test database connection
prisma.$connect()
  .then(() => {
    console.log("✅ Database connected successfully");
  })
  .catch((error) => {
    console.error("❌ Database connection failed:", error.message);
    if (NODE_ENV === "production") {
      throw error; // Fail fast in production
    }
  });

export default prisma;