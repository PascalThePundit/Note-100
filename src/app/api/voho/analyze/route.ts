import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { analyzePastQuestions } from '@/lib/questionAnalysis';
import { checkUserAIAccess } from '@/lib/voho';
import { AIError } from '@/types/errors';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Only allow admins and course reps to trigger analysis
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (!user || (user.role !== 'COURSEREP' && user.role !== 'DEVELOPER')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const { courseCode } = await req.json();

    if (!courseCode) {
      return NextResponse.json(
        { error: 'Course code is required' },
        { status: 400 }
      );
    }

    const predictions = await analyzePastQuestions(courseCode);

    return NextResponse.json({ success: true, predictions });

  } catch (error) {
    if (error instanceof AIError) {
      return NextResponse.json(
        { error: error.message, type: error.type },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}