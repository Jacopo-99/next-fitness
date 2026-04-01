import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import styles from "./profile.module.css";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { exercises: true, workouts: true }
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1>My Profile</h1>
            <p>{user?.email} (Mock Mode)</p>
          </div>
        </div>
      </header>

      <div className={styles.grid}>
        <Link href="/exercises" className={styles.card}>
          <div className={styles.cardIcon}>🏋️</div>
          <h2>Exercise Library</h2>
          <p>{user?.exercises.length} Exercises saved</p>
        </Link>
        
        <Link href="/workouts" className={styles.card}>
          <div className={styles.cardIcon}>📋</div>
          <h2>Workout Architect</h2>
          <p>{user?.workouts.length} Workouts planned</p>
        </Link>
      </div>
    </div>
  );
}
