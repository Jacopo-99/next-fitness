import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession, authOptions } from "@/lib/authMock";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const exercises = await prisma.exercise.findMany({
      where: { userId: user.id },
      include: {
        muscleGroups: { include: { muscleGroup: true } },
        equipments: { include: { equipment: true } },
        types: { include: { type: true } }
      }
    });

    return NextResponse.json(exercises, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch exercises:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const data = await req.json();
    const { name, description, imageUrl, complexity, link, position, muscleGroups, equipments, types } = data;

    if (!name) return NextResponse.json({ message: "Name is required" }, { status: 400 });

    // Ensure muscle groups exist
    for (const mg of muscleGroups) {
      await prisma.muscleGroup.upsert({
        where: { name: mg },
        update: {},
        create: { name: mg }
      });
    }

    // Ensure equipments exist
    for (const eq of equipments) {
      await prisma.equipment.upsert({
        where: { name: eq },
        update: {},
        create: { name: eq }
      });
    }

    // Create the exercise
    const exercise = await prisma.exercise.create({
      data: {
        userId: user.id,
        name,
        description,
        imageUrl,
        complexity,
        link,
        position,
        muscleGroups: {
          create: muscleGroups.map((mg: string) => ({
            muscleGroup: { connect: { name: mg } }
          }))
        },
        equipments: {
          create: equipments.map((eq: string) => ({
            equipment: { connect: { name: eq } }
          }))
        },
        types: {
          create: types.map((t: string) => ({
            type: { connect: { name: t } }
          }))
        }
      }
    });

    return NextResponse.json(exercise, { status: 201 });
  } catch (error) {
    console.error("Failed to create exercise:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
