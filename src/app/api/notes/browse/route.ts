import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/helpers/authUtils';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { user } = await verifyAuth(token);

    // Get approved notes, filtered by user's faculty/department if not admin
    let where: any = { approved: true };

    if (user.role !== 'DEVELOPER') {
      // Students can see notes from their faculty/department
      where.OR = [
        { faculty: user.faculty },
        { department: user.department }
      ];
    }

    const notes = await prisma.note.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error('Failed to fetch notes:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}