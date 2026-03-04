import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { addDays } from 'date-fns';

export async function GET() {
  try {
    const [
      activePrimeCount,
      activeBasicCount,
      upcomingExpirations,
      totalRevenue,
    ] = await Promise.all([
      // Count active Prime users
      prisma.user.count({
        where: {
          subscriptionType: 'prime',
          subscriptionEnd: { gt: new Date() },
        },
      }),
      
      // Count active Basic users
      prisma.user.count({
        where: {
          subscriptionType: 'basic',
          subscriptionEnd: { gt: new Date() },
        },
      }),
      
      // Get users expiring in next 7 days
      prisma.user.findMany({
        where: {
          subscriptionEnd: {
            gte: new Date(),
            lte: addDays(new Date(), 7),
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          subscriptionType: true,
          subscriptionEnd: true,
        },
      }),
      
      // Calculate total revenue
      prisma.payment.aggregate({
        where: {
          status: 'SUCCESS',
          createdAt: {
            gte: new Date(new Date().setDate(1)), // First day of current month
          },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    return NextResponse.json({
      subscriptions: {
        prime: activePrimeCount,
        basic: activeBasicCount,
      },
      upcomingExpirations,
      revenue: {
        currentMonth: totalRevenue._sum.amount || 0,
      },
    });
  } catch (error) {
    console.error('Subscription analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription analytics' },
      { status: 500 }
    );
  }
}