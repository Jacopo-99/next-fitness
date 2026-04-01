const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const MUSCLE_GROUPS = [
  'Abductors', 'Abs', 'Adductors', 'Biceps', 'Calves', 'Chest', 'Forearms',
  'Glutes', 'Hamstrings', 'Lats', 'Lower Back', 'Obliques', 'Quads',
  'Shoulders', 'Traps', 'Triceps', 'Upper Back'
];

const EQUIPMENTS = [
  'Barbell', 'Dumbbell', 'Kettlebell', 'Machine', 'Bodyweight', 'Bands', 'Cables'
];

const TYPES = [
  'Strength', 'Hypertrophy', 'Endurance', 'Power', 'Mobility', 'Cardio'
];

async function main() {
  console.log('Seeding muscle groups...');
  for (const name of MUSCLE_GROUPS) {
    await prisma.muscleGroup.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  console.log('Seeding equipments...');
  for (const name of EQUIPMENTS) {
    await prisma.equipment.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  console.log('Seeding exercise types...');
  for (const name of TYPES) {
    await prisma.exerciseType.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }
  
  // Create mock user if it doesn't exist
  await prisma.user.upsert({
    where: { email: 'jacopo.loprete.99@gmail.com' },
    update: {},
    create: {
      id: 'mock-user-id',
      email: 'jacopo.loprete.99@gmail.com',
    }
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
