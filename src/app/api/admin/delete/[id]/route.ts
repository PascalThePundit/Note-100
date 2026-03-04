import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const { type } = await req.json(); // type: "note" or "pastQuestion"

  if (type === "note") {
    await prisma.note.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } else if (type === "pastQuestion") {
    await prisma.pastQuestion.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
