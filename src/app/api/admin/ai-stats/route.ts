import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  // Example: Top courses queried in Voho
  const topCourses = await prisma.aIUsage.groupBy({
    by: ['model'],
    _count: { model: true },
    orderBy: { _count: { model: 'desc' } },
    take: 5,
  });
  return NextResponse.json({ topCourses });
}
