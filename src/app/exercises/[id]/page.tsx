import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import styles from "./exercise.module.css";
import ExerciseActions from "./ExerciseActions";

export default async function ExerciseDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>{exercise.name}</h1>
          <ExerciseActions exerciseId={exercise.id} />
        </div>
        <Link href="/exercises" className={styles.backBtn}>Back to Library</Link>
      </header>

      <div className={styles.content}>
        {exercise.imageUrl && (
          <div className={styles.imageContainer}>
            <Image src={exercise.imageUrl} alt={exercise.name} fill style={{ objectFit: 'cover' }} />
          </div>
        )}
        
        <div className={styles.details}>
          {exercise.description && (
            <div className={styles.section}>
              <h2>Description</h2>
              <p>{exercise.description}</p>
            </div>
          )}

          <div className={styles.section}>
            <h2>Parameters</h2>
            <div className={styles.parametersGrid}>
              <div className={styles.paramItem}>
                <span>Complexity</span>
                <strong>{exercise.complexity || 'N/A'}</strong>
              </div>
              <div className={styles.paramItem}>
                <span>Position</span>
                <strong>{exercise.position || 'N/A'}</strong>
              </div>
            </div>
          </div>

          {exercise.link && (
            <div className={styles.section}>
              <h2>Reference</h2>
              <a href={exercise.link} target="_blank" rel="noopener noreferrer" className={styles.linkBtn}>
                Open External Link
              </a>
            </div>
          )}

          <div className={styles.section}>
            <h2>Type</h2>
            <div className={styles.tags}>
              {exercise.types.map(t => (
                <span key={t.typeId} className={styles.typeTag}>{t.type.name}</span>
              ))}
              {exercise.types.length === 0 && <span>N/A</span>}
            </div>
          </div>

          <div className={styles.section}>
            <h2>Muscles Targeted</h2>
            <div className={styles.tags}>
              {exercise.muscleGroups.map(mg => (
                <span key={mg.muscleGroupId} className={styles.tag}>{mg.muscleGroup.name}</span>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h2>Equipment Required</h2>
            <div className={styles.tags}>
              {exercise.equipments.map(eq => (
                <span key={eq.equipmentId} className={styles.eqTag}>{eq.equipment.name}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
