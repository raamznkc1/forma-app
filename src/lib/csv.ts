import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { exerciseById } from '../data/exercises';
import { loc } from '../data/exercises.en';
import { FOODS, macrosFor, type Food } from '../data/foods';
import { foodName } from '../data/foods.en';
import { useStore } from '../store/useStore';
import { oneRepMax, round } from './calc';

export type CsvKind = 'workouts' | 'measurements' | 'nutrition';

/** Excel/Sheets uyumlu hücre: ; , " veya satır sonu varsa tırnakla */
const cell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const rows = (head: string[], body: unknown[][]) => [head, ...body].map((r) => r.map(cell).join(',')).join('\n');

export function buildCsv(kind: CsvKind): string {
  const s = useStore.getState();
  if (kind === 'workouts') {
    const body: unknown[][] = [];
    for (const w of [...s.workouts].sort((a, b) => a.date.localeCompare(b.date))) {
      w.entries.forEach((e) => {
        const ex = exerciseById(e.exerciseId);
        e.sets.forEach((st, i) => {
          body.push([
            w.date.slice(0, 10),
            w.title,
            ex ? loc(ex).name : e.exerciseId,
            i + 1,
            st.weight,
            st.reps,
            st.weight > 0 && st.reps > 0 ? round(oneRepMax(st.weight, st.reps), 1) : '',
            Math.round(w.durationSec / 60),
            w.rating ?? '',
          ]);
        });
      });
    }
    return rows(['date', 'workout', 'exercise', 'set', 'weight_kg', 'reps', 'e1rm_kg', 'duration_min', 'rating'], body);
  }
  if (kind === 'measurements') {
    const keys = ['weight', 'bodyFat', 'neck', 'chest', 'waist', 'hip', 'arm', 'thigh', 'calf'] as const;
    return rows(
      ['date', ...keys, 'note'],
      [...s.measurements].sort((a, b) => a.date.localeCompare(b.date)).map((m) => [m.date.slice(0, 10), ...keys.map((k) => m[k] ?? ''), m.note ?? '']),
    );
  }
  const all = new Map<string, Food>([...s.customFoods, ...FOODS].map((f) => [f.id, f]));
  const body: unknown[][] = [];
  for (const date of Object.keys(s.foodLog).sort()) {
    for (const e of s.foodLog[date]) {
      const f = all.get(e.foodId);
      if (!f) continue;
      const m = macrosFor(f, e.grams);
      body.push([date, e.meal, foodName(f), e.grams, Math.round(m.kcal), round(m.protein, 1), round(m.carbs, 1), round(m.fat, 1)]);
    }
  }
  return rows(['date', 'meal', 'food', 'grams', 'kcal', 'protein_g', 'carbs_g', 'fat_g'], body);
}

export async function exportCsv(kind: CsvKind) {
  // BOM: Excel'in Türkçe karakterleri doğru açması için
  const csv = '\uFEFF' + buildCsv(kind);
  const name = `forma-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
  if (Platform.OS === 'web') {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(csv);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'FORMA' });
}
