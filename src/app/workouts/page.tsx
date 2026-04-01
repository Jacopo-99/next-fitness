import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import styles from "./workouts.module.css";

export default async function WorkoutsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  });

  if (!user) redirect("/");

  const workouts = await prisma.workout.findMany({
    where: { userId: user.id },
    include: { 
      items: true,
      zones: {
        include: { items: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>My Workouts</h1>
        <div className={styles.actions}>
          <Link href="/workouts/new" className={styles.createBtn}>+ New Sequence</Link>
          <Link href="/profile" className={styles.backBtn}>Back to Profile</Link>
        </div>
      </header>

      {workouts.length === 0 ? (
        <div className={styles.emptyState}>
          <p>You haven't designed any workout sequences yet.</p>
          <Link href="/workouts/new" className={styles.createBtn}>Build Your First Workout</Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {workouts.map(wk => {
            let exerciseCount = 0;
            let restCount = 0;
            let totalSmartDuration = 0;

            if (wk.structure === 'ZONE') {
              wk.zones.forEach(zone => {
                const zoneExercises = zone.items.filter(i => i.itemType === 'EXERCISE').length;
                const zoneRests = zone.items.filter(i => i.itemType === 'REST').length;
                const zoneDuration = zone.items.reduce((t, i) => t + (i.durationSeconds || 0), 0);
                
                exerciseCount += zoneExercises * zone.repeatCount;
                restCount += zoneRests * zone.repeatCount;
                totalSmartDuration += (zoneDuration * zone.repeatCount) + zone.restAfterZoneSeconds;
              });
            } else {
              exerciseCount = wk.items.filter(i => i.itemType === 'EXERCISE').length;
              restCount = wk.items.filter(i => i.itemType === 'REST').length;
              totalSmartDuration = wk.items.reduce((t, i) => t + (i.durationSeconds || 0), 0);
            }
            
            const displayDuration = wk.manualDurationSeconds || totalSmartDuration;
            const formatDuration = (seconds: number) => {
              if (seconds === 0) return "not set";
              const m = Math.floor(seconds / 60);
              const s = seconds % 60;
              return m > 0 ? `${m}m ${s}s` : `${s}s`;
            };

            return (
              <Link href={`/workouts/${wk.id}`} key={wk.id} className={styles.card} style={{ textDecoration: 'none' }}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardIdentity}>
                    <h2>{wk.name}</h2>
                    {wk.structure === 'ZONE' && <span className={styles.structureType}>ZONE SEQUENCE</span>}
                  </div>
                </div>
                <div className={styles.stats}>
                  {wk.structure === 'ZONE' ? (
                    <>
                      <p>📂 {wk.zones.length} Sections</p>
                      <p>🏋️ {exerciseCount} Total Exercises</p>
                    </>
                  ) : (
                    <p>🏋️ {exerciseCount} Exercises</p>
                  )}
                  <p>⏱️ {restCount} rests</p>
                  <p>⏳ duration: {formatDuration(displayDuration)}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
