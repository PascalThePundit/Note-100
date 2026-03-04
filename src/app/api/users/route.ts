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
    const users = await prisma.user.findMany({ where });
    return NextResponse.json({ users });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { user } = await verifyAuth(token);
    if (user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { id, role } = await req.json();
    const updated = await prisma.user.update({ where: { id }, data: { role } });
    // Log activity
    await prisma.activityLog.create({ data: { userId: user.id, action: `Changed role to ${role}`, target: id } });
    return NextResponse.json({ user: updated });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update user role' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { user } = await verifyAuth(token);
    if (user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { id } = await req.json();
    await prisma.user.delete({ where: { id } });
    await prisma.activityLog.create({ data: { userId: user.id, action: 'Deleted user', target: id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}