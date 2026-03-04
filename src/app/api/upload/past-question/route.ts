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
    const courseTitle = formData.get('courseTitle') as string;
    const faculty = formData.get('faculty') as string;
    const department = formData.get('department') as string;
    const semester = formData.get('semester') as string;
    const session = formData.get('session') as string;
    const uploadedBy = formData.get('uploadedBy') as string;
    const uploaderRole = formData.get('uploaderRole') as string;
    const file = formData.get('file') as File;

    // Validate required fields
    if (!title || !courseCode || !courseTitle || !faculty || !department || !semester || !session || !uploadedBy || !uploaderRole || !file) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check upload permissions
    const canUpload = await FileAccessControl.canUploadFile(uploadedBy, 'past-question');
    if (!canUpload) {
      return NextResponse.json(
        { error: "Insufficient permissions to upload files" },
        { status: 403 }
      );
    }

    // Check user quota
    const canUpload = await QuotaManager.canUploadFile(uploadedBy, file.size);
    if (!canUpload) {
      const quota = await QuotaManager.getUserQuota(uploadedBy);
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
      uploadedBy,
      { folder: 'past-questions' }
    );

    // Save to database with metadata
    const pastQuestion = await prisma.pastQuestion.create({
      data: {
        title,
        courseCode,
        courseTitle,
        faculty,
        department,
        semester,
        session,
        uploadedBy,
        fileUrl: uploadResult.url,
        fileSize: uploadResult.metadata.size,
        fileType: uploadResult.metadata.mimeType,
        originalName: uploadResult.metadata.originalName,
        approved: uploaderRole === "DEVELOPER" || uploaderRole === "FACULTYHEAD"
      },
    });

    return NextResponse.json({
      success: true,
      pastQuestion,
      fileUrl: uploadResult.url
    });

  } catch (error) {
    console.error('Past question upload error:', error);
    return NextResponse.json(
      { error: "Upload failed", details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
