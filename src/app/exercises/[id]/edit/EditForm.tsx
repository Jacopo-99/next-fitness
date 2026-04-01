"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../add/add.module.css';

export default function EditExerciseForm({ initialData, exerciseId }: { initialData: any, exerciseId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState({
    muscleGroups: [] as { name: string }[],
    equipments: [] as { name: string }[],
    exerciseTypes: [] as { name: string }[]
  });
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    description: initialData.description || '',
    imageUrl: initialData.imageUrl || '',
    complexity: initialData.complexity || '',
    link: initialData.link || '',
    position: initialData.position || '',
    muscleGroups: initialData.muscleGroups.map((mg: any) => mg.muscleGroup.name),
    equipments: initialData.equipments.map((eq: any) => eq.equipment.name),
    types: initialData.types.map((t: any) => t.type.name)
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/muscle-groups').then(res => res.json()),
      fetch('/api/equipments').then(res => res.json()),
      fetch('/api/exercise-types').then(res => res.json())
    ]).then(([mg, eq, et]) => {
      setCategories({
        muscleGroups: mg,
        equipments: eq,
        exerciseTypes: et
      });
    });
  }, []);

  const toggleItem = (list: string[], item: string) => {
    return list.includes(item)
      ? list.filter(i => i !== item)
      : [...list, item];
  };

  const handleMuscleGroupToggle = (group: string) => {
    setFormData(prev => ({ ...prev, muscleGroups: toggleItem(prev.muscleGroups, group) }));
  };

  const handleEquipmentToggle = (eq: string) => {
    setFormData(prev => ({ ...prev, equipments: toggleItem(prev.equipments, eq) }));
  };

  const handleTypeToggle = (type: string) => {
    setFormData(prev => ({ ...prev, types: toggleItem(prev.types, type) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/exercises/${exerciseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        router.push(`/exercises/${exerciseId}`);
        router.refresh();
      } else {
        alert("Failed to update exercise");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Edit Exercise</h1>
        <Link href={`/exercises/${exerciseId}`} className={styles.backBtn}>Cancel</Link>
      </header>

      <form onSubmit={handleSubmit} className={styles.formContainer}>
        <div className={styles.inputGroup}>
          <label>Exercise Name</label>
          <input 
            type="text" 
            value={formData.name} 
            onChange={e => setFormData({ ...formData, name: e.target.value })} 
            required 
            placeholder="e.g., Barbell Bench Press"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>Description</label>
          <textarea 
            value={formData.description} 
            onChange={e => setFormData({ ...formData, description: e.target.value })} 
            placeholder="Add a detailed description..."
            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #ccc', marginTop: '0.5rem', fontFamily: 'inherit' }}
            rows={4}
          />
        </div>

        <div className={styles.inputRow}>
          <div className={styles.inputGroup}>
            <label>Image URL</label>
            <input 
              type="text" 
              value={formData.imageUrl} 
              onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} 
              placeholder="e.g., https://example.com/image.jpg"
              style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #ccc', marginTop: '0.5rem' }}
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Reference Link (e.g. Video/Form)</label>
            <input 
              type="text" 
              value={formData.link} 
              onChange={e => setFormData({ ...formData, link: e.target.value })} 
              placeholder="e.g., https://youtube.com/..."
              style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #ccc', marginTop: '0.5rem' }}
            />
          </div>
        </div>

        <div className={styles.inputRow}>
          <div className={styles.inputGroup}>
            <label>Complexity</label>
            <select value={formData.complexity} onChange={e => setFormData({ ...formData, complexity: e.target.value })}>
              <option value="">Select...</option>
              <option value="simple">Simple</option>
              <option value="complex">Complex</option>
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label>Position</label>
            <select value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })}>
              <option value="">Select...</option>
              <option value="standing">Standing</option>
              <option value="seated">Seated</option>
              <option value="laying">Laying</option>
              <option value="bench">Bench</option>
            </select>
          </div>
        </div>

        <div className={styles.sectionDivider}>
          <label>Exercise Types</label>
          <div className={styles.chipGrid}>
            {categories.exerciseTypes.map(t => (
              <button
                type="button"
                key={t.name}
                className={`${styles.chip} ${formData.types.includes(t.name) ? styles.activeChip : ''}`}
                onClick={() => handleTypeToggle(t.name)}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.sectionDivider}>
          <label>Target Muscle Groups</label>
          <div className={styles.chipGrid}>
            {categories.muscleGroups.map(mg => (
              <button
                type="button"
                key={mg.name}
                className={`${styles.chip} ${formData.muscleGroups.includes(mg.name) ? styles.activeChip : ''}`}
                onClick={() => handleMuscleGroupToggle(mg.name)}
              >
                {mg.name}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.sectionDivider}>
          <label>Required Equipment</label>
          <div className={styles.chipGrid}>
            {categories.equipments.map(eq => (
              <button
                type="button"
                key={eq.name}
                className={`${styles.chip} ${formData.equipments.includes(eq.name) ? styles.activeChip : ''}`}
                onClick={() => handleEquipmentToggle(eq.name)}
              >
                {eq.name}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} className={styles.submitBtn}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
