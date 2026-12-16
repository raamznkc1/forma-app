import { tx } from '../i18n';

export type Sex = 'male' | 'female';
export type Goal = 'cut' | 'bulk' | 'recomp' | 'strength' | 'endurance' | 'health';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type Experience = 'beginner' | 'intermediate' | 'advanced';

type Opt<T> = { id: T; label: string; labelEn: string; sub: string; subEn: string };

export const GOALS: Opt<Goal>[] = [
  { id: 'cut', label: 'Yağ Yak', labelEn: 'Lose Fat', sub: 'Kilo ver, kası koru', subEn: 'Drop weight, keep muscle' },
  { id: 'bulk', label: 'Kas Kazan', labelEn: 'Build Muscle', sub: 'Hacim ve kütle', subEn: 'Size and mass' },
  { id: 'recomp', label: 'Sıkılaş', labelEn: 'Recomp', sub: 'Yağ yak + kas kazan', subEn: 'Lose fat + gain muscle' },
  { id: 'strength', label: 'Güçlen', labelEn: 'Get Strong', sub: 'Daha ağır kaldır', subEn: 'Lift heavier' },
  { id: 'endurance', label: 'Kondisyon', labelEn: 'Endurance', sub: 'Dayanıklılık, kardiyo', subEn: 'Stamina, cardio' },
  { id: 'health', label: 'Sağlıklı Kal', labelEn: 'Stay Healthy', sub: 'Genel form', subEn: 'General fitness' },
];

export const ACTIVITIES: (Opt<Activity> & { factor: number })[] = [
  { id: 'sedentary', label: 'Hareketsiz', labelEn: 'Sedentary', sub: 'Masa başı, egzersiz yok', subEn: 'Desk job, no exercise', factor: 1.2 },
  { id: 'light', label: 'Az Hareketli', labelEn: 'Light', sub: 'Haftada 1-3 gün', subEn: '1-3 days a week', factor: 1.375 },
  { id: 'moderate', label: 'Orta', labelEn: 'Moderate', sub: 'Haftada 3-5 gün', subEn: '3-5 days a week', factor: 1.55 },
  { id: 'active', label: 'Aktif', labelEn: 'Active', sub: 'Haftada 6-7 gün', subEn: '6-7 days a week', factor: 1.725 },
  { id: 'athlete', label: 'Sporcu', labelEn: 'Athlete', sub: 'Günde 2 antrenman / fiziksel iş', subEn: 'Twice a day / physical job', factor: 1.9 },
];

export const EXPERIENCES: Opt<Experience>[] = [
  { id: 'beginner', label: 'Yeni Başlıyorum', labelEn: 'Beginner', sub: '0-6 ay', subEn: '0-6 months' },
  { id: 'intermediate', label: 'Orta Seviye', labelEn: 'Intermediate', sub: '6 ay - 2 yıl', subEn: '6 months - 2 years' },
  { id: 'advanced', label: 'İleri Seviye', labelEn: 'Advanced', sub: '2 yıl+', subEn: '2+ years' },
];

export const round = (n: number, d = 0) => {
  const p = Math.pow(10, d);
  return Math.round(n * p) / p;
};

export function bmi(weightKg: number, heightCm: number) {
  const h = heightCm / 100;
  return weightKg / (h * h);
}

export function bmiLabel(v: number) {
  if (v < 18.5) return tx('Zayıf', 'Underweight');
  if (v < 25) return tx('Normal', 'Normal');
  if (v < 30) return tx('Fazla Kilolu', 'Overweight');
  return tx('Obez', 'Obese');
}

/** Mifflin-St Jeor */
export function bmr(sex: Sex, weightKg: number, heightCm: number, age: number) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

/** Katch-McArdle — yağ oranı biliniyorsa daha doğru */
export function bmrKatch(weightKg: number, bodyFatPct: number) {
  const lbm = weightKg * (1 - bodyFatPct / 100);
  return 370 + 21.6 * lbm;
}

export function tdee(bmrValue: number, activity: Activity) {
  const a = ACTIVITIES.find((x) => x.id === activity) ?? ACTIVITIES[2];
  return bmrValue * a.factor;
}

/** ABD Donanması yöntemi (cm) */
export function navyBodyFat(sex: Sex, heightCm: number, neckCm: number, waistCm: number, hipCm?: number) {
  if (sex === 'male') {
    if (waistCm - neckCm <= 0) return NaN;
    return 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  }
  if (!hipCm || waistCm + hipCm - neckCm <= 0) return NaN;
  return 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
}

/** BMI tabanlı tahmin (Deurenberg) — ölçü yoksa */
export function estimateBodyFat(sex: Sex, bmiValue: number, age: number) {
  return 1.2 * bmiValue + 0.23 * age - 10.8 * (sex === 'male' ? 1 : 0) - 5.4;
}

export interface FatCategory {
  label: string;
  min: number;
  max: number;
  color: string;
}

