import Paystack from "paystack-api";
import { prisma } from "@/lib/prisma";
import { User, SubscriptionType, Payment } from "@prisma/client";
import { PAYSTACK_SECRET_KEY, FRONTEND_URL } from "@/lib/config";

const paystack = Paystack(PAYSTACK_SECRET_KEY);

// Payment amounts in Naira
const SUBSCRIPTION_AMOUNTS = {
  STANDARD: 1000, // ₦1,000
  PRIME: 1500,    // ₦1,500
};

interface PaymentInitialization {
  authorizationUrl: string;
  reference: string;
}

/**
 * Initialize a payment transaction with Paystack
 */
export async function initializePayment(
  user: User,
  type: SubscriptionType
): Promise<PaymentInitialization> {
  try {
    const amount = SUBSCRIPTION_AMOUNTS[type];

    // Initialize transaction with Paystack
    const response = await paystack.transaction.initialize({
      email: user.email,
      amount: amount * 100, // Convert to kobo
      callback_url: `${FRONTEND_URL}/verify-payment`,
      metadata: {
        subscriptionType: type,
        userId: user.id,
      },
    });

    // Save pending payment record
    await prisma.payment.create({
      data: {
        userId: user.id,
        amount,
        type,
        reference: response.data.reference,
        status: "PENDING",
      },
    });

    return {
      authorizationUrl: response.data.authorization_url,
      reference: response.data.reference,
    };
  } catch (error) {
    console.error("Payment initialization error:", error);
    throw new Error("Failed to initialize payment");
  }
}

/**
 * Verify a payment transaction with Paystack
 */
export async function verifyPayment(reference: string): Promise<Payment> {
  try {
    const verification = await paystack.transaction.verify(reference);
    
    if (verification.data.status !== "success") {
      throw new Error("Payment verification failed");
    }

    // Update payment record
    const payment = await prisma.payment.update({
      where: { reference },
      data: { status: "SUCCESS" },
    });

    // Update user subscription
    const months = 4; // One semester
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + months);

    await prisma.user.update({
      where: { id: payment.userId },
      data: {
        subscriptionType: payment.type,
        subscriptionExpiry: expiryDate,
      },
    });

    return payment;
  } catch (error) {
    console.error("Payment verification error:", error);
    throw new Error("Failed to verify payment");
  }
}

/**
 * Check if a user has an active subscription
 */
export async function checkSubscription(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return false;

  // Admin roles get free access
  const freeRoles = ["COURSEREP", "FACULTYHEAD", "DEVELOPER"];
  if (freeRoles.includes(user.role)) return true;

  // Check subscription expiry
  if (!user.subscriptionExpiry || user.subscriptionExpiry < new Date()) {
    return false;
  }

  return true;
}

/**
 * Get user's subscription details
 */
export async function getSubscriptionDetails(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      subscriptionType: true,
      subscriptionExpiry: true,
      role: true,
    },
  });

  if (!user) throw new Error("User not found");

  return {
    type: user.subscriptionType,
    expiry: user.subscriptionExpiry,
    isActive: await checkSubscription(userId),
    isFreeUser: ["COURSEREP", "FACULTYHEAD", "DEVELOPER"].includes(user.role),
  };
}