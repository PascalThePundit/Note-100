import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { userId, code } = await req.json();
  const codeEntry = await prisma.verificationCode.findUnique({ where: { code } });
  if (!codeEntry || codeEntry.isUsed) {
    return NextResponse.json({ message: 'Invalid or expired code.' }, { status: 400 });
  }
  let update: any = { isVerified: true };
  let action = '';
  if (codeEntry.type === 'rep') {
    update.role = 'course_rep';
    update.department = codeEntry.department;
    action = 'promoted';
  } else if (codeEntry.type === 'faculty') {
    update.role = 'faculty_head';
    update.faculty = codeEntry.faculty;
    action = 'promoted';
  }
  await prisma.user.update({ where: { id: userId }, data: update });
  await prisma.verificationCode.update({ where: { code }, data: { isUsed: true } });
  await prisma.roleAudit.create({ data: { userId, codeUsed: code, action } });
  return NextResponse.json({ success: true });
}
