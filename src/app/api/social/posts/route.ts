import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const department = url.searchParams.get('department');
  const faculty = url.searchParams.get('faculty');

  const where: any = {};
  if (department) where.department = department;
  if (faculty) where.faculty = faculty;

  const posts = await prisma.post.findMany({
    where,
    include: { comments: true, reactions: true, user: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(posts);
}

export async function POST(req: Request) {
  const { userId, department, faculty, content, imageUrl, pinned } = await req.json();
  const post = await prisma.post.create({ data: { userId, department, faculty, content, imageUrl, pinned } });
  return NextResponse.json(post);
}
