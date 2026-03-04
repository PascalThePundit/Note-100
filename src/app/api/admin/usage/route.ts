import { NextResponse } from "next/server";
import { UsageTracker } from "@/lib/usageTracker";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'stats':
        const stats = await UsageTracker.getUsageStats();
        return NextResponse.json({
          success: true,
          stats,
        });

      case 'costs':
        const costs = await UsageTracker.estimateCosts();
        return NextResponse.json({
          success: true,
          costs,
        });

      case 'report':
        const report = await UsageTracker.generateReport();
        return new Response(report, {
          headers: {
            'Content-Type': 'text/plain',
            'Content-Disposition': 'attachment; filename="storage-report.txt"',
          },
        });

      default:
        return NextResponse.json(
          { error: "Invalid action. Use 'stats', 'costs', or 'report'" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Usage tracking error:', error);
    return NextResponse.json(
      { error: "Failed to get usage data" },
      { status: 500 }
    );
  }
}