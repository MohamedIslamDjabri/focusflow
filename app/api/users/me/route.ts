import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return new NextResponse("Unauthorized", { status: 401 });
    return NextResponse.json(user);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return new NextResponse("Unauthorized", { status: 401 });
    
    const body = await req.json();
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        studyGoals: body.studyGoals !== undefined ? body.studyGoals : undefined,
        theme: body.theme !== undefined ? body.theme : undefined,
        quickNotes: body.quickNotes !== undefined ? body.quickNotes : undefined,
      }
    });
    
    return NextResponse.json(updatedUser);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
