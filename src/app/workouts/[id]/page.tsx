import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import styles from "./workout.module.css";

export default async function WorkoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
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
        orderBy: { orderIndex: 'asc' },
        include: { exercise: true }
      },
      zones: {
        orderBy: { orderIndex: 'asc' },
        include: {
          items: {
            orderBy: { orderIndex: 'asc' },
            include: { exercise: true }
          }
        }
      }
    }
  });

  if (!workout) return <div>Workout not found.</div>;

  const renderWorkoutItem = (item: any) => (
    <div key={item.id} className={item.itemType === 'EXERCISE' ? styles.exerciseCard : styles.restCard}>
      {item.itemType === 'EXERCISE' ? (
        <div className={styles.exerciseContent}>
          <div className={styles.mainInfo}>
            <div className={styles.imageWrapper}>
              {item.exercise?.imageUrl ? (
                <Image src={item.exercise.imageUrl} alt={item.exercise.name} fill style={{ objectFit: 'cover' }} />
              ) : (
                <div className={styles.placeholder}>💪</div>
              )}
            </div>
            <div className={styles.exerciseDetails}>
              {item.exercise ? (
                <Link href={`/exercises/${item.exercise.id}`}>
                  <h2>{item.exercise.name}</h2>
                </Link>
              ) : (
                <h2 className={styles.missingExercise}>Exercise Deleted</h2>
              )}
              <div className={styles.params}>
                {item.sets ? <span>{item.sets} sets</span> : null}
                {item.breathType ? <span>{item.breathType}</span> : (item.reps ? <span>{item.reps} reps</span> : null)}
                {item.durationSeconds ? <span>{item.durationSeconds}s duration</span> : null}
              </div>
            </div>
          </div>
          {item.description && (
            <div className={styles.itemDescription}>
              <p>{item.description}</p>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.restContent}>
          <span>⏱️ REST for {item.durationSeconds || 60} seconds</span>
          {item.description && <p className={styles.restDescription}>{item.description}</p>}
        </div>
      )}
    </div>
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <h1>{workout.name}</h1>
          <div className={styles.headerActions}>
            <Link href={`/workouts/${workout.id}/edit`} className={styles.editBtn}>Edit Sequence</Link>
            <Link href="/workouts" className={styles.backBtn}>Back</Link>
          </div>
        </div>
      </header>

      <div className={styles.sequenceContainer}>
        {workout.structure === 'CLASSIC' ? (
          <div className={styles.sequenceList}>
            {workout.items.map(renderWorkoutItem)}
          </div>
        ) : (
          <div className={styles.zonesList}>
            {workout.zones.map((zone) => (
              <div key={zone.id} className={styles.zoneSection}>
                <div className={styles.zoneHeader}>
                  <h3>{zone.name} <span className={styles.repeatCount}>x{zone.repeatCount}</span></h3>
                </div>
                <div className={styles.zoneItems}>
                  {zone.items.map(renderWorkoutItem)}
                </div>
                {zone.restAfterZoneSeconds > 0 && (
                  <div className={styles.zoneRest}>
                    <span>⏱️ Zone Rest: {zone.restAfterZoneSeconds}s</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
