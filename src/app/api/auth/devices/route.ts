import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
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

    const userId = session.user.id;
    const currentDeviceId = req.headers.get('x-device-id');

    const sessions = await prisma.session.findMany({
      where: {
        userId,
        isValid: true,
        expiresAt: { gt: new Date() },
      },
      orderBy: {
        lastActivity: 'desc',
      },
    });

    return NextResponse.json({
      devices: sessions.map(session => ({
        id: session.id,
        deviceId: session.deviceId,
        deviceInfo: session.deviceInfo,
        lastActivity: session.lastActivity,
        isCurrentDevice: session.deviceId === currentDeviceId,
      })),
    });

  } catch (error) {
    console.error('Fetch devices error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch devices' },
      { status: 500 }
    );
  }
}