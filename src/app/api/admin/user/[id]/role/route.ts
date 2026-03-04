import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { role } = await req.json();
  await prisma.user.update({ where: { id: params.id }, data: { role } });
  await prisma.adminAction.create({ data: { adminId: 'admin', targetId: params.id, action: `role_change:${role}` } });
  return NextResponse.json({ success: true });
}
