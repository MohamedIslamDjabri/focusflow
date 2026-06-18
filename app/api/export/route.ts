import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const [tasks, sessions, user, subjects] = await Promise.all([
      prisma.task.findMany({ where: { userId } }),
      prisma.studySession.findMany({ where: { userId } }),
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.subject.findMany({ where: { userId } }),
    ]);

    const data = {
      user,
      tasks,
      sessions,
      subjects,
      exportedAt: new Date().toISOString(),
    };

    return NextResponse.json(data);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
