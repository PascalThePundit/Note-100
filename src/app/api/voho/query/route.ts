import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { generateVohoResponse } from '@/lib/voho';
import { AIError, AIErrorType } from '@/types/errors';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const response = await generateVohoResponse(prompt, session.user.id);
    return response;

  } catch (error) {
    if (error instanceof AIError) {
      switch (error.type) {
        case AIErrorType.SUBSCRIPTION_REQUIRED:
          return NextResponse.json(
            {
              error: error.message,
              type: error.type,
              upgradeUrl: '/pricing'
            },
            { status: 403 }
          );
        case AIErrorType.RATE_LIMIT:
          return NextResponse.json(
            { error: error.message, type: error.type },
            { status: 429 }
          );
        default:
          return NextResponse.json(
            { error: error.message, type: error.type },
            { status: 500 }
          );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}