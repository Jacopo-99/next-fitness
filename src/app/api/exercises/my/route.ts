import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession, authOptions } from "@/lib/authMock";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const exercises = await prisma.exercise.findMany({
      where: { userId: user.id },
      select: { id: true, name: true },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(exercises, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch exercises:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
