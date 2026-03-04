import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getCachedAnalysis } from '@/lib/questionAnalysis';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if user has Prime access
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscriptionType: true }
    });

    if (!user || user.subscriptionType !== 'PRIME') {
      return NextResponse.json(
        {
          error: 'This feature requires a Prime subscription',
          upgradeUrl: '/pricing'
        },
        { status: 403 }
      );
    }

    // Get course code from query params
    const { searchParams } = new URL(req.url);
    const courseCode = searchParams.get('courseCode');

    if (!courseCode) {
      return NextResponse.json(
        { error: 'Course code is required' },
        { status: 400 }
      );
    }

    const predictions = await getCachedAnalysis(courseCode);

    return NextResponse.json({ success: true, predictions });

  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch predictions' },
      { status: 500 }
    );
  }
}