import { prisma } from "@/lib/prisma";

/**
 * Cleanup script to handle expired subscriptions
 * Run this daily or weekly via cron job
 */
async function expireSubscriptions() {
  try {
    // Find and update expired subscriptions
    const expired = await prisma.user.updateMany({
      where: {
        subscriptionExpiry: { lt: new Date() },
        role: { notIn: ["COURSEREP", "FACULTYHEAD", "DEVELOPER"] },
      },
      data: {
        subscriptionType: "STANDARD",
      },
    });

    console.log(`✅ Expired subscriptions processed: ${expired.count}`);

    // Log expiry events
    await prisma.payment.createMany({
      data: {
        userId: "SYSTEM",
        type: "STANDARD",
        amount: 0,
        reference: `EXPIRY_${new Date().toISOString()}`,
        status: "SYSTEM_UPDATE",
      },
    });

  } catch (error) {
    console.error("❌ Error processing expired subscriptions:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  expireSubscriptions()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}