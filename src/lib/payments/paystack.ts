// Paystack payment integration for Note100 LMS
import axios from "axios";
import { prisma } from "@/lib/prisma";
import { PAYSTACK_SECRET_KEY, FRONTEND_URL } from "@/lib/config";
const PAYSTACK_BASE_URL = "https://api.paystack.co";
const SEMESTER_MONTHS = 6;

export async function initializePaystackPayment(user, plan) {
  const amount = plan === "PRIME" ? 1500 : 1000;
  const response = await axios.post(
    `${PAYSTACK_BASE_URL}/transaction/initialize`,
    {
      email: user.email,
      amount: amount * 100, // Paystack expects kobo
      callback_url: `${FRONTEND_URL}/verify-payment`,
      metadata: { userId: user.id, plan },
    },
    {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );
  return response.data.data.authorization_url;
}

export async function verifyPaystackPayment(reference) {
  const response = await axios.get(
    `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
    {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
    }
  );
  const data = response.data.data;
  if (data.status !== "success") throw new Error("Payment not successful");

  // Find user from metadata
  const userId = data.metadata.userId;
  const plan = data.metadata.plan;
  const amount = data.amount / 100;
  const expiryDate = new Date();
  expiryDate.setMonth(expiryDate.getMonth() + SEMESTER_MONTHS);

  // Store payment and update user
  await prisma.payment.create({
    data: {
      userId,
      amount,
      type: plan,
      reference,
      status: "SUCCESS",
      createdAt: new Date(),
    },
  });
  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionType: plan,
      subscriptionExpiry: expiryDate,
    },
  });
  return { userId, plan, amount, reference, expiryDate };
}

export async function hasActivePayment(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return false;
  const freeRoles = ["COURSEREP", "FACULTYHEAD", "DEVELOPER"];
  if (freeRoles.includes(user.role)) return true;
  if (!user.subscriptionExpiry || user.subscriptionExpiry < new Date()) return false;
  return true;
}

// Optional webhook handler
export async function handlePaystackWebhook(event) {
  if (event.event === "charge.success") {
    const reference = event.data.reference;
    await verifyPaystackPayment(reference);
  }
}
