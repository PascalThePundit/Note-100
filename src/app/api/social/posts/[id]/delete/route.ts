import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const { userId } = await req.json();

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  // allow owner or admin (DEVELOPER)
  if (post.userId !== userId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.role !== 'DEVELOPER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
  }

  await prisma.comment.deleteMany({ where: { postId: id } });
  await prisma.reaction.deleteMany({ where: { postId: id } });
  await prisma.post.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
