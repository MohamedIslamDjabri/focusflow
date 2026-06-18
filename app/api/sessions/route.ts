import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const sessionSchema = z.object({
  duration: z.number().min(1),
  subjectId: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const { duration, subjectId, notes } = sessionSchema.parse(body);

    const session = await prisma.studySession.create({
      data: {
        duration,
        subjectId,
        notes,
        userId,
      },
    });

    if (subjectId) {
      await prisma.subject.update({
        where: { id: subjectId },
        data: {
          progress: {
            increment: Math.min(10, duration / 10)
          }
        }
      });
    }

    return NextResponse.json(session);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const sessions = await prisma.studySession.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        subject: true,
      }
    });

    return NextResponse.json(sessions);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
