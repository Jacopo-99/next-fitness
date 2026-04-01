"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './exercise.module.css';

export default function ExerciseActions({ exerciseId }: { exerciseId: string }) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this exercise?")) return;
    try {
      const res = await fetch(`/api/exercises/${exerciseId}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/exercises');
        router.refresh();
      } else {
        alert("Failed to delete exercise");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={styles.actions}>
      <Link href={`/exercises/${exerciseId}/edit`} className={styles.editBtn}>Edit Exercise</Link>
      <button onClick={handleDelete} className={styles.deleteBtn}>Delete</button>
    </div>
  );
}
