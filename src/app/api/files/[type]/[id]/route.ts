import { NextResponse } from "next/server";
import { FileAccessControl } from "@/lib/fileAccessControl";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { type: string; id: string } }
) {
  try {
    const { type, id } = params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: "User ID required" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!['note', 'past-question'].includes(type)) {
      return NextResponse.json(
        { error: "Invalid file type" },
        { status: 400 }
      );
    }

    // Check access permissions
    const canAccess = await FileAccessControl.canAccessFile({
      userId,
      fileId: id,
      fileType: type as 'note' | 'past-question',
      action: 'download',
    });

    if (!canAccess) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Get file URL from database
    let file;
    if (type === 'note') {
      file = await prisma.note.findUnique({
        where: { id },
        select: { fileUrl: true, originalName: true },
      });
    } else {
      file = await prisma.pastQuestion.findUnique({
        where: { id },
        select: { fileUrl: true, originalName: true },
      });
    }

    if (!file || !file.fileUrl) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    // Return file URL (client will handle the actual download)
    return NextResponse.json({
      success: true,
      fileUrl: file.fileUrl,
      filename: file.originalName,
    });

  } catch (error) {
    console.error('File access error:', error);
    return NextResponse.json(
      { error: "Access check failed" },
      { status: 500 }
    );
  }
}