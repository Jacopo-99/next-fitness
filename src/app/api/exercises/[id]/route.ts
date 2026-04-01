import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession, authOptions } from "@/lib/authMock";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const { id } = await params;
    const data = await req.json();
    const { name, description, imageUrl, complexity, link, position, muscleGroups, equipments, types } = data;

    if (!name) return NextResponse.json({ message: "Name is required" }, { status: 400 });

    const existing = await prisma.exercise.findFirst({ where: { id, userId: user.id } });
    if (!existing) return NextResponse.json({ message: "Exercise not found" }, { status: 404 });

    for (const mg of muscleGroups) {
      await prisma.muscleGroup.upsert({ where: { name: mg }, update: {}, create: { name: mg } });
    }
    for (const eq of equipments) {
      await prisma.equipment.upsert({ where: { name: eq }, update: {}, create: { name: eq } });
    }

    const exercise = await prisma.exercise.update({
      where: { id },
      data: {
        name,
        description,
        imageUrl,
        complexity,
        link,
        position,
        muscleGroups: {
          deleteMany: {},
          create: muscleGroups.map((mg: string) => ({ muscleGroup: { connect: { name: mg } } }))
        },
        equipments: {
          deleteMany: {},
          create: equipments.map((eq: string) => ({ equipment: { connect: { name: eq } } }))
        },
        types: {
          deleteMany: {},
          create: types.map((t: string) => ({ type: { connect: { name: t } } }))
        }
      }
    });

    return NextResponse.json(exercise, { status: 200 });
  } catch (error) {
    console.error("Failed to update exercise:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const { id } = await params;

    const existing = await prisma.exercise.findFirst({ where: { id, userId: user.id } });
    if (!existing) return NextResponse.json({ message: "Exercise not found" }, { status: 404 });

    await prisma.exercise.delete({ where: { id } });

    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Failed to delete exercise:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
