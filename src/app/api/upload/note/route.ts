import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storageService } from "@/lib/storage";
import { QuotaManager } from "@/lib/quotaManager";
import { FileAccessControl } from "@/lib/fileAccessControl";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const title = formData.get('title') as string;
    const courseCode = formData.get('courseCode') as string;
    const faculty = formData.get('faculty') as string;
    const department = formData.get('department') as string;
    const uploaderId = formData.get('uploaderId') as string;
    const uploaderRole = formData.get('uploaderRole') as string;
    const file = formData.get('file') as File;

    // Validate required fields
    if (!title || !courseCode || !faculty || !department || !uploaderId || !uploaderRole || !file) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check upload permissions
    const canUpload = await FileAccessControl.canUploadFile(uploaderId, 'note');
    if (!canUpload) {
      return NextResponse.json(
        { error: "Insufficient permissions to upload files" },
        { status: 403 }
      );
    }

    // Check user quota
    const hasEnoughQuota = await QuotaManager.canUploadFile(uploaderId, file.size);
    if (!hasEnoughQuota) {
      const quota = await QuotaManager.getUserQuota(uploaderId);
      return NextResponse.json(
        {
          error: "Storage quota exceeded",
          quota: {
            used: quota.used,
            limit: quota.limit,
            remaining: quota.remaining,
            percentage: quota.percentage,
          }
        },
        { status: 400 }
      );
    }

    // Upload file to cloud storage
    const uploadResult = await storageService.uploadFile(
      file,
      file.name,
      uploaderId,
      { folder: 'notes' }
    );

    // Save to database with metadata
    const note = await prisma.note.create({
      data: {
        title,
        courseCode,
        faculty,
        department,
        uploaderId,
        uploaderRole,
        fileUrl: uploadResult.url,
        fileSize: uploadResult.metadata.size,
        fileType: uploadResult.metadata.mimeType,
        originalName: uploadResult.metadata.originalName,
        approved: uploaderRole === "DEVELOPER" || uploaderRole === "FACULTYHEAD"
      },
    });

    return NextResponse.json({
      success: true,
      note,
      fileUrl: uploadResult.url
    });

  } catch (error) {
    console.error('Note upload error:', error);
    return NextResponse.json(
      { error: "Upload failed", details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
