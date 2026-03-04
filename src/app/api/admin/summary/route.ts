import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const users = await prisma.user.count();
  const primeUsers = await prisma.user.count({ where: { subscriptionType: 'prime' } });
  const totalRevenue = await prisma.payment.aggregate({ _sum: { amount: true } });

  return NextResponse.json({
    users,
    primeUsers,
    totalRevenue: totalRevenue._sum.amount || 0,
  });
}