export function fatCategories(sex: Sex): FatCategory[] {
  return sex === 'male'
    ? [
        { label: tx('Temel', 'Essential'), min: 2, max: 5, color: '#5CC8FF' },
        { label: tx('Atletik', 'Athletic'), min: 6, max: 13, color: '#C6FF2E' },
        { label: tx('Fit', 'Fit'), min: 14, max: 17, color: '#9BE05A' },
        { label: tx('Ortalama', 'Average'), min: 18, max: 24, color: '#FFC23D' },
        { label: tx('Yüksek', 'High'), min: 25, max: 45, color: '#FF5A36' },
      ]
    : [
        { label: tx('Temel', 'Essential'), min: 10, max: 13, color: '#5CC8FF' },
        { label: tx('Atletik', 'Athletic'), min: 14, max: 20, color: '#C6FF2E' },
        { label: tx('Fit', 'Fit'), min: 21, max: 24, color: '#9BE05A' },
        { label: tx('Ortalama', 'Average'), min: 25, max: 31, color: '#FFC23D' },
        { label: tx('Yüksek', 'High'), min: 32, max: 50, color: '#FF5A36' },
      ];
}

export function fatCategory(sex: Sex, pct: number) {
  const cats = fatCategories(sex);
  return cats.find((c) => pct <= c.max) ?? cats[cats.length - 1];
}

/** Hedefe göre ideal yağ oranı aralığı */
export function targetBodyFat(sex: Sex, goal: Goal): [number, number] {
  const m: Record<Goal, [number, number]> = {
    cut: [10, 14],
    bulk: [12, 17],
    recomp: [11, 15],
    strength: [13, 18],
    endurance: [8, 13],
    health: [14, 20],
  };
  const w: Record<Goal, [number, number]> = {
    cut: [18, 22],
    bulk: [20, 25],
    recomp: [19, 23],
    strength: [21, 26],
    endurance: [16, 21],
    health: [22, 28],
  };
  return sex === 'male' ? m[goal] : w[goal];
}

export interface FrequencyPlan {
  days: number;
  split: string;
  cardio: string;
  note: string;
}

