import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storageService } from "@/lib/storage";
import { FileAccessControl } from "@/lib/fileAccessControl";

export async function DELETE(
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

    // Check delete permissions
    const canDelete = await FileAccessControl.canAccessFile({
      userId,
      fileId: id,
      fileType: type as 'note' | 'past-question',
      action: 'delete',
    });

    if (!canDelete) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Get file URL before deletion
    let file;
    if (type === 'note') {
      file = await prisma.note.findUnique({
        where: { id },
        select: { fileUrl: true, uploaderId: true },
      });
    } else {
      file = await prisma.pastQuestion.findUnique({
        where: { id },
        select: { fileUrl: true, uploadedBy: true },
      });
    }

    if (!file) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    // Delete from storage
    if (file.fileUrl) {
      try {
        await storageService.deleteFile(file.fileUrl);
      } catch (storageError) {
        console.error('Storage deletion failed:', storageError);
        // Continue with database deletion even if storage deletion fails
      }
    }

    // Delete from database
    if (type === 'note') {
      await prisma.note.delete({
        where: { id },
      });
    } else {
      await prisma.pastQuestion.delete({
        where: { id },
      });
    }

    return NextResponse.json({
      success: true,
      message: "File deleted successfully",
    });

  } catch (error) {
    console.error('File deletion error:', error);
    return NextResponse.json(
      { error: "Deletion failed", details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}