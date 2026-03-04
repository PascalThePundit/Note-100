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

    // Scoping
    let userFilter = {};
    let noteFilter = {};
    let paymentFilter = {};
    if (user.role === 'faculty_head') {
      userFilter = { faculty: user.faculty };
      noteFilter = { faculty: user.faculty };
      paymentFilter = { faculty: user.faculty };
    } else if (user.role === 'course_rep') {
      userFilter = { department: user.department };
      noteFilter = { department: user.department };
      paymentFilter = { department: user.department };
    }

    const [userCount, noteCount, paymentSum, reportCount] = await Promise.all([
      prisma.user.count({ where: userFilter }),
      prisma.note.count({ where: noteFilter }),
      prisma.payment.aggregate({ _sum: { amount: true }, where: paymentFilter }),
      prisma.activityLog.count({ where: { action: { contains: 'report' }, ...noteFilter } }),
    ]);

    return NextResponse.json({
      users: userCount,
      notes: noteCount,
      revenue: paymentSum._sum.amount || 0,
      reports: reportCount,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}