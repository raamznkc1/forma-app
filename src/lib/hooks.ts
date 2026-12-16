import { useMemo } from 'react';
import { FOODS, type Food, macrosFor } from '../data/foods';
import { todayKey, useStore } from '../store/useStore';
import {
  bmi,
  bmr,
  bmrKatch,
  estimateBodyFat,
  macroTargets,
  tdee,
  targetBodyFat,
  waterTargetMl,
  weeklyFrequency,
} from './calc';

export function useLatestBodyFat() {
  const measurements = useStore((s) => s.measurements);
  return useMemo(() => [...measurements].reverse().find((m) => m.bodyFat != null)?.bodyFat, [measurements]);
}

export function useTargets() {
  const profile = useStore((s) => s.profile);
  const bf = useLatestBodyFat();
  return useMemo(() => {
    const bmiV = bmi(profile.weightKg, profile.heightCm);
    const bodyFat = bf ?? estimateBodyFat(profile.sex, bmiV, profile.age);
    const bmrV = bf != null ? bmrKatch(profile.weightKg, bf) : bmr(profile.sex, profile.weightKg, profile.heightCm, profile.age);
    const tdeeV = tdee(bmrV, profile.activity);
    return {
      bmi: bmiV,
      bodyFat,
      bodyFatMeasured: bf != null,
      bmr: bmrV,
      tdee: tdeeV,
      macros: macroTargets(tdeeV, profile.weightKg, profile.goal, profile.overrides),
      frequency: weeklyFrequency(profile.goal, profile.experience),
      targetFat: targetBodyFat(profile.sex, profile.goal),
      water: profile.overrides?.waterMl || waterTargetMl(profile.weightKg),
    };
  }, [profile, bf]);
}

export function useAllFoods(): Food[] {
  const custom = useStore((s) => s.customFoods);
  return useMemo(() => [...custom, ...FOODS], [custom]);
}

export function useFoodById() {
  const all = useAllFoods();
  return useMemo(() => {
    const map = new Map(all.map((f) => [f.id, f]));
    return (id: string) => map.get(id);
  }, [all]);
}

export function useDayTotals(date = todayKey()) {
  const entries = useStore((s) => s.foodLog[date]);
  const getFood = useFoodById();
  return useMemo(() => {
    const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    for (const e of entries ?? []) {
      const f = getFood(e.foodId);
      if (!f) continue;
      const m = macrosFor(f, e.grams);
      t.kcal += m.kcal;
      t.protein += m.protein;
      t.carbs += m.carbs;
      t.fat += m.fat;
    }
    return t;
  }, [entries, getFood]);
}

/** Üst üste antrenman yapılan hafta sayısı ve bu haftaki antrenmanlar */
export function useStreak() {
  const workouts = useStore((s) => s.workouts);
  return useMemo(() => {
    const now = new Date();
    const startOfWeek = (d: Date) => {
      const x = new Date(d);
      const day = (x.getDay() + 6) % 7; // pazartesi = 0
      x.setHours(0, 0, 0, 0);
      x.setDate(x.getDate() - day);
      return x.getTime();
    };
    const weeks = new Set(workouts.map((w) => startOfWeek(new Date(w.date))));
    let streak = 0;
    let cursor = startOfWeek(now);
    if (!weeks.has(cursor)) cursor -= 7 * 864e5;
    while (weeks.has(cursor)) {
      streak++;
      cursor -= 7 * 864e5;
    }
    const thisWeek = workouts.filter((w) => startOfWeek(new Date(w.date)) === startOfWeek(now));
    const daysDone = new Set(thisWeek.map((w) => (new Date(w.date).getDay() + 6) % 7));
    return { weekStreak: streak, thisWeekCount: thisWeek.length, daysDone };
  }, [workouts]);
}

export function workoutVolume(entries: { sets: { reps: number; weight: number }[] }[]) {
  return entries.reduce((a, e) => a + e.sets.reduce((b, s) => b + s.reps * s.weight, 0), 0);
}
