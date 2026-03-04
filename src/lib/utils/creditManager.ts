import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export type AITaskType = 'chat' | 'analysis' | 'prediction';

const CREDIT_COSTS = {
  chat: 1,
  analysis: 5,
  prediction: 5,
};

const UNLIMITED_ROLES = [
  Role.ADMIN,
  Role.COURSEREP,
  Role.FACULTYHEAD,
  Role.DEVELOPER,
];

export async function deductCredit(
  userId: string,
  taskType: AITaskType
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      subscriptionType: true,
      aiCredits: true,
      subscriptionEnd: true,
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Skip deduction for privileged roles
  if (UNLIMITED_ROLES.includes(user.role as Role)) {
    return;
  }

  // Check subscription status for students
  if (user.role === Role.STUDENT) {
    if (user.subscriptionType !== 'prime') {
      throw new Error('Upgrade to Note 100 Prime to use Voho.');
    }

    if (user.subscriptionEnd && user.subscriptionEnd < new Date()) {
      throw new Error('Your subscription has expired. Please renew your plan.');
    }

    const creditCost = CREDIT_COSTS[taskType];
    if (user.aiCredits < creditCost) {
      throw new Error('You\'ve run out of AI credits. Please renew your plan.');
    }

    // Deduct credits and log usage
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { aiCredits: { decrement: creditCost } },
      }),
      prisma.aIUsage.create({
        data: {
          userId,
          taskType,
          creditsUsed: creditCost,
          prompt: '', // To be filled by the caller
          model: '', // To be filled by the caller
        },
      }),
    ]);
  }
}

export async function addCredits(
  userId: string,
  amount: number
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { aiCredits: { increment: amount } },
  });
}

export async function refillCredits(
  userId: string
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { aiCredits: 3000 }, // Reset to semester allowance
  });
}

export async function getUserCredits(
  userId: string
): Promise<{ credits: number | 'unlimited'; subscription: string | null }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      aiCredits: true,
      subscriptionType: true,
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  return {
    credits: UNLIMITED_ROLES.includes(user.role as Role) ? 'unlimited' : user.aiCredits,
    subscription: user.subscriptionType,
  };
}
