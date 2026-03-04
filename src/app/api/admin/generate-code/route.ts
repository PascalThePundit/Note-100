import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateRepCode, generateFacultyCode } from '@/lib/generateCodes';

export async function POST(req: Request) {
  const { type, department, faculty } = await req.json();
  let code = '';
  if (type === 'rep') {
    code = generateRepCode(department);
  } else if (type === 'faculty') {
    code = generateFacultyCode(faculty);
  } else {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  }
  const record = await prisma.verificationCode.create({ data: { code, type, department, faculty } });
  return NextResponse.json(record);
}
