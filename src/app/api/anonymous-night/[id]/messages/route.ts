import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const messages = await prisma.anonymousMessage.findMany({ where: { eventId: id }, orderBy: { createdAt: 'asc' } });
  return NextResponse.json(messages);
}
