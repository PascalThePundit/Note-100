import { verifyPayment, getSubscriptionDetails } from "@/lib/helpers/paymentService";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { reference } = await req.json();
    if (!reference) {
      return NextResponse.json(
        { error: "Payment reference is required" },
        { status: 400 }
      );
    }

    // Verify payment
    const payment = await verifyPayment(reference);

    // Get updated subscription details
    const subscription = await getSubscriptionDetails(payment.userId);

    return NextResponse.json({
      success: true,
      payment: {
        amount: payment.amount,
        type: payment.type,
        status: payment.status,
      },
      subscription: {
        type: subscription.type,
        expiry: subscription.expiry,
        isActive: subscription.isActive,
      },
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment" },
      { status: 500 }
    );
  }
}