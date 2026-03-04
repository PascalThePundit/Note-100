import { prisma } from "@/lib/prisma";
import { Payment, PaymentStatus, SubscriptionType } from "@prisma/client";

interface CreatePaymentInput {
  userId: string;
  amount: number;
  type: SubscriptionType;
  reference: string;
  status?: PaymentStatus;
}

/**
 * Record a new payment in the database
 * @param input Payment creation parameters
 * @returns Created payment record
 */
export async function recordPayment(input: CreatePaymentInput): Promise<Payment> {
  return await prisma.payment.create({
    data: input,
  });
}

/**
 * Update payment status after verification
 * @param reference Payment reference
 * @param status New payment status
 * @returns Updated payment record
 */
export async function updatePaymentStatus(
  reference: string,
  status: PaymentStatus
): Promise<Payment> {
  return await prisma.payment.update({
    where: { reference },
    data: { status },
  });
}

/**
 * Get payment history for a user
 * @param userId The user's ID
 * @returns Array of payments
 */
export async function getUserPayments(userId: string): Promise<Payment[]> {
  return await prisma.payment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}