import { NextResponse } from "next/server";
import { checkSubscription } from "@/lib/helpers/paymentService";

export async function withSubscription(handler: Function) {
  return async (req: Request, user: any) => {
    const hasSubscription = await checkSubscription(user.id);
    
    if (!hasSubscription) {
      return NextResponse.json(
        { 
          error: "Active subscription required",
          subscriptionRequired: true
        },
        { status: 403 }
      );
    }

    return handler(req, user);
  };
}

// Example usage in a protected route:
/*
import { withAuth } from "@/server/middlewares/auth";
import { withSubscription } from "@/server/middlewares/subscriptionCheck";

export const POST = withAuth(
  withSubscription(async (req: Request, user: User) => {
    // Route logic here - only accessible with valid subscription
  })
);
*/