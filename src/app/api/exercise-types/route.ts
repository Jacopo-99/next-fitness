import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const exerciseTypes = await prisma.exerciseType.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(exerciseTypes);
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
