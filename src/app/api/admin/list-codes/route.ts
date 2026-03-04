import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const codes = await prisma.verificationCode.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(codes);
}
