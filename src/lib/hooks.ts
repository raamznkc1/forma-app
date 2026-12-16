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

/**
 * Kalori döngüsü: antrenman günleri fazla, dinlenme günleri az; haftalık toplam aynı kalır.
 * Fark karbonhidrattan karşılanır (protein ve yağ sabit).
 */
export function cycleFactor(trainingDays: number[] | undefined, dayIdx: number) {
  const n = trainingDays?.length ?? 0;
  if (n === 0 || n === 7) return { kind: null, factor: 1 } as const;
  let up = 0.1;
  let down = (up * n) / (7 - n);
  if (down > 0.15) {
    down = 0.15;
    up = (down * (7 - n)) / n;
  }
  return trainingDays!.includes(dayIdx) ? ({ kind: 'train', factor: 1 + up } as const) : ({ kind: 'rest', factor: 1 - down } as const);
}

export function useTargets() {
  const profile = useStore((s) => s.profile);
  const cycling = useStore((s) => s.settings.calorieCycling);
  const trainingDays = useStore((s) => s.settings.trainingDays);
  const bf = useLatestBodyFat();
  return useMemo(() => {
    const bmiV = bmi(profile.weightKg, profile.heightCm);
    const bodyFat = bf ?? estimateBodyFat(profile.sex, bmiV, profile.age);
    const bmrV = bf != null ? bmrKatch(profile.weightKg, bf) : bmr(profile.sex, profile.weightKg, profile.heightCm, profile.age);
    const tdeeV = tdee(bmrV, profile.activity);
    const baseM = macroTargets(tdeeV, profile.weightKg, profile.goal, profile.overrides);
    const cycle = cycling ? cycleFactor(trainingDays, (new Date().getDay() + 6) % 7) : ({ kind: null, factor: 1 } as const);
    const kcal = Math.round(baseM.kcal * cycle.factor);
    const base = cycle.kind ? { ...baseM, kcal, carbs: Math.max(0, baseM.carbs + Math.round((kcal - baseM.kcal) / 4)) } : baseM;
    return {
      bmi: bmiV,
      bodyFat,
      bodyFatMeasured: bf != null,
      bmr: bmrV,
      tdee: tdeeV,
      macros: base,
      baseMacros: baseM,
      cycle,
      frequency: weeklyFrequency(profile.goal, profile.experience),
      targetFat: targetBodyFat(profile.sex, profile.goal),
      water: profile.overrides?.waterMl || waterTargetMl(profile.weightKg),
    };
  }, [profile, bf, cycling, trainingDays]);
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
