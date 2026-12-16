import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Food } from '../data/foods';
import type { Activity, Experience, Goal, Sex, TargetOverrides } from '../lib/calc';
import type { Place } from '../data/exercises';
import { DEFAULT_REMINDERS, type ReminderSettings } from '../lib/reminders';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const todayKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: Goal;
  experience: Experience;
  place: Place;
  targetWeightKg?: number;
  /** Kullanıcının elle belirlediği hedefler (boşsa otomatik hesaplanır) */
  overrides?: TargetOverrides;
  onboarded: boolean;
}

export interface Measurement {
  id: string;
  date: string; // ISO
  weight?: number;
  neck?: number;
  chest?: number;
  waist?: number;
  hip?: number;
  arm?: number;
  thigh?: number;
  calf?: number;
  bodyFat?: number;
  note?: string;
}

export interface ProgramExercise {
  exerciseId: string;
  sets: number;
  reps: string;
  restSec: number;
}

export interface ProgramDay {
  id: string;
  name: string;
  exercises: ProgramExercise[];
}

export interface Program {
  id: string;
  name: string;
  color: string;
  days: ProgramDay[];
  createdAt: string;
}

export interface LoggedSet {
  reps: number;
  weight: number;
  done: boolean;
}

export interface WorkoutEntry {
  exerciseId: string;
  sets: LoggedSet[];
  note?: string;
  /** Sonraki hareketle süperset (aralarında dinlenme yok) */
  supersetNext?: boolean;
}

export interface WorkoutLog {
  id: string;
  date: string; // ISO
  title: string;
  programId?: string;
  dayId?: string;
  entries: WorkoutEntry[];
  durationSec: number;
  /** Seans zorluğu 1 (çok kolay) - 5 (tükeniş) */
  rating?: number;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  uri: string;
  pose: 'front' | 'side' | 'back';
  weight?: number;
}

export interface SavedMeal {
  id: string;
  name: string;
  items: { foodId: string; grams: number }[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  /** Besin veritabanından geldiyse */
  foodId?: string;
  grams?: number;
  done: boolean;
}

export interface Fast {
  id: string;
  start: number;
  end?: number;
  goalHours: number;
}

export interface CheckIn {
  sleep: number; // saat
  energy: number; // 1-5
  soreness: number; // 1-5 (5 = çok ağrı)
  mood?: number; // 1-5
}

export interface Habit {
  id: string;
  name: string;
  emoji: string;
}

export interface ActivityLog {
  id: string;
  date: string; // YYYY-MM-DD
  type: string;
  minutes: number;
  distanceKm?: number;
  kcal: number;
}

export type Meal = 'kahvalti' | 'ogle' | 'aksam' | 'ara';

export interface FoodEntry {
  id: string;
  foodId: string;
  meal: Meal;
  grams: number;
}

export type TodayCard = 'readiness' | 'water' | 'steps' | 'challenges' | 'habits' | 'tip';
export const TODAY_CARDS: TodayCard[] = ['readiness', 'water', 'steps', 'challenges', 'habits', 'tip'];

export interface Settings {
  reminders: ReminderSettings;
  /** Planlanan antrenman günleri (0 = Pazartesi) */
  trainingDays?: number[];
  /** Günlük adım hedefi */
  stepGoal?: number;
  /** Bugün ekranında gizlenen kartlar */
  hiddenCards?: TodayCard[];
  /** Antrenman günlerinde fazla, dinlenme günlerinde az kalori */
  calorieCycling?: boolean;
  theme: 'system' | 'dark' | 'light';
  /** Vurgu rengi (ACCENTS anahtarı) */
  accent?: string;
  /** Tasarım sürümü; eski kurulumları yeni açık temaya bir kez geçirir */
  designV?: number;
  lang: 'tr' | 'en';
  units: 'metric';
  restTimerSec: number;
}

interface State {
  settings: Settings;
  setSettings: (s: Partial<Settings>) => void;
  profile: Profile;
  measurements: Measurement[];
  programs: Program[];
  activeProgramId?: string;
  workouts: WorkoutLog[];
  activeWorkout?: WorkoutLog & { startedAt: number };
  foodLog: Record<string, FoodEntry[]>;
  customFoods: Food[];
  favoriteFoods: string[];
  water: Record<string, number>;
  /** Günlük adım sayısı (YYYY-MM-DD) */
  steps: Record<string, number>;
  shopping: ShoppingItem[];
  photos: ProgressPhoto[];
  savedMeals: SavedMeal[];
  fasts: Fast[];
  checkins: Record<string, CheckIn>;
  habits: Habit[];
  favoriteExercises: string[];
  activities: ActivityLog[];
  addActivity: (a: Omit<ActivityLog, 'id'>) => void;
  removeActivity: (id: string) => void;
  toggleFavoriteExercise: (id: string) => void;
  habitLog: Record<string, string[]>; // tarih -> tamamlanan alışkanlık id'leri
  addHabit: (name: string, emoji: string) => void;
  removeHabit: (id: string) => void;
  toggleHabit: (date: string, id: string) => void;
  setCheckIn: (date: string, c: CheckIn) => void;
  startFast: (goalHours: number) => void;
  endFast: () => void;
  deleteFast: (id: string) => void;
  saveMeal: (name: string, items: SavedMeal['items']) => void;
  deleteSavedMeal: (id: string) => void;
  addFoods: (date: string, meal: Meal, items: { foodId: string; grams: number }[]) => void;
  addPhoto: (p: Omit<ProgressPhoto, 'id'>) => void;
  deletePhoto: (id: string) => void;

