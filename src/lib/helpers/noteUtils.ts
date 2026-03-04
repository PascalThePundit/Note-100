import { prisma } from "@/lib/prisma";
import { Note } from "@prisma/client";

interface CreateNoteInput {
  title: string;
  description?: string;
  courseCode: string;
  fileUrl: string;
  uploaderId: string;
}

/**
 * Create a new note in the database
 * @param input Note creation parameters
 * @returns Created note
 */
export async function createNote(input: CreateNoteInput): Promise<Note> {
  return await prisma.note.create({
    data: input,
  });
}

/**
 * Get notes for a specific course
 * @param courseCode The course code to filter by
 * @returns Array of notes
 */
export async function getNotesByCourse(courseCode: string): Promise<Note[]> {
  return await prisma.note.findMany({
    where: { courseCode },
    include: { uploader: true },
  });
}

/**
 * Get all notes uploaded by a specific user
 * @param uploaderId The ID of the uploader
 * @returns Array of notes
 */
export async function getNotesByUploader(uploaderId: string): Promise<Note[]> {
  return await prisma.note.findMany({
    where: { uploaderId },
    orderBy: { createdAt: "desc" },
  });
}