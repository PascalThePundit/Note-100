import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const { type } = await req.json(); // type: "note" or "pastQuestion"

  if (type === "note") {
    const note = await prisma.note.update({
      where: { id },
      data: { approved: true },
    });
    return NextResponse.json(note);
  } else if (type === "pastQuestion") {
    const pq = await prisma.pastQuestion.update({
      where: { id },
      data: { approved: true },
    });
    return NextResponse.json(pq);
  }
  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
