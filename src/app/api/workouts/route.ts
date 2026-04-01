import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession, authOptions } from "@/lib/authMock";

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
    const { name, manualDurationSeconds, structure, items, zones } = data;

    if (!name || (structure === 'CLASSIC' && (!items || !Array.isArray(items))) || (structure === 'ZONE' && (!zones || !Array.isArray(zones)))) {
      return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
    }

    const workoutData: any = {
      userId: user.id,
      name,
      manualDurationSeconds,
      structure: structure || 'CLASSIC',
    };

    if (structure === 'ZONE') {
      workoutData.zones = {
        create: zones.map((z: any, zIndex: number) => ({
          name: z.name,
          orderIndex: zIndex,
          repeatCount: z.repeatCount || 1,
          restAfterZoneSeconds: z.restAfterZoneSeconds || 0,
          items: {
            create: z.items.map((i: any, iIndex: number) => ({
              orderIndex: iIndex,
              itemType: i.itemType,
              exerciseId: i.exerciseId || null,
              description: i.description || null,
              sets: i.sets || null,
              reps: i.reps || null,
              durationSeconds: i.durationSeconds || null,
              breathType: i.breathType || null
            }))
          }
        }))
      };
    } else {
      workoutData.items = {
        create: items.map((i: any, index: number) => ({
          orderIndex: index,
          itemType: i.itemType,
          exerciseId: i.exerciseId || null,
          description: i.description || null,
          sets: i.sets || null,
          reps: i.reps || null,
          durationSeconds: i.durationSeconds || null,
          breathType: i.breathType || null
        }))
      };
    }

    const workout = await prisma.workout.create({
      data: workoutData
    });

    return NextResponse.json(workout, { status: 201 });
  } catch (error) {
    console.error("Failed to create workout:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
