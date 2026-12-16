import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { computeAchievements } from './achievements';
import { useStreak, useTargets } from './hooks';

export function useAchievements() {
  const workouts = useStore((s) => s.workouts);
  const measurements = useStore((s) => s.measurements);
  const foodLog = useStore((s) => s.foodLog);
  const water = useStore((s) => s.water);
  const programs = useStore((s) => s.programs.length);
  const { weekStreak } = useStreak();
  const { water: waterTarget } = useTargets();

  return useMemo(() => {
    const foodDays = Object.values(foodLog).filter((x) => x.length > 0).length;
    const waterGoalDays = Object.values(water).filter((ml) => ml >= waterTarget).length;
    const list = computeAchievements({ workouts, measurements, foodDays, waterGoalDays, weekStreak, programs });
    return { list, unlocked: list.filter((a) => a.progress >= 1).length };
  }, [workouts, measurements, foodLog, water, programs, weekStreak, waterTarget]);
}
