import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { revokeAllSessions } from '@/lib/helpers/authUtils';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await revokeAllSessions(session.user.id);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Revoke all sessions error:', error);
    return NextResponse.json(
      { error: 'Failed to revoke all sessions' },
      { status: 500 }
    );
  }
}