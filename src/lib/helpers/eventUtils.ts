import { prisma } from "@/lib/prisma";
import { Event, Message } from "@prisma/client";

interface CreateEventInput {
  title: string;
  description?: string;
  organizerId: string;
  department?: string;
  faculty?: string;
  isAnonymous?: boolean;
}

interface CreateMessageInput {
  content: string;
  senderId?: string;
  eventId: string;
  isAnonymous?: boolean;
}

/**
 * Create a new event
 * @param input Event creation parameters
 * @returns Created event
 */
export async function createEvent(input: CreateEventInput): Promise<Event> {
  return await prisma.event.create({
    data: input,
  });
}

/**
 * Add a message to an event
 * @param input Message creation parameters
 * @returns Created message
 */
export async function addEventMessage(input: CreateMessageInput): Promise<Message> {
  return await prisma.message.create({
    data: input,
  });
}

/**
 * Get all messages for an event
 * @param eventId The event's ID
 * @returns Array of messages with sender info
 */
export async function getEventMessages(eventId: string): Promise<Message[]> {
  return await prisma.message.findMany({
    where: { eventId },
    include: { sender: true },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Get events for a department or faculty
 * @param params Filter parameters
 * @returns Array of events
 */
export async function getEvents(params: {
  department?: string;
  faculty?: string;
}): Promise<Event[]> {
  return await prisma.event.findMany({
    where: params,
    include: { organizer: true },
    orderBy: { createdAt: "desc" },
  });
}