import { useMemo } from 'react';
import { todayKey, useStore } from '../store/useStore';
import { computeAchievements } from './achievements';
import { useStreak, useTargets } from './hooks';

export function useAchievements() {
  const workouts = useStore((s) => s.workouts);
  const measurements = useStore((s) => s.measurements);
  const foodLog = useStore((s) => s.foodLog);
  const water = useStore((s) => s.water);
  const programs = useStore((s) => s.programs.length);
  const { weekStreak } = useStreak();
  const fasts = useStore((s) => s.fasts);
  const photos = useStore((s) => s.photos.length);
  const habitLog = useStore((s) => s.habitLog);
  const activities = useStore((s) => s.activities);
  const checkins = useStore((s) => Object.keys(s.checkins).length);
  const recipes = useStore((s) => s.customFoods.filter((f) => f.category === 'yemek').length);
  const { water: waterTarget } = useTargets();

  return useMemo(() => {
    const foodDays = Object.values(foodLog).filter((x) => x.length > 0).length;
    const waterGoalDays = Object.values(water).filter((ml) => ml >= waterTarget).length;
    const fastsHit = fasts.filter((f) => f.end && (f.end - f.start) / 3600000 >= f.goalHours).length;
    // her alışkanlık için en uzun kesintisiz gün sayısı
    const days = Object.keys(habitLog).sort();
    const runs: Record<string, { n: number; best: number; prev?: string }> = {};
    for (const d of days) {
      for (const id of habitLog[d]) {
        const r = (runs[id] ??= { n: 0, best: 0 });
        const prevDay = new Date(d + 'T12:00:00');
        prevDay.setDate(prevDay.getDate() - 1);
        const pk = todayKey(prevDay);
        r.n = r.prev === pk ? r.n + 1 : 1;
        r.prev = d;
        r.best = Math.max(r.best, r.n);
      }
    }
    const habitBest = Math.max(0, ...Object.values(runs).map((r) => r.best));
    const activityKcal = activities.reduce((a, x) => a + x.kcal, 0);
    const list = computeAchievements({ workouts, measurements, foodDays, waterGoalDays, weekStreak, programs, fastsHit, photos, habitBest, activityKcal, checkins, recipes });
    return { list, unlocked: list.filter((a) => a.progress >= 1).length };
  }, [workouts, measurements, foodLog, water, programs, weekStreak, waterTarget, fasts, photos, habitLog, activities, checkins, recipes]);
}
