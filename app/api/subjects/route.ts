import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { z } from "zod";

const subjectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  color: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const { name, color } = subjectSchema.parse(body);

    const subject = await prisma.subject.create({
      data: {
        name,
        color: color || "#06b6d4",
        userId,
      },
    });

    return NextResponse.json(subject);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const subjects = await prisma.subject.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        tasks: true,
      }
    });

    return NextResponse.json(subjects);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
