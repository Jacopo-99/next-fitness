import Link from "next/link";
import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import styles from "./page.module.css";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/profile");
  }

  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <div className={styles.badge}>Next Generation Fitness</div>
        <h1 className={styles.title}>
          The <span className={styles.highlight}>Sequence</span> Architect
        </h1>
        <p className={styles.subtitle}>
          Design professional workout sequences with precision. Manage your personal database of 
          exercises and workouts in one high-performance interface.
        </p>
        <div className={styles.actions}>
          <Link href="/profile" className={styles.getStartedBtn}>
            Enter the Architect
          </Link>
        </div>
      </div>
      
      <div className={styles.features}>
        <div className={styles.featureCard}>
          <h3>Architectural Precision</h3>
          <p>Build complex Zone-based workouts with repeats and smart rest periods.</p>
        </div>
        <div className={styles.featureCard}>
          <h3>Discovery Engine</h3>
          <p>Filter exercises by muscle group and equipment in real-time.</p>
        </div>
        <div className={styles.featureCard}>
          <h3>Personal Database</h3>
          <p>Your data is isolated and secure. Only you access your personal sequences.</p>
        </div>
      </div>
    </main>
  );
}
