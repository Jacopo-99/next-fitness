import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditExerciseForm from "./EditForm";

export default async function EditExercisePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/");

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) redirect("/");

  const { id } = await params;

  const exercise = await prisma.exercise.findUnique({
    where: { id, userId: user.id },
    include: {
      muscleGroups: { include: { muscleGroup: true } },
      equipments: { include: { equipment: true } },
      types: { include: { type: true } }
    }
  });

  if (!exercise) return <div>Exercise not found.</div>;

  return <EditExerciseForm initialData={exercise} exerciseId={id} />;
}