  setProfile: (p: Partial<Profile>) => void;
  addMeasurement: (m: Omit<Measurement, 'id'>) => void;
  deleteMeasurement: (id: string) => void;

  saveProgram: (p: Program) => void;
  deleteProgram: (id: string) => void;
  setActiveProgram: (id?: string) => void;

  startWorkout: (w: Omit<WorkoutLog, 'id' | 'date' | 'durationSec'>) => void;
  updateActiveWorkout: (entries: WorkoutEntry[]) => void;
  finishWorkout: () => WorkoutLog | undefined;
  cancelWorkout: () => void;
  deleteWorkout: (id: string) => void;
  rateWorkout: (id: string, rating: number) => void;

  addFood: (date: string, e: Omit<FoodEntry, 'id'>) => void;
  removeFood: (date: string, id: string) => void;
  addCustomFood: (f: Omit<Food, 'id' | 'custom'>) => string;
  /** Dış kaynaktan (ör. Open Food Facts) gelen besini kalıcı olarak sakla */
  saveFood: (f: Food) => void;
  toggleFavorite: (foodId: string) => void;

  addWater: (date: string, ml: number) => void;
  /** mode 'set' sensörden gelen toplamı yazar, 'add' manuel ekler */
  setSteps: (date: string, n: number, mode?: 'set' | 'add' | 'max') => void;
  /** Aynı besin zaten listedeyse gramajı toplanır */
  addShopping: (items: { name: string; foodId?: string; grams?: number }[]) => void;
  toggleShopping: (id: string) => void;
  removeShopping: (id: string) => void;
  clearShopping: (onlyDone: boolean) => void;
  resetAll: () => void;
}

const defaultProfile: Profile = {
  name: '',
  sex: 'male',
  age: 25,
  heightCm: 175,
  weightKg: 75,
  activity: 'moderate',
  goal: 'recomp',
  experience: 'beginner',
  place: 'gym',
  onboarded: false,
};

const initial = {
  settings: { theme: 'light', designV: 2, lang: 'tr', units: 'metric', restTimerSec: 90, reminders: DEFAULT_REMINDERS } as Settings,
  profile: defaultProfile,
  measurements: [] as Measurement[],
  programs: [] as Program[],
  activeProgramId: undefined as string | undefined,
  workouts: [] as WorkoutLog[],
  activeWorkout: undefined,
  foodLog: {} as Record<string, FoodEntry[]>,
  customFoods: [] as Food[],
  favoriteFoods: [] as string[],
  water: {} as Record<string, number>,
  steps: {} as Record<string, number>,
  shopping: [] as ShoppingItem[],
  photos: [] as ProgressPhoto[],
  savedMeals: [] as SavedMeal[],
  fasts: [] as Fast[],
  checkins: {} as Record<string, CheckIn>,
  habits: [] as Habit[],
  favoriteExercises: [] as string[],
  activities: [] as ActivityLog[],
  habitLog: {} as Record<string, string[]>,
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,

      setSettings: (x) => set((s) => ({ settings: { ...s.settings, ...x } })),
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

      addMeasurement: (m) =>
        set((s) => {
          const next = [...s.measurements, { ...m, id: uid() }].sort((a, b) => a.date.localeCompare(b.date));
          const latestWeight = [...next].reverse().find((x) => x.weight)?.weight;
          return {
            measurements: next,
            profile: latestWeight ? { ...s.profile, weightKg: latestWeight } : s.profile,
          };
        }),
      deleteMeasurement: (id) => set((s) => ({ measurements: s.measurements.filter((m) => m.id !== id) })),

      saveProgram: (p) =>
        set((s) => {
          const exists = s.programs.some((x) => x.id === p.id);
          return {
            programs: exists ? s.programs.map((x) => (x.id === p.id ? p : x)) : [...s.programs, p],
            activeProgramId: s.activeProgramId ?? p.id,
          };
        }),
      deleteProgram: (id) =>
        set((s) => ({
          programs: s.programs.filter((p) => p.id !== id),
          activeProgramId: s.activeProgramId === id ? undefined : s.activeProgramId,
        })),
      setActiveProgram: (id) => set({ activeProgramId: id }),

      startWorkout: (w) =>
        set({ activeWorkout: { ...w, id: uid(), date: new Date().toISOString(), durationSec: 0, startedAt: Date.now() } }),
      updateActiveWorkout: (entries) =>
        set((s) => (s.activeWorkout ? { activeWorkout: { ...s.activeWorkout, entries } } : {})),
      finishWorkout: () => {
        const a = get().activeWorkout;
        if (!a) return undefined;
        const { startedAt, ...rest } = a;
        const log: WorkoutLog = {
          ...rest,
          durationSec: Math.round((Date.now() - startedAt) / 1000),
          entries: rest.entries
            .map((e) => ({ ...e, sets: e.sets.filter((x) => x.done) }))
            .filter((e) => e.sets.length > 0),
        };
        set((s) => ({ workouts: [log, ...s.workouts], activeWorkout: undefined }));
        return log;
      },
      cancelWorkout: () => set({ activeWorkout: undefined }),
      deleteWorkout: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),
      rateWorkout: (id, rating) => set((s) => ({ workouts: s.workouts.map((w) => (w.id === id ? { ...w, rating } : w)) })),

