import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const muscleGroups = [
    'Chest', 'Back', 'Biceps', 'Triceps', 'Shoulders', 'Abs', 'Quads', 'Hamstrings', 'Calves', 'Glutes', 'Full Body'
  ];

  const equipments = [
    'Barbell', 'Dumbbell', 'Kettlebell', 'Resistance Band', 'Bodyweight', 'Cable', 'Machine', 'Bench', 'Pull-up Bar'
  ];

  const exerciseTypes = [
    'Strength', 'Cardio', 'Stretch', 'Warm up', 'Power', 'Endurance', 'Mobility'
  ];

  console.log('Seeding Muscle Groups...');
  for (const name of muscleGroups) {
    await prisma.muscleGroup.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log('Seeding Equipments...');
  for (const name of equipments) {
    await prisma.equipment.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log('Seeding Exercise Types...');
  for (const name of exerciseTypes) {
    await prisma.exerciseType.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
