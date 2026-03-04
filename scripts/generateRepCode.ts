import { prisma } from "../src/lib/prisma";
import { randomUUID } from "crypto";

/**
 * Generate a new course representative verification code
 * @param faculty The faculty name
 * @param department The department name
 */
async function generateRepCode(faculty: string, department: string) {
  try {
    const code = randomUUID().slice(0, 8).toUpperCase();
    const repCode = await prisma.courseRepCode.create({
      data: { code, faculty, department },
    });
    console.log("✅ New course rep code generated:");
    console.log({
      code: repCode.code,
      faculty: repCode.faculty,
      department: repCode.department,
    });
  } catch (error) {
    console.error("❌ Error generating rep code:", error);
  }
}

// Example usage
generateRepCode("Faculty of Science", "Computer Science")
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });