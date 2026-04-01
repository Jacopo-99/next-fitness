import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import styles from "../../list.module.css";

export default async function ViewGroupPage({ params }: { params: Promise<{ group: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  });

  if (!user) {
    redirect("/");
  }

  const { group } = await params;
  
  // group comes as "lower_back", we want to convert it back or fuzzy search
  const decodedGroup = group.replace(/_/g, ' ');

  const exercises = await prisma.exercise.findMany({
    where: {
      userId: user.id,
      muscleGroups: {
        some: {
          muscleGroup: {
            name: {
              contains: decodedGroup,
            }
          }
        }
      }
    },
    include: {
      muscleGroups: { include: { muscleGroup: true } },
      equipments: { include: { equipment: true } },
      types: { include: { type: true } }
    }
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>{decodedGroup.toUpperCase()} Exercises</h1>
        <Link href="/exercises" className={styles.backBtn}>Back to Library</Link>
      </header>

      {exercises.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No exercises found for this muscle group.</p>
          <Link href="/exercises/add" className={styles.addBtn}>Create One</Link>
        </div>
      ) : (
        <div className={styles.list}>
          {exercises.map(ex => (
            <Link href={`/exercises/${ex.id}`} key={ex.id} className={styles.card}>
              {ex.imageUrl && (
                <div className={styles.cardImage}>
                  <Image src={ex.imageUrl} alt={ex.name} fill style={{ objectFit: 'cover' }} />
                </div>
              )}
              <h3>{ex.name}</h3>
              <div className={styles.tags}>
                {ex.types.map(t => (
                  <span key={t.typeId} className={styles.tag}>{t.type.name}</span>
                ))}
                {ex.complexity && <span className={styles.tag}>{ex.complexity}</span>}
              </div>
              <div className={styles.equipments}>
                {ex.equipments.map(eq => (
                  <span key={eq.equipmentId} className={styles.eqTag}>
                    {eq.equipment.name}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
