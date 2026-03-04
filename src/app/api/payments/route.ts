import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/helpers/authUtils';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { user } = await verifyAuth(token);
    if (!['admin', 'faculty_head', 'course_rep'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    let where = {};
    if (user.role === 'faculty_head') where = { faculty: user.faculty };
    if (user.role === 'course_rep') where = { department: user.department };
    const payments = await prisma.payment.findMany({ where });
    return NextResponse.json({ payments });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}