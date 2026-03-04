import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { userId, role, department, faculty } = await req.json();
  const data: any = { role };
  if (department) data.department = department;
  if (faculty) data.faculty = faculty;
  await prisma.user.update({ where: { id: userId }, data });
  return NextResponse.json({ success: true });
}