/** Hedef ve deneyime göre haftalık antrenman sıklığı */
export function weeklyFrequency(goal: Goal, exp: Experience): FrequencyPlan {
  const lvl = exp === 'beginner' ? 0 : exp === 'intermediate' ? 1 : 2;
  const table: Record<Goal, FrequencyPlan[]> = {
    cut: [
      { days: 3, split: tx('Tüm Vücut × 3', 'Full Body × 3'), cardio: tx('2-3 gün, 20-30 dk tempolu yürüyüş', '2-3 days, 20-30 min brisk walk'), note: tx('Kalori açığı + ağırlık antrenmanı kası korur.', 'Calorie deficit + lifting preserves muscle.') },
      { days: 4, split: tx('Üst / Alt × 2', 'Upper / Lower × 2'), cardio: tx('2-3 gün, 2 gün HIIT', '2-3 days, 2 of them HIIT'), note: tx('Kuvveti korumaya odaklan, hacmi biraz azalt.', 'Focus on keeping strength, trim volume a bit.') },
      { days: 5, split: tx('İt / Çek / Bacak + Üst / Alt', 'Push / Pull / Legs + Upper / Lower'), cardio: tx('3-4 gün, eğimli yürüyüş', '3-4 days, incline walking'), note: tx('Günlük adım hedefi: 10.000+.', 'Daily step goal: 10,000+.') },
    ],
    bulk: [
      { days: 3, split: tx('Tüm Vücut × 3', 'Full Body × 3'), cardio: tx('1-2 gün hafif', '1-2 light days'), note: tx('Her antrenmanda ağırlığı ya da tekrarı artırmaya çalış.', 'Try to add weight or reps every session.') },
      { days: 4, split: tx('Üst / Alt × 2', 'Upper / Lower × 2'), cardio: tx('1-2 gün hafif', '1-2 light days'), note: tx('Her kas grubunu haftada 2 kez çalıştır.', 'Train each muscle twice a week.') },
      { days: 5, split: tx('İt / Çek / Bacak / Üst / Alt', 'Push / Pull / Legs / Upper / Lower'), cardio: tx('1-2 gün hafif', '1-2 light days'), note: tx('Kas başına haftalık 12-20 set hedefle.', 'Aim for 12-20 weekly sets per muscle.') },
    ],
    recomp: [
      { days: 3, split: tx('Tüm Vücut × 3', 'Full Body × 3'), cardio: tx('2 gün', '2 days'), note: tx('Yüksek protein (kg başına 2 g) kritik.', 'High protein (2 g per kg) is key.') },
      { days: 4, split: tx('Üst / Alt × 2', 'Upper / Lower × 2'), cardio: tx('2 gün', '2 days'), note: tx('Kaloriyi idame seviyesinde tut.', 'Keep calories at maintenance.') },
      { days: 5, split: tx('İt / Çek / Bacak + Üst / Alt', 'Push / Pull / Legs + Upper / Lower'), cardio: tx('2-3 gün', '2-3 days'), note: tx('Uyku ve toparlanma en az antrenman kadar önemli.', 'Sleep and recovery matter as much as training.') },
    ],
    strength: [
      { days: 3, split: tx('Squat / Bench / Deadlift odaklı Tüm Vücut', 'Squat / Bench / Deadlift Full Body'), cardio: tx('1 gün', '1 day'), note: tx('Düşük tekrar (3-6), uzun dinlenme (2-4 dk).', 'Low reps (3-6), long rest (2-4 min).') },
      { days: 4, split: tx('Üst / Alt (Ağır + Hacim)', 'Upper / Lower (Heavy + Volume)'), cardio: tx('1-2 gün', '1-2 days'), note: tx('Ana hareketlerde doğrusal yükleme uygula.', 'Use linear progression on main lifts.') },
      { days: 4, split: tx('Periyodize Üst / Alt', 'Periodized Upper / Lower'), cardio: tx('1-2 gün', '1-2 days'), note: tx('Her 4-6 haftada bir deload (hafif hafta) yap.', 'Deload every 4-6 weeks.') },
    ],
    endurance: [
      { days: 3, split: tx('2 Kardiyo + 1 Tüm Vücut', '2 Cardio + 1 Full Body'), cardio: tx('3-4 gün, 30-45 dk', '3-4 days, 30-45 min'), note: tx('Kardiyonun %80\'i hafif tempoda olmalı.', '80% of cardio should be easy pace.') },
      { days: 5, split: tx('3 Kardiyo + 2 Tüm Vücut', '3 Cardio + 2 Full Body'), cardio: tx('4-5 gün', '4-5 days'), note: tx('Haftalık süreyi %10\'dan fazla artırma.', 'Don\'t increase weekly volume more than 10%.') },
      { days: 6, split: tx('4 Kardiyo + 2 Kuvvet', '4 Cardio + 2 Strength'), cardio: tx('5-6 gün, aralıklı', '5-6 days, intervals'), note: tx('Haftada 1 uzun, 1 interval antrenman.', 'One long and one interval session a week.') },
    ],
    health: [
      { days: 3, split: tx('Tüm Vücut × 2 + 1 Kardiyo', 'Full Body × 2 + 1 Cardio'), cardio: tx('Haftada 150 dk orta tempo', '150 min/week moderate'), note: tx('Düzenlilik yoğunluktan önemlidir.', 'Consistency beats intensity.') },
      { days: 3, split: tx('Tüm Vücut × 3', 'Full Body × 3'), cardio: tx('Haftada 150 dk', '150 min/week'), note: tx('Mobilite ve esnemeyi ihmal etme.', 'Don\'t skip mobility and stretching.') },
      { days: 4, split: tx('Üst / Alt × 2', 'Upper / Lower × 2'), cardio: tx('Haftada 150 dk', '150 min/week'), note: tx('Haftada en az 1 tam dinlenme günü.', 'At least one full rest day a week.') },
    ],
  };
  return table[goal][lvl];
}

export interface MacroTargets {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** Hedefe göre günlük kalori & makro */
export interface TargetOverrides {
  kcal?: number;
  proteinPerKg?: number;
  fatPct?: number; // 0-1
  waterMl?: number;
}

export function macroTargets(tdeeValue: number, weightKg: number, goal: Goal, o: TargetOverrides = {}): MacroTargets {
  const adj: Record<Goal, number> = {
    cut: -0.2,
    bulk: 0.1,
    recomp: -0.05,
    strength: 0.05,
    endurance: 0,
    health: 0,
  };
  const proteinPerKg: Record<Goal, number> = {
    cut: 2.2,
    bulk: 1.8,
    recomp: 2.0,
    strength: 1.8,
    endurance: 1.6,
    health: 1.4,
  };
  const fatPct: Record<Goal, number> = {
    cut: 0.25,
    bulk: 0.25,
    recomp: 0.27,
    strength: 0.28,
    endurance: 0.22,
    health: 0.3,
  };
  const kcal = o.kcal && o.kcal >= 800 ? Math.round(o.kcal) : Math.round(tdeeValue * (1 + adj[goal]));
  const protein = Math.round(weightKg * (o.proteinPerKg || proteinPerKg[goal]));
  const fat = Math.round((kcal * (o.fatPct || fatPct[goal])) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat };
}

export function waterTargetMl(weightKg: number, trainingDay = false) {
  return Math.round((weightKg * 35 + (trainingDay ? 500 : 0)) / 50) * 50;
}

/** Epley tahmini 1 tekrar maksimum */
export function oneRepMax(weight: number, reps: number) {
  if (reps <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
}

/** Bel / boy oranı — sağlık riski göstergesi */
export function waistToHeight(waist: number, height: number) {
  return waist / height;
}

export function idealWeightRange(heightCm: number): [number, number] {
  const h = heightCm / 100;
  return [round(18.5 * h * h, 1), round(24.9 * h * h, 1)];
}
