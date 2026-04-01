"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../new/builder.module.css';

type Exercise = { 
  id: string; 
  name: string; 
  muscleGroups: { muscleGroup: { name: string } }[];
  equipments: { equipment: { name: string } }[];
  types: { type: { name: string } }[];
};
type WorkoutItemType = 'EXERCISE' | 'REST';

interface WorkoutItem {
  id: string; 
  itemType: WorkoutItemType;
  exerciseId?: string;
  description?: string;
  sets?: number;
  reps?: number;
  durationSeconds?: number;
  breathType?: string;
}

interface WorkoutZone {
  id: string;
  name: string;
  repeatCount: number;
  restAfterZoneSeconds: number;
  items: WorkoutItem[];
}

export default function EditWorkoutForm({ initialData, workoutId }: { initialData: any, workoutId: string }) {
  const router = useRouter();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [categories, setCategories] = useState<{ muscleGroups: string[], equipments: string[], types: string[] }>({
    muscleGroups: [],
    equipments: [],
    types: []
  });
  const [name, setName] = useState(initialData.name || '');
  const [structure, setStructure] = useState<'CLASSIC' | 'ZONE'>(initialData.structure || 'CLASSIC');
  const [manualDuration, setManualDuration] = useState(initialData.manualDurationSeconds ? (initialData.manualDurationSeconds / 60).toString() : '');
  
  const [items, setItems] = useState<WorkoutItem[]>(
    structure === 'CLASSIC' ? initialData.items.map((i: any) => ({
      id: i.id || Math.random().toString(36).substr(2, 9),
      itemType: i.itemType,
      exerciseId: i.exerciseId,
      description: i.description,
      sets: i.sets,
      reps: i.reps,
      durationSeconds: i.durationSeconds,
      breathType: i.breathType || ''
    })) : []
  );

  const [zones, setZones] = useState<WorkoutZone[]>(
    structure === 'ZONE' ? initialData.zones.map((z: any) => ({
      id: z.id || Math.random().toString(36).substr(2, 9),
      name: z.name,
      repeatCount: z.repeatCount,
      restAfterZoneSeconds: z.restAfterZoneSeconds,
      items: z.items.map((i: any) => ({
        id: i.id || Math.random().toString(36).substr(2, 9),
        itemType: i.itemType,
        exerciseId: i.exerciseId,
        description: i.description,
        sets: i.sets,
        reps: i.reps,
        durationSeconds: i.durationSeconds,
        breathType: i.breathType || ''
      }))
    })) : []
  );

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState('');

  useEffect(() => {
    fetch('/api/exercises').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setExercises(data);
    }).catch(err => console.error("Error fetching exercises:", err));
    
    Promise.all([
      fetch('/api/muscle-groups').then(res => res.json()),
      fetch('/api/equipments').then(res => res.json()),
      fetch('/api/exercise-types').then(res => res.json())
    ]).then(([mg, eq, et]) => {
      setCategories({
        muscleGroups: Array.isArray(mg) ? mg.map((m: any) => m.name) : [],
        equipments: Array.isArray(eq) ? eq.map((e: any) => e.name) : [],
        types: Array.isArray(et) ? et.map((t: any) => t.name) : []
      });
    }).catch(err => console.error("Error fetching categories:", err));
  }, []);

  const getSmartDuration = () => {
    if (structure === 'CLASSIC') {
      return items.reduce((total, item) => total + (item.durationSeconds || 0), 0);
    } else {
      return zones.reduce((total, zone) => {
        const zoneItemsDuration = zone.items.reduce((zTotal, item) => zTotal + (item.durationSeconds || 0), 0);
        return total + (zoneItemsDuration * zone.repeatCount) + zone.restAfterZoneSeconds;
      }, 0);
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
  };

  const addZone = () => {
    setZones(prev => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        name: `Section ${prev.length + 1}`,
        repeatCount: 1,
        restAfterZoneSeconds: 0,
        items: []
      }
    ]);
  };

  const removeZone = (zoneId: string) => {
    setZones(prev => prev.filter(z => z.id !== zoneId));
  };

  const updateZone = (zoneId: string, updates: Partial<WorkoutZone>) => {
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, ...updates } : z));
  };

  const moveZone = (idx: number, direction: 'up' | 'down') => {
    const newZones = [...zones];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= newZones.length) return;
    [newZones[idx], newZones[targetIdx]] = [newZones[targetIdx], newZones[idx]];
    setZones(newZones);
  };

  const addItemToZone = (zoneId: string, type: WorkoutItemType) => {
    setZones(prev => prev.map(z => z.id === zoneId ? {
      ...z,
      items: [
        ...z.items,
        {
          id: Math.random().toString(36).substr(2, 9),
          itemType: type,
          durationSeconds: type === 'REST' ? 60 : 0,
          breathType: ''
        }
      ]
    } : z));
  };

  const addItem = (type: WorkoutItemType) => {
    setItems(prev => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        itemType: type,
        durationSeconds: type === 'REST' ? 60 : 0,
        breathType: ''
      }
    ]);
  };

  const removeItem = (id: string, zoneId?: string) => {
    if (zoneId) {
      setZones(prev => prev.map(z => z.id === zoneId ? { ...z, items: z.items.filter(i => i.id !== id) } : z));
    } else {
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  const updateItem = (id: string, updates: Partial<WorkoutItem>, zoneId?: string) => {
    if (zoneId) {
      setZones(prev => prev.map(z => z.id === zoneId ? {
        ...z,
        items: z.items.map(item => item.id === id ? { ...item, ...updates } : item)
      } : z));
    } else {
      setItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    }
  };

  const moveItem = (idx: number, direction: 'up' | 'down', zoneId?: string) => {
    if (zoneId) {
      setZones(prev => prev.map(z => {
        if (z.id !== zoneId) return z;
        const newItems = [...z.items];
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= newItems.length) return z;
        [newItems[idx], newItems[targetIdx]] = [newItems[targetIdx], newItems[idx]];
        return { ...z, items: newItems };
      }));
    } else {
      const newItems = [...items];
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= newItems.length) return;
      [newItems[idx], newItems[targetIdx]] = [newItems[targetIdx], newItems[idx]];
      setItems(newItems);
    }
  };

  const calculateDurationSeconds = (minutesStr: string, secondsStr: string) => {
    const m = parseInt(minutesStr) || 0;
    const s = parseInt(secondsStr) || 0;
    return (m * 60) + s;
  };

  const filteredExercises = exercises.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMuscle = selectedMuscleGroup ? ex.muscleGroups.some(mg => mg.muscleGroup.name === selectedMuscleGroup) : true;
    const matchesEquipment = selectedEquipment ? ex.equipments.some(eq => eq.equipment.name === selectedEquipment) : true;
    return matchesSearch && matchesMuscle && matchesEquipment;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return alert("Workout needs a name");
    
    const hasItems = structure === 'CLASSIC' ? items.length > 0 : zones.length > 0;
    if (!hasItems) return alert("Add at least one item or zone to the sequence");

    setLoading(true);

    try {
      const payload = {
        name,
        structure,
        manualDurationSeconds: manualDuration ? parseInt(manualDuration) * 60 : null,
        items: structure === 'CLASSIC' ? items.map((i, index) => ({
          orderIndex: index,
          itemType: i.itemType,
          exerciseId: i.exerciseId,
          description: i.description,
          sets: i.sets,
          reps: i.reps,
          durationSeconds: i.durationSeconds,
          breathType: i.breathType || null
        })) : [],
        zones: structure === 'ZONE' ? zones.map((z, zIdx) => ({
          name: z.name,
          repeatCount: z.repeatCount,
          restAfterZoneSeconds: z.restAfterZoneSeconds,
          items: z.items.map((i, iIdx) => ({
            orderIndex: iIdx,
            itemType: i.itemType,
            exerciseId: i.exerciseId,
            description: i.description,
            sets: i.sets,
            reps: i.reps,
            durationSeconds: i.durationSeconds,
            breathType: i.breathType || null
          }))
        })) : []
      };

      const res = await fetch(`/api/workouts/${workoutId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        router.push(`/workouts/${workoutId}`);
        router.refresh();
      } else {
        alert("Failed to update workout");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this sequence forever?")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/workouts/${workoutId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        router.push('/workouts');
        router.refresh();
      } else {
        alert("Failed to delete workout");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = (item: WorkoutItem, idx: number, totalCount: number, zoneId?: string) => {
    const currentExerciseSelected = exercises.find(ex => ex.id === item.exerciseId);
    let options = [...filteredExercises];
    if (currentExerciseSelected && !options.some(ex => ex.id === item.exerciseId)) {
      options.push(currentExerciseSelected);
    }

    return (
      <div key={item.id} className={`${styles.itemCard} ${item.itemType === 'REST' ? styles.restCard : styles.exerciseCard}`}>
        <div className={styles.itemHeader}>
          <div className={styles.itemInfo}>
            <span className={styles.itemNumber}>#{idx + 1}</span>
            <span className={styles.itemTypeBadge}>{item.itemType}</span>
          </div>
          <div className={styles.sidePanelControls}>
            <button type="button" disabled={idx === 0} onClick={() => moveItem(idx, 'up', zoneId)} className={styles.reorderBtn}>↑</button>
            <button type="button" disabled={idx === totalCount - 1} onClick={() => moveItem(idx, 'down', zoneId)} className={styles.reorderBtn}>↓</button>
            <button type="button" onClick={() => removeItem(item.id, zoneId)} className={styles.removeBtn}>✕</button>
          </div>
        </div>
        
        <div className={styles.itemBody}>
          {item.itemType === 'EXERCISE' ? (
            <>
              <select 
                value={item.exerciseId || ''} 
                onChange={(e) => updateItem(item.id, { exerciseId: e.target.value }, zoneId)}
                className={styles.exerciseSelect}
              >
                <option value="">Choose Exercise...</option>
                {options.map(ex => (
                  <option key={ex.id} value={ex.id}>{ex.name}</option>
                ))}
              </select>

              <textarea 
                placeholder="Add cues, focus points, or optional notes..."
                value={item.description || ''}
                onChange={e => updateItem(item.id, { description: e.target.value }, zoneId)}
                className={styles.itemDescription}
                rows={2}
              />

              <div className={styles.granularControls}>
                <label>
                  Sets
                  <input type="number" min="1" value={item.sets || ''} onChange={e => updateItem(item.id, { sets: parseInt(e.target.value) }, zoneId)} />
                </label>

                <label>
                  Breath
                  <select value={item.breathType || ''} onChange={e => updateItem(item.id, { breathType: e.target.value, reps: e.target.value ? undefined : item.reps }, zoneId)}>
                    <option value="">None</option>
                    <option value="INHALE">Inhale</option>
                    <option value="EXHALE">Exhale</option>
                  </select>
                </label>

                {!item.breathType && (
                  <label>
                    Reps
                    <input type="number" min="1" value={item.reps || ''} onChange={e => updateItem(item.id, { reps: parseInt(e.target.value) }, zoneId)} />
                  </label>
                )}

                <label>
                  Hold Time
                  <div className={styles.timeGroup}>
                    <input 
                      type="number" min="0" placeholder="M" 
                      value={Math.floor((item.durationSeconds || 0) / 60) || ''}
                      onChange={e => updateItem(item.id, { durationSeconds: calculateDurationSeconds(e.target.value, ((item.durationSeconds || 0) % 60).toString()) }, zoneId)}
                    />
                    :
                    <input 
                      type="number" min="0" max="59" placeholder="S" 
                      value={(item.durationSeconds || 0) % 60 || ''}
                      onChange={e => updateItem(item.id, { durationSeconds: calculateDurationSeconds(Math.floor((item.durationSeconds || 0) / 60).toString(), e.target.value) }, zoneId)}
                    />
                  </div>
                </label>
              </div>
            </>
          ) : (
            <div className={styles.granularControls}>
              <label>
                Rest Duration
                <div className={styles.timeGroup}>
                  <input 
                    type="number" min="0" placeholder="M" 
                    value={Math.floor((item.durationSeconds || 0) / 60) || ''}
                    onChange={e => updateItem(item.id, { durationSeconds: calculateDurationSeconds(e.target.value, ((item.durationSeconds || 0) % 60).toString()) }, zoneId)}
                  />
                  :
                  <input 
                    type="number" min="0" max="59" placeholder="S" 
                    value={(item.durationSeconds || 0) % 60 || ''}
                    onChange={e => updateItem(item.id, { durationSeconds: calculateDurationSeconds(Math.floor((item.durationSeconds || 0) / 60).toString(), e.target.value) }, zoneId)}
                  />
                </div>
              </label>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Sequence Architect</h1>
        <div className={styles.actions}>
          <Link href={`/workouts/${workoutId}`} className={styles.cancelBtn}>Discard</Link>
          <button onClick={handleSubmit} disabled={loading} className={styles.saveBtn}>
            {loading ? 'Designing...' : 'Save Changes'}
          </button>
        </div>
      </header>

      <div className={styles.builderLayout}>
        <main className={styles.mainPanel}>
          {structure === 'CLASSIC' ? (
            <div className={styles.sequenceTimeline}>
              {items.length === 0 ? (
                <div className={styles.emptyTimeline}>
                  <p>Your timeline is empty. Start adding exercises or rest intervals.</p>
                </div>
              ) : (
                items.map((item, idx) => renderItem(item, idx, items.length))
              )}

              <div className={styles.addControls}>
                <button type="button" onClick={() => addItem('EXERCISE')} className={styles.addBtn}>+ Add Exercise</button>
                <button type="button" onClick={() => addItem('REST')} className={styles.addBtn}>+ Add Rest</button>
              </div>
            </div>
          ) : (
            <div className={styles.zonesContainer}>
              {zones.length === 0 ? (
                <div className={styles.emptyTimeline}>
                  <p>No sections defined. Create a section to organize your flow.</p>
                  <button type="button" onClick={addZone} className={styles.addZoneBtn}>+ Create First Section</button>
                </div>
              ) : (
                zones.map((zone, zIdx) => (
                  <div key={zone.id} className={styles.zoneCard}>
                    <div className={styles.zoneHeader}>
                      <input 
                        type="text" 
                        value={zone.name} 
                        onChange={e => updateZone(zone.id, { name: e.target.value })}
                        className={styles.zoneNameInput}
                        placeholder="Section Name"
                      />
                      <div className={styles.zoneSettings}>
                        <div className={styles.sidePanelControls}>
                          <button type="button" disabled={zIdx === 0} onClick={() => moveZone(zIdx, 'up')} className={styles.reorderBtn}>↑</button>
                          <button type="button" disabled={zIdx === zones.length - 1} onClick={() => moveZone(zIdx, 'down')} className={styles.reorderBtn}>↓</button>
                        </div>
                        <label>
                          Repeat
                          <input 
                            type="number" min="1" 
                            value={zone.repeatCount} 
                            onChange={e => updateZone(zone.id, { repeatCount: parseInt(e.target.value) })} 
                          />
                        </label>
                        <button type="button" onClick={() => removeZone(zone.id)} className={styles.removeZoneBtn}>Remove</button>
                      </div>
                    </div>

                    <div className={styles.zoneItems}>
                      {zone.items.map((item, iIdx) => renderItem(item, iIdx, zone.items.length, zone.id))}
                      <div className={styles.addControls}>
                        <button type="button" onClick={() => addItemToZone(zone.id, 'EXERCISE')} className={styles.addBtn}>+ Add Exercise</button>
                        <button type="button" onClick={() => addItemToZone(zone.id, 'REST')} className={styles.addBtn}>+ Add Rest</button>
                      </div>
                    </div>

                    <div className={styles.zoneFooter}>
                      <span style={{ fontSize: '0.75rem', color: '#71717a', fontWeight: 'bold', textTransform: 'uppercase' }}>Interval Post-Section</span>
                      <label style={{ flexDirection: 'row', gap: '0.5rem', textTransform: 'none' }}>
                        Rest After
                        <input 
                          type="number" min="0" placeholder="Sec"
                          value={zone.restAfterZoneSeconds || ''}
                          onChange={e => updateZone(zone.id, { restAfterZoneSeconds: parseInt(e.target.value) })}
                          style={{ width: '60px', background: '#09090b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '4px', padding: '0.2rem', textAlign: 'center' }}
                        />
                        s
                      </label>
                    </div>
                  </div>
                ))
              )}
              {zones.length > 0 && (
                <button type="button" onClick={addZone} className={styles.addZoneBtn}>+ Add Another Section</button>
              )}
            </div>
          )}
        </main>

        <aside className={styles.sidePanel}>
          <div className={styles.panelCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Identity</h3>
              <button type="button" onClick={handleDelete} className={styles.deleteBtn} disabled={loading}>
                Delete
              </button>
            </div>
            <div className={styles.formGroup}>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Sequence Name (e.g. AM Yoga)" />
            </div>
          </div>

          <div className={styles.panelCard}>
            <h3>Architecture</h3>
            <div className={styles.structureSelector}>
              <button 
                type="button" 
                className={structure === 'CLASSIC' ? styles.activeStructure : ''} 
                onClick={() => setStructure('CLASSIC')}
              >
                Classic
              </button>
              <button 
                type="button" 
                className={structure === 'ZONE' ? styles.activeStructure : ''} 
                onClick={() => setStructure('ZONE')}
              >
                Zone
              </button>
            </div>
          </div>

          <div className={styles.panelCard}>
            <h3>Discovery</h3>
            <div className={styles.formGroup}>
              <input 
                type="text" 
                value={searchQuery} 
                onChange={e => setSearchQuery(e.target.value)} 
                placeholder="Search..." 
              />
            </div>
            <div className={styles.formGroup}>
              <select value={selectedMuscleGroup} onChange={e => setSelectedMuscleGroup(e.target.value)}>
                <option value="">All Regions</option>
                {categories.muscleGroups.map(mg => <option key={mg} value={mg}>{mg}</option>)}
              </select>
            </div>
            <div className={styles.formGroup}>
              <select value={selectedEquipment} onChange={e => setSelectedEquipment(e.target.value)}>
                <option value="">Any Equipment</option>
                {categories.equipments.map(eq => <option key={eq} value={eq}>{eq}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.panelCard}>
            <h3>Metrics</h3>
            <div className={styles.timerDisplay}>
              <h4>{formatTime(getSmartDuration())}</h4>
              <p className={styles.timerSub}>Designer Smart Duration</p>
            </div>
            
            <div className={styles.formGroup}>
              <label style={{ fontSize: '0.7rem', color: '#71717a', textTransform: 'uppercase', fontWeight: 700 }}>Manual Duration (Min)</label>
              <input type="number" value={manualDuration} onChange={e => setManualDuration(e.target.value)} placeholder="Override..." />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
