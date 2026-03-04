import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/helpers/authUtils';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { user } = await verifyAuth(token);

    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        faculty: true,
        subscriptionType: true,
        subscriptionEnd: true,
        aiCredits: true,
        deviceId: true,
        deviceLocked: true,
      },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { user } = await verifyAuth(token);
    const body = await req.json();

    const { name, department, faculty } = body;

    const updatedProfile = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(name && { name }),
        ...(department && { department }),
        ...(faculty && { faculty }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        faculty: true,
        subscriptionType: true,
        subscriptionEnd: true,
        aiCredits: true,
        deviceId: true,
        deviceLocked: true,
      },
    });

    return NextResponse.json({ profile: updatedProfile });
  } catch (error) {
    console.error('Failed to update profile:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}