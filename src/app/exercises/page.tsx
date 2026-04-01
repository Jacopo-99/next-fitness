import { getServerSession, authOptions } from "@/lib/authMock";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import styles from "./exercises.module.css";

const MUSCLE_GROUPS = [
  'Abductors', 'Abs', 'Adductors', 'Biceps', 'Calves', 'Chest', 'Forearms',
  'Glutes', 'Hamstring', 'Hip Flexors', 'Lats', 'Lower Back',
  'Obliques', 'Quads', 'Shoulders', 'Traps', 'Triceps', 'Upper Back'
];

export default async function ExerciseLibraryPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/");
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Exercise Library</h1>
        <div className={styles.actions}>
          <Link href="/exercises/add" className={styles.addBtn}>
            + Transform Routine
          </Link>
          <Link href="/profile" className={styles.backBtn}>
            Back to Profile
          </Link>
        </div>
      </header>

      <section className={styles.filterSection}>
        <form className={styles.filterForm} action="/exercises/search">
          <div className={styles.inputGroup}>
            <label>Equipment</label>
            <select name="equipment">
              <option value="">All</option>
              <option value="barbell">Barbell</option>
              <option value="kettlebell">Kettlebell</option>
              <option value="dumbbell">Dumbbell</option>
              <option value="bodyweight">Bodyweight</option>
            </select>
          </div>
          <div className={styles.inputGroup}>
            <label>Complexity</label>
            <select name="complexity">
              <option value="">All</option>
              <option value="simple">Simple</option>
              <option value="complex">Complex</option>
            </select>
          </div>
          <div className={styles.inputGroup}>
            <label>Type</label>
            <select name="type">
              <option value="">All</option>
              <option value="strength">Strength</option>
              <option value="cardio">Cardio</option>
              <option value="stretch">Stretch</option>
              <option value="warm up">Warm Up</option>
            </select>
          </div>
          <button type="submit" className={styles.searchBtn}>Search Filters</button>
        </form>
      </section>

      <section className={styles.gridSection}>
        <h2 className={styles.sectionTitle}>Browse by Muscle Group</h2>
        <div className={styles.muscleGrid}>
          {MUSCLE_GROUPS.map((group) => {
            const value = group.toLowerCase().replace(/ /g, '_');
            return (
              <Link href={`/exercises/group/${value}`} key={value} className={styles.muscleCard}>
                <div className={styles.cardImagePlaceholder}>
                  <Image src={`/images/muscles/${value}.jpg`} alt={group} width={80} height={80} style={{ objectFit: 'cover' }} />
                </div>
                <span>{group}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
