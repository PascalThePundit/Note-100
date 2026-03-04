import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FileAccessControl } from "@/lib/fileAccessControl";
import { storageService } from "@/lib/storage";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type') as 'note' | 'past-question' | 'all';
    const status = searchParams.get('status'); // 'pending', 'approved', 'all'
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!userId) {
      return NextResponse.json(
        { error: "User ID required" },
        { status: 400 }
      );
    }

    // Check if user can moderate files
    const canModerate = await FileAccessControl.canModerateFiles(userId);
    if (!canModerate) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    const offset = (page - 1) * limit;
    let whereClause: any = {};

    // Filter by approval status
    if (status === 'pending') {
      whereClause.approved = false;
    } else if (status === 'approved') {
      whereClause.approved = true;
    }

    // Get files based on type
    let files = [];
    let total = 0;

    if (type === 'note' || type === 'all') {
      const notes = await prisma.note.findMany({
        where: whereClause,
        include: {
          user: {
            select: { name: true, email: true, department: true, faculty: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: type === 'all' ? limit / 2 : limit,
        skip: offset,
      });

      files.push(...notes.map(note => ({
        id: note.id,
        type: 'note',
        title: note.title,
        courseCode: note.courseCode,
        faculty: note.faculty,
        department: note.department,
        fileUrl: note.fileUrl,
        fileSize: note.fileSize,
        fileType: note.fileType,
        originalName: note.originalName,
        approved: note.approved,
        uploader: note.user,
        createdAt: note.createdAt,
      })));

      if (type === 'all') {
        total += await prisma.note.count({ where: whereClause });
      }
    }

    if (type === 'past-question' || type === 'all') {
      const pastQuestions = await prisma.pastQuestion.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        take: type === 'all' ? limit / 2 : limit,
        skip: offset,
      });

      files.push(...pastQuestions.map(pq => ({
        id: pq.id,
        type: 'past-question',
        title: pq.title,
        courseCode: pq.courseCode,
        faculty: pq.faculty,
        department: pq.department,
        fileUrl: pq.fileUrl,
        fileSize: pq.fileSize,
        fileType: pq.fileType,
        originalName: pq.originalName,
        approved: pq.approved,
        uploader: { name: 'N/A', email: pq.uploadedBy },
        createdAt: pq.createdAt,
      })));

      if (type === 'all') {
        total += await prisma.pastQuestion.count({ where: whereClause });
      }
    }

    if (type !== 'all') {
      total = files.length;
    }

    return NextResponse.json({
      success: true,
      files,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('File management error:', error);
    return NextResponse.json(
      { error: "Failed to fetch files" },
      { status: 500 }
    );
  }
}

// Approve or reject files
export async function POST(req: Request) {
  try {
    const { userId, fileId, fileType, action } = await req.json();

    if (!userId || !fileId || !fileType || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: "Invalid request parameters" },
        { status: 400 }
      );
    }

    // Check permissions
    const canModerate = await FileAccessControl.canModerateFiles(userId);
    if (!canModerate) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Update file approval status
    if (fileType === 'note') {
      await prisma.note.update({
        where: { id: fileId },
        data: { approved: action === 'approve' },
      });
    } else if (fileType === 'past-question') {
      await prisma.pastQuestion.update({
        where: { id: fileId },
        data: { approved: action === 'approve' },
      });
    } else {
      return NextResponse.json(
        { error: "Invalid file type" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `File ${action}d successfully`,
    });

  } catch (error) {
    console.error('File moderation error:', error);
    return NextResponse.json(
      { error: "Moderation failed" },
      { status: 500 }
    );
  }
}

// Delete files
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const fileId = searchParams.get('fileId');
    const fileType = searchParams.get('fileType') as 'note' | 'past-question';

    if (!userId || !fileId || !fileType) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    // Check permissions
    const canModerate = await FileAccessControl.canModerateFiles(userId);
    if (!canModerate) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Get file URL before deletion
    let file;
    if (fileType === 'note') {
      file = await prisma.note.findUnique({
        where: { id: fileId },
        select: { fileUrl: true },
      });
    } else {
      file = await prisma.pastQuestion.findUnique({
        where: { id: fileId },
        select: { fileUrl: true },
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
      await storageService.deleteFile(file.fileUrl);
    }

    // Delete from database
    if (fileType === 'note') {
      await prisma.note.delete({
        where: { id: fileId },
      });
    } else {
      await prisma.pastQuestion.delete({
        where: { id: fileId },
      });
    }

    return NextResponse.json({
      success: true,
      message: "File deleted successfully",
    });

  } catch (error) {
    console.error('File deletion error:', error);
    return NextResponse.json(
      { error: "Deletion failed" },
      { status: 500 }
    );
  }
}