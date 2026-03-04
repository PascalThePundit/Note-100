import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const { userId, content } = await req.json();
  const comment = await prisma.comment.create({ data: { postId: id, userId, content } });
  return NextResponse.json(comment);
}
