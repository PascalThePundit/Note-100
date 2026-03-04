import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const config = await prisma.aIConfig.findFirst({ where: { active: true } });
  return NextResponse.json(config);
}

export async function PATCH(req: Request) {
  const { model, temperature, maxTokens, updatedById } = await req.json();
  const config = await prisma.aIConfig.updateMany({
    where: { active: true },
    data: { model, temperature, maxTokens, updatedById },
  });
  return NextResponse.json(config);
}
