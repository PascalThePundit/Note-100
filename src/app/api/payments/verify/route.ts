import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PAYSTACK_SECRET_KEY } from "@/lib/config";

export async function POST(req: Request) {
  const { reference, userId, plan } = await req.json();

  const verifyRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
    headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
  });
  const data = await verifyRes.json();

  if (data.status && data.data.status === "success") {
    const amount = data.data.amount / 100;
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + (plan === "yearly" ? 365 : 30));

    await prisma.subscription.upsert({
      where: { userId },
      update: {
        plan,
        amount,
        status: "active",
        startDate,
        endDate,
        lastPaymentId: reference,
      },
      create: {
        userId,
        plan,
        amount,
        status: "active",
        startDate,
        endDate,
        lastPaymentId: reference,
      },
    });

    return NextResponse.json({ success: true, message: "Payment verified and subscription activated." });
  }

  return NextResponse.json({ success: false, message: "Payment verification failed." }, { status: 400 });
}