      addFood: (date, e) =>
        set((s) => ({ foodLog: { ...s.foodLog, [date]: [...(s.foodLog[date] ?? []), { ...e, id: uid() }] } })),
      removeFood: (date, id) =>
        set((s) => ({ foodLog: { ...s.foodLog, [date]: (s.foodLog[date] ?? []).filter((x) => x.id !== id) } })),
      addCustomFood: (f) => {
        const id = 'c-' + uid();
        set((s) => ({ customFoods: [...s.customFoods, { ...f, id, custom: true }] }));
        return id;
      },
      saveFood: (f) =>
        set((s) => (s.customFoods.some((x) => x.id === f.id) ? {} : { customFoods: [...s.customFoods, { ...f, custom: true }] })),
      toggleFavorite: (foodId) =>
        set((s) => ({
          favoriteFoods: s.favoriteFoods.includes(foodId)
            ? s.favoriteFoods.filter((x) => x !== foodId)
            : [...s.favoriteFoods, foodId],
        })),

      addActivity: (a) => set((s) => ({ activities: [{ ...a, id: uid() }, ...s.activities] })),
      removeActivity: (id) => set((s) => ({ activities: s.activities.filter((x) => x.id !== id) })),
      toggleFavoriteExercise: (id) =>
        set((s) => ({ favoriteExercises: s.favoriteExercises.includes(id) ? s.favoriteExercises.filter((x) => x !== id) : [...s.favoriteExercises, id] })),
      addHabit: (name, emoji) => set((s) => ({ habits: [...s.habits, { id: uid(), name, emoji }] })),
      removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
      toggleHabit: (date, id) =>
        set((s) => {
          const cur = s.habitLog[date] ?? [];
          return { habitLog: { ...s.habitLog, [date]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } };
        }),
      setCheckIn: (date, c) => set((s) => ({ checkins: { ...s.checkins, [date]: c } })),
      startFast: (goalHours) =>
        set((s) => (s.fasts.some((f) => !f.end) ? {} : { fasts: [{ id: uid(), start: Date.now(), goalHours }, ...s.fasts] })),
      endFast: () => set((s) => ({ fasts: s.fasts.map((f) => (f.end ? f : { ...f, end: Date.now() })) })),
      deleteFast: (id) => set((s) => ({ fasts: s.fasts.filter((f) => f.id !== id) })),
      saveMeal: (name, items) => set((s) => ({ savedMeals: [...s.savedMeals, { id: uid(), name, items }] })),
      deleteSavedMeal: (id) => set((s) => ({ savedMeals: s.savedMeals.filter((m) => m.id !== id) })),
      addFoods: (date, meal, items) =>
        set((s) => ({
          foodLog: { ...s.foodLog, [date]: [...(s.foodLog[date] ?? []), ...items.map((i) => ({ ...i, meal, id: uid() }))] },
        })),
      addPhoto: (p) => set((s) => ({ photos: [...s.photos, { ...p, id: uid() }].sort((a, b) => a.date.localeCompare(b.date)) })),
      deletePhoto: (id) => set((s) => ({ photos: s.photos.filter((x) => x.id !== id) })),
      addShopping: (items) =>
        set((s) => {
          const list = [...s.shopping];
          for (const it of items) {
            const i = it.foodId ? list.findIndex((x) => x.foodId === it.foodId && !x.done) : -1;
            if (i >= 0) list[i] = { ...list[i], grams: (list[i].grams ?? 0) + (it.grams ?? 0) };
            else list.push({ id: uid(), done: false, ...it });
          }
          return { shopping: list };
        }),
      toggleShopping: (id) => set((s) => ({ shopping: s.shopping.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) })),
      removeShopping: (id) => set((s) => ({ shopping: s.shopping.filter((x) => x.id !== id) })),
      clearShopping: (onlyDone) => set((s) => ({ shopping: onlyDone ? s.shopping.filter((x) => !x.done) : [] })),
      setSteps: (date, n, mode = 'set') =>
        set((s) => {
          const cur = s.steps[date] ?? 0;
          const v = mode === 'add' ? cur + n : mode === 'max' ? Math.max(cur, n) : n;
          return { steps: { ...s.steps, [date]: Math.max(0, Math.round(v)) } };
        }),
      addWater: (date, ml) => set((s) => ({ water: { ...s.water, [date]: Math.max(0, (s.water[date] ?? 0) + ml) } })),
      resetAll: () => set((s) => ({ ...initial, settings: s.settings })),
    }),
    {
      name: 'forma-store-v1',
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return {
          ...current,
          ...p,
          settings: { ...current.settings, ...(p.settings ?? {}), ...(p.settings && p.settings.designV !== 2 ? { theme: 'light' as const, designV: 2 } : {}), reminders: { ...DEFAULT_REMINDERS, ...(p.settings?.reminders ?? {}) } },
          profile: { ...current.profile, ...(p.profile ?? {}) },
        };
      },
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
