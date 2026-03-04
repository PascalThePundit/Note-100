import { createNote } from "@/lib/helpers/noteUtils";
import { NextResponse } from "next/server";
import { getSession } from "next-auth/react";
import { canUploadNotes } from "@/lib/roleUtils";

export async function POST(req: Request) {
  try {
    // Get the user session
    const session = await getSession({ req });
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user has permission to upload notes
    if (!canUploadNotes(session.user.role)) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const note = await createNote({
      ...body,
      uploaderId: session.user.id,
    });

    return NextResponse.json({ success: true, note });
  } catch (error) {
    console.error("Error uploading note:", error);
    return NextResponse.json(
      { error: "Failed to upload note" },
      { status: 500 }
    );
  }
}