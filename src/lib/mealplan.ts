import { FOODS, macrosFor, type Food } from '../data/foods';
import type { Meal } from '../store/useStore';
import type { MacroTargets } from './calc';

export interface PlanItem {
  food: Food;
  grams: number;
}
export interface PlanMeal {
  meal: Meal;
  items: PlanItem[];
}

type Slot = { ids: string[]; role: 'protein' | 'carb' | 'fat' | 'fixed'; grams?: number };

/** Öğün başına slotlar: her birinden bir besin seçilir */
const TEMPLATE: Record<Meal, { share: number; slots: Slot[] }> = {
  kahvalti: {
    share: 0.25,
    slots: [
      { role: 'protein', ids: ['yumurta', 'haslanmis-yumurta', 'lor', 'suzme-yogurt', 'skyr', 'cottage'] },
      { role: 'carb', ids: ['yulaf', 'tam-ekmek', 'bazlama', 'granola'] },
      { role: 'fixed', ids: ['domates', 'salatalik', 'cilek', 'yaban-mersini', 'muz'], grams: 120 },
      { role: 'fat', ids: ['ceviz', 'badem', 'zeytin', 'fistik-ezmesi'] },
    ],
  },
  ogle: {
    share: 0.3,
    slots: [
      { role: 'protein', ids: ['tavuk-gogus', 'hindi', 'ton', 'kofte', 'tavuk-sis', 'dana-kusbasi'] },
      { role: 'carb', ids: ['bulgur', 'pirinc', 'tam-makarna', 'kinoa', 'karabugday'] },
      { role: 'fixed', ids: ['salata', 'brokoli', 'kabak', 'mantar', 'havuc'], grams: 150 },
      { role: 'fat', ids: ['zeytinyagi', 'avokado'] },
    ],
  },
  aksam: {
    share: 0.3,
    slots: [
      { role: 'protein', ids: ['somon', 'levrek', 'tavuk-but', 'biftek', 'hamsi', 'karides', 'kiyma-az'] },
      { role: 'carb', ids: ['patates', 'tatli-patates', 'bulgur', 'pirinc', 'yesil-mercimek'] },
      { role: 'fixed', ids: ['brokoli', 'salata', 'ispanak', 'zeytinyagli-fasulye', 'biber'], grams: 150 },
      { role: 'fat', ids: ['zeytinyagi', 'avokado'] },
    ],
  },
  ara: {
    share: 0.15,
    slots: [
      { role: 'protein', ids: ['skyr', 'suzme-yogurt', 'whey', 'protein-sut', 'kefir'] },
      { role: 'carb', ids: ['elma', 'muz', 'armut', 'kivi', 'pirinc-patlagi'] },
      { role: 'fat', ids: ['badem', 'findik', 'kaju', 'ceviz'] },
    ],
  },
};

const byId = new Map(FOODS.map((f) => [f.id, f]));
const round5 = (g: number) => Math.max(5, Math.round(g / 5) * 5);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Basit deterministik rastgele (aynı seed → aynı plan) */
function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function generateMealPlan(t: MacroTargets, seed: number): PlanMeal[] {
  const rand = rng(seed * 7919 + 13);
  const pick = (ids: string[]) => {
    const pool = ids.map((id) => byId.get(id)).filter(Boolean) as Food[];
    return pool[Math.floor(rand() * pool.length)];
  };

  return (Object.keys(TEMPLATE) as Meal[]).map((meal) => {
    const { share, slots } = TEMPLATE[meal];
    const kcal = t.kcal * share;
    const protein = t.protein * share;
    const fat = t.fat * share;
    const chosen = slots.map((s) => ({ s, food: pick(s.ids) })).filter((x) => x.food);
    const items: PlanItem[] = [];

    // 1) sabit porsiyonlar (sebze/meyve)
    for (const { s, food } of chosen.filter((x) => x.s.role === 'fixed')) items.push({ food, grams: s.grams ?? food.serving.grams });
    const sum = (k: 'kcal' | 'protein' | 'carbs' | 'fat') => items.reduce((a, i) => a + macrosFor(i.food, i.grams)[k], 0);

    // 2) protein kaynağı: öğün proteininin ~%75'i (diğer besinler de protein içerir)
    const p = chosen.find((x) => x.s.role === 'protein')?.food;
    if (p) {
      const byProtein = ((protein * 0.75 - sum('protein')) / Math.max(1, p.protein)) * 100;
      // yağlı protein kaynakları öğün kalorisinin %40'ını geçmesin
      const byKcal = ((kcal * 0.4) / Math.max(1, p.kcal)) * 100;
      items.push({ food: p, grams: round5(clamp(Math.min(byProtein, byKcal), 30, 300)) });
    }

    // 3) yağ kaynağı: kalan yağ
    const f = chosen.find((x) => x.s.role === 'fat')?.food;
    const fatLeft = fat * 0.85 - sum('fat');
    if (f && fatLeft > 3) items.push({ food: f, grams: round5(clamp((fatLeft / Math.max(1, f.fat)) * 100, 5, 40)) });

    // 4) karbonhidrat kaynağı: kalan kalori
    const c = chosen.find((x) => x.s.role === 'carb')?.food;
    if (c) items.push({ food: c, grams: round5(clamp(((kcal - sum('kcal')) / Math.max(1, c.kcal)) * 100, 30, 400)) });

    // Görüntü sırası: protein, karb, sebze/meyve, yağ
    const order = (x: PlanItem) => (x.food === p ? 0 : x.food === c ? 1 : x.food === f ? 3 : 2);
    return { meal, items: items.sort((a, b) => order(a) - order(b)) };
  });
}

export function planTotals(plan: PlanMeal[]) {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const m of plan)
    for (const i of m.items) {
      const x = macrosFor(i.food, i.grams);
      t.kcal += x.kcal;
      t.protein += x.protein;
      t.carbs += x.carbs;
      t.fat += x.fat;
    }
  return t;
}
