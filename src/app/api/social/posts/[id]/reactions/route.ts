import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const { userId, type } = await req.json();

  // toggle reaction: if exists remove, else add
  const existing = await prisma.reaction.findFirst({ where: { postId: id, userId, type } });
  if (existing) {
    await prisma.reaction.delete({ where: { id: existing.id } });
    return NextResponse.json({ removed: true });
  }
  const reaction = await prisma.reaction.create({ data: { postId: id, userId, type } });
  return NextResponse.json(reaction);
}
