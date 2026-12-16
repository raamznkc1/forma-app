import type { WorkoutLog } from '../store/useStore';
import { oneRepMax } from './calc';

export interface Plateau {
  exerciseId: string;
  best: number;
  sessions: number; // gelişmeden geçen seans
  weeks: number;
}

/**
 * Son seanslarda tahmini 1RM'i önceki rekoru geçemeyen hareketleri bulur.
 * En az 5 seans verisi ve son 3+ seansta gelişme yoksa platoda sayılır.
 */
export function findPlateaus(workouts: WorkoutLog[], minStall = 3): Plateau[] {
  const byEx = new Map<string, { t: number; e: number }[]>();
  for (const w of workouts) {
    const t = new Date(w.date).getTime();
    for (const en of w.entries) {
      const best = Math.max(0, ...en.sets.filter((s) => s.weight > 0 && s.reps > 0).map((s) => oneRepMax(s.weight, s.reps)));
      if (!best) continue;
      const arr = byEx.get(en.exerciseId) ?? [];
      arr.push({ t, e: best });
      byEx.set(en.exerciseId, arr);
    }
  }

  const out: Plateau[] = [];
  for (const [exerciseId, arr] of byEx) {
    if (arr.length < 5) continue;
    arr.sort((a, b) => a.t - b.t);
    // en son rekorun indeksi
    let bestIdx = 0;
    arr.forEach((x, i) => {
      if (x.e > arr[bestIdx].e * 1.005) bestIdx = i;
    });
    const stall = arr.length - 1 - bestIdx;
    if (stall >= minStall) {
      out.push({
        exerciseId,
        best: arr[bestIdx].e,
        sessions: stall,
        weeks: Math.max(1, Math.round((arr[arr.length - 1].t - arr[bestIdx].t) / (7 * 864e5))),
      });
    }
  }
  return out.sort((a, b) => b.sessions - a.sessions);
}
