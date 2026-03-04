import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || session.user.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Only admin can upload verification photos' }, { status: 403 });
  }
  const { fullName, role, department, faculty, imageUrl } = await req.json();
  await prisma.verificationImage.create({
    data: { fullName, role, department, faculty, imageUrl },
  });
  return NextResponse.json({ message: 'Verification image uploaded successfully' });
}
