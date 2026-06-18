import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const noteSchema = z.object({
  content: z.string().min(1),
  subjectId: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const { content, subjectId } = noteSchema.parse(body);

    const note = await prisma.note.create({
      data: {
        content,
        subjectId: subjectId || null,
        userId,
      },
    });

    return NextResponse.json(note);
  } catch (error) {
    console.error("[NOTES_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");

    let whereClause: any = { userId };
    
    if (search) {
      whereClause.content = {
        contains: search,
        mode: "insensitive",
      };
    }

    const notes = await prisma.note.findMany({
      where: whereClause,
      include: {
        subject: true
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error("[NOTES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
