import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const muscleGroups = await prisma.muscleGroup.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(muscleGroups);
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
