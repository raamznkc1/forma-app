import { EXERCISES, type Level, type Place, type Region } from '../data/exercises';
import { PROGRAM_COLORS } from '../data/templates';
import { tx } from '../i18n';
import { uid, type Program, type ProgramExercise } from '../store/useStore';
import type { Experience, Goal } from './calc';

export interface GenInput {
  goal: Goal;
  days: number; // 2-6
  place: Place;
  experience: Experience;
  minutes: number; // 30 / 45 / 60 / 75
  focus?: Region; // ekstra hacim verilecek bölge
  seed?: number; // farklı varyasyon için
}

type DayKind = 'full' | 'upper' | 'lower' | 'push' | 'pull' | 'legs';

const SLOTS: Record<DayKind, Region[]> = {
  full: ['bacak', 'gogus', 'sirt', 'kalca', 'omuz', 'karin', 'biceps', 'triceps'],
  upper: ['gogus', 'sirt', 'omuz', 'sirt', 'gogus', 'biceps', 'triceps', 'omuz'],
  lower: ['bacak', 'kalca', 'bacak', 'bacak', 'karin', 'kalca', 'karin'],
  push: ['gogus', 'omuz', 'gogus', 'triceps', 'omuz', 'triceps'],
  pull: ['sirt', 'sirt', 'omuz', 'biceps', 'sirt', 'biceps', 'karin'],
  legs: ['bacak', 'kalca', 'bacak', 'bacak', 'kalca', 'karin'],
};

const DAY_NAME: Record<DayKind, () => string> = {
  full: () => tx('Tüm Vücut', 'Full Body'),
  upper: () => tx('Üst Vücut', 'Upper'),
  lower: () => tx('Alt Vücut', 'Lower'),
  push: () => tx('İtiş', 'Push'),
  pull: () => tx('Çekiş', 'Pull'),
  legs: () => tx('Bacak', 'Legs'),
};

function split(days: number, exp: Experience): DayKind[] {
  if (days <= 3 || exp === 'beginner') return Array(Math.min(days, exp === 'beginner' ? 4 : 3)).fill('full');
  if (days === 4) return ['upper', 'lower', 'upper', 'lower'];
  if (days === 5) return ['upper', 'lower', 'push', 'pull', 'legs'];
  return ['push', 'pull', 'legs', 'push', 'pull', 'legs'];
}

const LEVEL_RANK: Record<Level, number> = { baslangic: 0, orta: 1, ileri: 2 };
const EXP_RANK: Record<Experience, number> = { beginner: 0, intermediate: 1, advanced: 2 };

function scheme(goal: Goal, compound: boolean): Omit<ProgramExercise, 'exerciseId'> {
  switch (goal) {
    case 'strength':
      return compound ? { sets: 5, reps: '5', restSec: 180 } : { sets: 3, reps: '8', restSec: 90 };
    case 'bulk':
      return compound ? { sets: 4, reps: '6-8', restSec: 120 } : { sets: 3, reps: '10-12', restSec: 75 };
    case 'cut':
      return compound ? { sets: 3, reps: '8-10', restSec: 90 } : { sets: 3, reps: '12-15', restSec: 45 };
    case 'endurance':
      return { sets: 3, reps: compound ? '12-15' : '15-20', restSec: 45 };
    case 'recomp':
      return compound ? { sets: 4, reps: '8', restSec: 120 } : { sets: 3, reps: '12', restSec: 60 };
    default:
      return compound ? { sets: 3, reps: '10', restSec: 90 } : { sets: 2, reps: '12-15', restSec: 60 };
  }
}

/** İlk iki hareket ağır/bileşik kabul edilir */
const COMPOUND = new Set([
  'back-squat', 'deadlift', 'bench-press', 'ohp', 'barbell-row', 'pullup', 'leg-press', 'hip-thrust', 'rdl',
  'incline-db-press', 'squat-bw', 'gogus', 'bulgarian', 'decline-pushup', 'pike-pushup', 'glute-bridge', 'db-row', 'seated-row', 'goblet-squat', 'lat-pulldown', 'db-shoulder-press', 'dips-chest', 'inverted-row', 'thruster',
]);

const exerciseRegion = (id: string) => EXERCISES.find((e) => e.id === id)?.region;

export function generateProgram(input: GenInput): Program {
  const kinds = split(input.days, input.experience);
  const maxLevel = EXP_RANK[input.experience];
  const perDay = Math.max(4, Math.min(8, Math.round(input.minutes / 9)));
  const pool = (r: Region) =>
    EXERCISES.filter((e) => e.region === r && e.places.includes(input.place) && LEVEL_RANK[e.level] <= maxLevel + 1);
  const usage = new Map<string, number>();
  const seenKind = new Map<DayKind, number>();

  const days = kinds.map((kind, di) => {
    const occurrence = seenKind.get(kind) ?? 0;
    seenKind.set(kind, occurrence + 1);
    let slots = [...SLOTS[kind]];
    if (input.focus && !slots.includes(input.focus) && input.focus !== 'kardiyo') slots.splice(2, 0, input.focus);
    else if (input.focus) slots.splice(1, 0, input.focus);
    slots = slots.slice(0, perDay);

    const chosen: ProgramExercise[] = [];
    const used = new Set<string>();
    slots.forEach((region) => {
      const list = pool(region).filter((e) => !used.has(e.id));
      if (!list.length) return;
      // aynı gün tipinin farklı tekrarlarında farklı hareketler seç
      // bileşik hareketler önce, sonra az kullanılanlar
      const sorted = [...list].sort(
        (a, b) => Number(COMPOUND.has(b.id)) - Number(COMPOUND.has(a.id)) || (usage.get(a.id) ?? 0) - (usage.get(b.id) ?? 0),
      );
      const firstOfRegion = !chosen.some((c) => exerciseRegion(c.exerciseId) === region);
      const window = firstOfRegion ? Math.min(2, sorted.length) : sorted.length;
      const pick = sorted[(occurrence + (input.seed ?? 0)) % window] ?? sorted[0];
      used.add(pick.id);
      usage.set(pick.id, (usage.get(pick.id) ?? 0) + 1);
      const isCompound = COMPOUND.has(pick.id) && chosen.length < 3;
      chosen.push({ exerciseId: pick.id, ...scheme(input.goal, isCompound) });
    });

    // Yağ yakımı / kondisyon hedefinde gün sonuna kardiyo finisher
    if (input.goal === 'cut' || input.goal === 'endurance') {
      const cardio = pool('kardiyo').concat(pool('tumvucut'));
      const c = cardio[di % Math.max(1, cardio.length)];
      if (c && !used.has(c.id)) chosen.push({ exerciseId: c.id, sets: 1, reps: tx('10 dk', '10 min'), restSec: 0 });
    }

    const letter = String.fromCharCode(65 + di);
    return { id: uid(), name: `${letter} · ${DAY_NAME[kind]()}`, exercises: chosen };
  });

  const splitName =
    kinds[0] === 'full' ? tx('Tüm Vücut', 'Full Body') : input.days === 4 ? tx('Üst/Alt', 'Upper/Lower') : input.days === 5 ? 'UL + PPL' : 'PPL';

  return {
    id: uid(),
    name: `${tx('Kişisel', 'Custom')} ${splitName} ${kinds.length}${tx('G', 'D')}`,
    color: PROGRAM_COLORS[Math.floor(Math.random() * PROGRAM_COLORS.length)],
    createdAt: new Date().toISOString(),
    days,
  };
}
