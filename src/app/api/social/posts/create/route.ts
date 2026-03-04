import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { storageService } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const content = formData.get('content') as string;
    const image = formData.get('image') as File;

    if (!content && !image) {
      return NextResponse.json(
        { error: 'Content or image is required' },
        { status: 400 }
      );
    }

    // Handle image upload
    let imageUrl;
    if (image) {
      const result = await storageService.uploadFile(image, image.name, session.user.id, {
        folder: 'social-posts',
        public: true,
      });
      imageUrl = result.url;
    }

    // Create post
    const post = await prisma.post.create({
      data: {
        content,
        imageUrl,
        authorId: session.user.id,
      },
      include: {
        author: {
          select: {
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      id: post.id,
      content: post.content,
      imageUrl: post.imageUrl,
      authorName: post.author.name,
      likes: post.likes,
      createdAt: post.createdAt,
    });

  } catch (error) {
    console.error('Create post error:', error);
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}

