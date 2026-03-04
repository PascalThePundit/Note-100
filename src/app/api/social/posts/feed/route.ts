import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';

const ITEMS_PER_PAGE = 10;

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const department = searchParams.get('department');

    const where = department ? { department } : {};
    
    const posts = await prisma.post.findMany({
      where,
      take: ITEMS_PER_PAGE,
      skip: (page - 1) * ITEMS_PER_PAGE,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        author: {
          select: {
            name: true,
          },
        },
      },
    });

    const totalPosts = await prisma.post.count({ where });
    const totalPages = Math.ceil(totalPosts / ITEMS_PER_PAGE);

    return NextResponse.json({
      posts: posts.map(post => ({
        id: post.id,
        content: post.content,
        imageUrl: post.imageUrl,
        authorName: post.author.name,
        likes: post.likes,
        createdAt: post.createdAt,
      })),
      pagination: {
        currentPage: page,
        totalPages,
        hasMore: page < totalPages,
      },
    });

  } catch (error) {
    console.error('Fetch posts error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}