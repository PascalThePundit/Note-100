import { NextResponse } from 'next/server';
import formidable from 'formidable';
import { prisma } from '@/lib/prisma';
import { uploadFileToCloud } from '@/lib/utils/upload';
import { analyzePastQuestion } from '@/lib/utils/aiAnalysis';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const config = {
  api: {
    bodyParser: false,
  },
};

const ALLOWED_ROLES = ['ADMIN', 'FACULTYHEAD', 'COURSEREP'];

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const form = new formidable.IncomingForm();
  return new Promise((resolve) => {
    form.parse(req, async (err, fields, files) => {
      if (err) {
        resolve(NextResponse.json({ error: 'Upload error' }, { status: 500 }));
        return;
      }
      const { courseCode, courseTitle, department, faculty, semester, session } = fields;
      const file = files.file;
      if (!file) {
        resolve(NextResponse.json({ error: 'No file uploaded' }, { status: 400 }));
        return;
      }
      const fileUrl = await uploadFileToCloud(file);
      // Optionally extract text from PDF/DOCX here
      const content = await extractTextFromFile(file);
      const newQuestion = await prisma.pastQuestion.create({
        data: {
          title: `${courseCode} - ${courseTitle}`,
          courseCode,
          courseTitle,
          uploadedBy: session.user.email,
          department,
          faculty,
          semester,
          session,
          fileUrl,
        },
      });
      // AI analysis
      const aiAnalysis = await analyzePastQuestion(content);
      await prisma.pastQuestion.update({
        where: { id: newQuestion.id },
        data: { aiAnalysis },
      });
      resolve(NextResponse.json({ success: true, data: newQuestion }));
    });
  });
}

// Placeholder for file text extraction
async function extractTextFromFile(file: any): Promise<string> {
  // Implement PDF/DOCX text extraction here
  return '';
}
