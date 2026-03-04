import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Role } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getToken } from 'next-auth/jwt';

const UNLIMITED_ROLES = [
  Role.ADMIN,
  Role.COURSEREP,
  Role.FACULTYHEAD,
  Role.DEVELOPER,
];

export async function aiMiddleware(req: NextRequest) {
  try {
    const token = await getToken({ req });
    
    if (!token?.sub) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: token.sub },
      select: {
        role: true,
        subscriptionType: true,
        subscriptionEnd: true,
        aiCredits: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Allow unlimited access for privileged roles
    if (UNLIMITED_ROLES.includes(user.role as Role)) {
      return NextResponse.next();
    }

    // Check subscription for students
    if (user.role === Role.STUDENT) {
      if (user.subscriptionType !== 'prime') {
        return NextResponse.json(
          { error: 'Upgrade to Note 100 Prime to use Voho.' },
          { status: 403 }
        );
      }

      if (user.subscriptionEnd && user.subscriptionEnd < new Date()) {
        return NextResponse.json(
          { error: 'Your subscription has expired. Please renew your plan.' },
          { status: 403 }
        );
      }

      if (user.aiCredits <= 0) {
        return NextResponse.json(
          { error: 'You\'ve run out of AI credits. Please renew your plan.' },
          { status: 403 }
        );
      }
    }

    return NextResponse.next();
  } catch (error) {
    console.error('AI middleware error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export const config = {
  matcher: '/api/ai/:path*',
};