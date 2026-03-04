import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { title, organizerId, faculty, department, startTime, endTime } = await req.json();

  // Verify organizer permissions (course rep or faculty head)
  const organizer = await prisma.user.findUnique({ where: { id: organizerId } });
  if (!organizer || (organizer.role !== 'COURSEREP' && organizer.role !== 'FACULTYHEAD' && organizer.role !== 'DEVELOPER')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const event = await prisma.anonymousNight.create({
    data: {
      title,
      organizerId,
      faculty,
      department,
      startTime: startTime ? new Date(startTime) : undefined,
      endTime: endTime ? new Date(endTime) : undefined,
    },
  });

  return NextResponse.json(event);
}
