import { lang } from '../i18n';

const TIPS: [string, string][] = [
  ['Kas, antrenmanda değil dinlenirken büyür. 7-9 saat uyku hedefle.', 'Muscle grows while you rest, not while you train. Aim for 7-9 hours of sleep.'],
  ['Her öğünde avuç içi kadar protein almak günlük hedefe ulaşmanın en kolay yolu.', 'A palm-sized protein portion at every meal is the easiest way to hit your daily target.'],
  ['Progressive overload: her hafta ya 1 tekrar ya da biraz ağırlık ekle.', 'Progressive overload: add one rep or a little weight every week.'],
  ['Antrenmandan önce 5-10 dk dinamik ısınma sakatlık riskini azaltır.', 'A 5-10 minute dynamic warm-up before training reduces injury risk.'],
  ['Günlük 8.000-10.000 adım, kardiyo yapmadan da yağ yakımına büyük katkı sağlar.', '8,000-10,000 steps a day add a lot to fat loss, even without cardio.'],
  ['Kilo günlük ±1-2 kg oynar. Haftalık ortalamaya bak, tek güne değil.', 'Body weight swings ±1-2 kg daily. Watch the weekly average, not single days.'],
  ['Kreatin monohidrat en çok araştırılmış ve etkisi kanıtlanmış takviyedir (günde 3-5 g).', 'Creatine monohydrate is the most researched, proven supplement (3-5 g a day).'],
  ['Susuzluk performansı %10\'a kadar düşürebilir. Antrenmanda su şişen yanında olsun.', 'Dehydration can cut performance by up to 10%. Keep a water bottle with you.'],
  ['Mükemmel program yok; sürdürebildiğin program en iyisidir.', 'There is no perfect program; the best one is the one you can stick to.'],
  ['Bileşik hareketler (squat, deadlift, bench, row) zamanının çoğunu almalı.', 'Compound lifts (squat, deadlift, bench, row) should take most of your time.'],
  ['Lif, tokluk hissini uzatır. Her öğüne sebze eklemeyi dene.', 'Fiber keeps you full longer. Try adding vegetables to every meal.'],
  ['Ölçülerini her hafta aynı gün, sabah aç karnına al.', 'Measure yourself on the same day every week, in the morning on an empty stomach.'],
  ['Setler arası dinlenme: kuvvet için 2-3 dk, hipertrofi için 60-90 sn.', 'Rest between sets: 2-3 min for strength, 60-90 s for hypertrophy.'],
  ['Alkol hem kalori hem toparlanma açısından ilerlemeni yavaşlatır.', 'Alcohol slows your progress, both in calories and recovery.'],
];

export function tipOfDay() {
  const day = Math.floor(Date.now() / 864e5);
  const t = TIPS[day % TIPS.length];
  return lang === 'en' ? t[1] : t[0];
}
