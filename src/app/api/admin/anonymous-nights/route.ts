import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const events = await prisma.anonymousNight.findMany({ orderBy: { createdAt: 'desc' } });
  const stats = await Promise.all(events.map(async (e) => {
    const count = await prisma.anonymousMessage.count({ where: { eventId: e.id } });
    return { ...e, messageCount: count };
  }));
  return NextResponse.json(stats);
}
