import { tx } from '../i18n';
import type { Measurement, WorkoutLog } from '../store/useStore';
import { workoutVolume } from './hooks';

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  progress: number; // 0..1
  value: string;
}

interface Input {
  workouts: WorkoutLog[];
  measurements: Measurement[];
  foodDays: number;
  waterGoalDays: number;
  weekStreak: number;
  programs: number;
  fastsHit: number;
  photos: number;
  habitBest: number;
  activityKcal: number;
  checkins: number;
  recipes: number;
}

const step = (v: number, goal: number) => Math.min(1, v / goal);

export function computeAchievements(i: Input): Achievement[] {
  const n = i.workouts.length;
  const volume = i.workouts.reduce((a, w) => a + workoutVolume(w.entries), 0);
  const minutes = i.workouts.reduce((a, w) => a + w.durationSec, 0) / 60;
  const early = i.workouts.filter((w) => new Date(w.date).getHours() < 8).length;
  const late = i.workouts.filter((w) => new Date(w.date).getHours() >= 21).length;
  const maxSets = Math.max(0, ...i.workouts.map((w) => w.entries.reduce((a, e) => a + e.sets.length, 0)));

  const list: Achievement[] = [
    { id: 'first', icon: '◆', title: tx('İlk Adım', 'First Step'), desc: tx('İlk antrenmanını tamamla', 'Finish your first workout'), progress: step(n, 1), value: `${Math.min(n, 1)}/1` },
    { id: 'ten', icon: '✦', title: tx('Alışkanlık', 'Habit'), desc: tx('10 antrenman tamamla', 'Complete 10 workouts'), progress: step(n, 10), value: `${Math.min(n, 10)}/10` },
    { id: 'fifty', icon: '★', title: tx('Demir İrade', 'Iron Will'), desc: tx('50 antrenman tamamla', 'Complete 50 workouts'), progress: step(n, 50), value: `${Math.min(n, 50)}/50` },
    { id: 'hundred', icon: '♛', title: tx('Efsane', 'Legend'), desc: tx('100 antrenman tamamla', 'Complete 100 workouts'), progress: step(n, 100), value: `${Math.min(n, 100)}/100` },
    { id: 'streak4', icon: '🔥', title: tx('Seri Katil', 'On Fire'), desc: tx('4 hafta üst üste antrenman yap', 'Train 4 weeks in a row'), progress: step(i.weekStreak, 4), value: `${Math.min(i.weekStreak, 4)}/4` },
    { id: 'streak12', icon: '⚡', title: tx('Durdurulamaz', 'Unstoppable'), desc: tx('12 hafta üst üste antrenman yap', 'Train 12 weeks in a row'), progress: step(i.weekStreak, 12), value: `${Math.min(i.weekStreak, 12)}/12` },
    { id: 'ton10', icon: '▲', title: tx('10 Ton Kulübü', '10 Ton Club'), desc: tx('Toplam 10.000 kg kaldır', 'Lift 10,000 kg in total'), progress: step(volume, 10000), value: `${Math.round(Math.min(volume, 10000) / 1000)}/10t` },
    { id: 'ton100', icon: '▰', title: tx('100 Ton Kulübü', '100 Ton Club'), desc: tx('Toplam 100.000 kg kaldır', 'Lift 100,000 kg in total'), progress: step(volume, 100000), value: `${Math.round(Math.min(volume, 100000) / 1000)}/100t` },
    { id: 'hours10', icon: '◷', title: tx('Salon Faresi', 'Gym Rat'), desc: tx('10 saat antrenman yap', 'Train for 10 hours'), progress: step(minutes, 600), value: `${Math.floor(Math.min(minutes, 600) / 60)}/10h` },
    { id: 'early', icon: '☀', title: tx('Erkenci Kuş', 'Early Bird'), desc: tx("Sabah 8'den önce 5 antrenman", '5 workouts before 8 AM'), progress: step(early, 5), value: `${Math.min(early, 5)}/5` },
    { id: 'night', icon: '☾', title: tx('Gece Kuşu', 'Night Owl'), desc: tx("Akşam 9'dan sonra 5 antrenman", '5 workouts after 9 PM'), progress: step(late, 5), value: `${Math.min(late, 5)}/5` },
    { id: 'volume', icon: '▦', title: tx('Hacim Canavarı', 'Volume Beast'), desc: tx('Tek antrenmanda 25 set', '25 sets in one workout'), progress: step(maxSets, 25), value: `${Math.min(maxSets, 25)}/25` },
    { id: 'measure', icon: '◎', title: tx('Ölçüp Biçen', 'Data Driven'), desc: tx('5 ölçüm kaydet', 'Log 5 measurements'), progress: step(i.measurements.length, 5), value: `${Math.min(i.measurements.length, 5)}/5` },
    { id: 'food7', icon: '◐', title: tx('Bilinçli Beslenme', 'Mindful Eater'), desc: tx('7 gün besin kaydı tut', 'Log food for 7 days'), progress: step(i.foodDays, 7), value: `${Math.min(i.foodDays, 7)}/7` },
    { id: 'food30', icon: '●', title: tx('Makro Ustası', 'Macro Master'), desc: tx('30 gün besin kaydı tut', 'Log food for 30 days'), progress: step(i.foodDays, 30), value: `${Math.min(i.foodDays, 30)}/30` },
    { id: 'water', icon: '💧', title: tx('Su Gibi', 'Hydrated'), desc: tx('7 gün su hedefine ulaş', 'Hit your water goal 7 days'), progress: step(i.waterGoalDays, 7), value: `${Math.min(i.waterGoalDays, 7)}/7` },
    { id: 'faster', icon: '◔', title: tx('Sabırlı', 'Patient'), desc: tx('5 orucu hedefine ulaştır', 'Complete 5 fasts'), progress: step(i.fastsHit, 5), value: `${Math.min(i.fastsHit, 5)}/5` },
    { id: 'photo', icon: '◧', title: tx('Önce / Sonra', 'Before / After'), desc: tx('3 ilerleme fotoğrafı ekle', 'Add 3 progress photos'), progress: step(i.photos, 3), value: `${Math.min(i.photos, 3)}/3` },
    { id: 'habit21', icon: '◎', title: tx('21 Gün Kuralı', '21-Day Rule'), desc: tx('Bir alışkanlığı 21 gün sürdür', 'Keep a habit for 21 days'), progress: step(i.habitBest, 21), value: `${Math.min(i.habitBest, 21)}/21` },
    { id: 'burn', icon: '♨', title: tx('Kalori Avcısı', 'Calorie Hunter'), desc: tx('Aktivitelerle 5.000 kcal yak', 'Burn 5,000 kcal with activities'), progress: step(i.activityKcal, 5000), value: `${Math.round(Math.min(i.activityKcal, 5000) / 100) / 10}/5k` },
    { id: 'checkin', icon: '☼', title: tx('Kendini Dinle', 'Self-Aware'), desc: tx('14 gün check-in yap', 'Check in for 14 days'), progress: step(i.checkins, 14), value: `${Math.min(i.checkins, 14)}/14` },
    { id: 'chef', icon: '✿', title: tx('Şef', 'Chef'), desc: tx('Kendi tarifini oluştur', 'Create your own recipe'), progress: step(i.recipes, 1), value: `${Math.min(i.recipes, 1)}/1` },
    { id: 'architect', icon: '⌂', title: tx('Mimar', 'Architect'), desc: tx('Kendi programını oluştur', 'Create your own program'), progress: step(i.programs, 1), value: `${Math.min(i.programs, 1)}/1` },
  ];
  return list;
}
