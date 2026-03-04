import { prisma } from "@/lib/prisma";
import { initializePayment } from "@/lib/helpers/paymentService";
import { authenticate } from "@/middleware/auth";
import { NextResponse } from "next/server";
import { SubscriptionType } from "@prisma/client";

export async function POST(req: Request) {
  try {
    // Authenticate user
    const user = await authenticate(req);
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get subscription type from request
    const { type } = await req.json();
    if (!type || !Object.values(SubscriptionType).includes(type)) {
      return NextResponse.json(
        { error: "Invalid subscription type" },
        { status: 400 }
      );
    }

    // Check if user already has active subscription
    if (
      user.subscriptionExpiry &&
      new Date(user.subscriptionExpiry) > new Date() &&
      user.subscriptionType === type
    ) {
      return NextResponse.json(
        { error: "You already have an active subscription of this type" },
        { status: 400 }
      );
    }

    // Initialize payment
    const payment = await initializePayment(user, type);

    return NextResponse.json({
      success: true,
      paymentUrl: payment.authorizationUrl,
      reference: payment.reference,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);
    return NextResponse.json(
      { error: "Failed to initialize payment" },
      { status: 500 }
    );
  }
}