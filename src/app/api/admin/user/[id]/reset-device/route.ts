import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  await prisma.user.update({ where: { id: params.id }, data: { deviceId: null, deviceLocked: false } });
  await prisma.adminAction.create({ data: { adminId: 'admin', targetId: params.id, action: 'reset_device' } });
  return NextResponse.json({ success: true });
}
