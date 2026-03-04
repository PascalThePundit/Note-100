import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
// import verifyFace from '@/lib/utils/faceVerify'; // To be implemented client-side

export async function POST(req: Request) {
  const { fullName, role, department, faculty, selfieUrl, ...rest } = await req.json();

  if (role === 'COURSE_REP' || role === 'FACULTY_HEAD') {
    const reference = await prisma.verificationImage.findFirst({
      where: { fullName, department, faculty, role },
    });
    if (!reference) {
      return NextResponse.json({ message: 'No verification image found for this name' }, { status: 403 });
    }
    // Facial verification should be done client-side using face-api.js
    // The client should POST the result (match: true/false)
    // If not matched, deny registration
    if (!rest.match) {
      return NextResponse.json({ message: 'Facial verification failed. Access denied.' }, { status: 401 });
    }
  }

  // Proceed with normal registration
  // ...existing registration logic...
  return NextResponse.json({ success: true });
}
