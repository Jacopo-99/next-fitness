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
    const { name, manualDurationSeconds, structure, items, zones } = data;

    if (!name || (structure === 'CLASSIC' && (!items || !Array.isArray(items))) || (structure === 'ZONE' && (!zones || !Array.isArray(zones)))) {
      return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
    }

    const existing = await prisma.workout.findFirst({ where: { id, userId: user.id } });
    if (!existing) return NextResponse.json({ message: "Workout not found" }, { status: 404 });

    const updateData: any = {
      name,
      manualDurationSeconds,
      structure: structure || 'CLASSIC',
    };

    if (structure === 'ZONE') {
      updateData.items = { deleteMany: {} }; // Clear classic items
      updateData.zones = {
        deleteMany: {},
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
      updateData.zones = { deleteMany: {} }; // Clear zones
      updateData.items = {
        deleteMany: {},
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

    const workout = await prisma.workout.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json(workout, { status: 200 });
  } catch (error) {
    console.error("Failed to update workout:", error);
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

    const existing = await prisma.workout.findFirst({ where: { id, userId: user.id } });
    if (!existing) return NextResponse.json({ message: "Workout not found" }, { status: 404 });

    await prisma.workout.delete({ where: { id } });

    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Failed to delete workout:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
