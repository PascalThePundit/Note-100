import { NextResponse } from "next/server";
import { GDPRManager } from "@/lib/gdprManager";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: "User ID required" },
        { status: 400 }
      );
    }

    switch (action) {
      case 'export':
        const exportResult = await GDPRManager.exportUserData(userId);
        if (exportResult.success) {
          return NextResponse.json({
            success: true,
            data: exportResult.data,
          });
        } else {
          return NextResponse.json(
            { error: exportResult.error },
            { status: 404 }
          );
        }

      case 'stats':
        const stats = await GDPRManager.getRetentionStats();
        return NextResponse.json({
          success: true,
          stats,
        });

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('GDPR request error:', error);
    return NextResponse.json(
      { error: "Request failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const action = searchParams.get('action');

    if (!userId) {
      return NextResponse.json(
        { error: "User ID required" },
        { status: 400 }
      );
    }

    if (action === 'delete') {
      const result = await GDPRManager.deleteUserData(userId);
      return NextResponse.json({
        success: result.success,
        deletedFiles: result.deletedFiles,
        errors: result.errors,
      });
    } else if (action === 'anonymize') {
      const success = await GDPRManager.anonymizeUserData(userId);
      return NextResponse.json({
        success,
        message: success ? 'Data anonymized successfully' : 'Anonymization failed',
      });
    } else if (action === 'cleanup') {
      const result = await GDPRManager.cleanupOldFiles();
      return NextResponse.json({
        success: true,
        deleted: result.deleted,
        errors: result.errors,
      });
    } else {
      return NextResponse.json(
        { error: "Invalid action" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('GDPR delete error:', error);
    return NextResponse.json(
      { error: "Deletion failed" },
      { status: 500 }
    );
  }
}