import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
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

    const { deviceId } = await req.json();
    const currentDeviceId = req.headers.get('x-device-id');

    // Don't allow revoking current device
    if (deviceId === currentDeviceId) {
      return NextResponse.json(
        { error: 'Cannot revoke current device' },
        { status: 400 }
      );
    }

    await prisma.session.updateMany({
      where: {
        userId: session.user.id,
        deviceId,
      },
      data: {
        isValid: false,
      },
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Revoke device error:', error);
    return NextResponse.json(
      { error: 'Failed to revoke device' },
      { status: 500 }
    );
  }
}