import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditWorkoutForm from "./EditWorkout";

export default async function EditWorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/");

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) redirect("/");

  const { id } = await params;

  const workout = await prisma.workout.findUnique({
    where: { id, userId: user.id },
    include: {
      items: {
        where: { zoneId: null },
        orderBy: { orderIndex: 'asc' }
      },
      zones: {
        include: {
          items: {
            orderBy: { orderIndex: 'asc' }
          }
        }
      }
    }
  });

  if (!workout) return <div>Workout not found.</div>;

  return <EditWorkoutForm initialData={workout} workoutId={id} />;
}
