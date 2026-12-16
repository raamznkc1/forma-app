import { tx } from '../i18n';

export interface Article {
  id: string;
  icon: string;
  color: 'lime' | 'coral' | 'sky' | 'amber' | 'violet';
  title: () => string;
  summary: () => string;
  minutes: number;
  sections: () => { h: string; p: string }[];
}

export const ARTICLES: Article[] = [
  {
    id: 'start',
    icon: '◆',
    color: 'lime',
    minutes: 3,
    title: () => tx('Sıfırdan başlamak', 'Starting from zero'),
    summary: () => tx('İlk 8 haftada neye odaklanmalısın?', 'What to focus on in your first 8 weeks'),
    sections: () => [
      {
        h: tx('Az ama düzenli', 'Little but often'),
        p: tx(
          'Haftada 3 gün, 45 dakikalık tüm vücut antrenmanı başlangıç için idealdir. Mükemmel programdan çok, sürdürebildiğin program önemlidir.',
          'Three 45-minute full-body sessions a week is ideal to start. A program you can stick to beats a perfect one.',
        ),
      },
      {
        h: tx('Önce teknik', 'Technique first'),
        p: tx(
          'İlk haftalarda hafif ağırlıkla hareketleri öğren. Her setin sonunda 2-3 tekrar daha yapabilecek gibi bitir (RPE 7-8).',
          'Learn the movements with light weights first. Finish each set feeling you could do 2-3 more reps (RPE 7-8).',
        ),
      },
      {
        h: tx('Aşamalı yüklenme', 'Progressive overload'),
        p: tx(
          'Her hafta biraz daha fazlası: bir tekrar, 2,5 kg ya da bir set. FORMA hedef tekrarları tamamladığında ağırlık artırmanı önerir.',
          'A little more each week: one rep, 2.5 kg or one set. FORMA suggests going heavier when you hit your target reps.',
        ),
      },
      {
        h: tx('Kaydet ve karşılaştır', 'Log and compare'),
        p: tx(
          'Ölçülerini 2 haftada bir, fotoğraflarını ayda bir al. Tartı günden güne oynar; trend önemlidir.',
          'Measure every 2 weeks and take photos monthly. The scale moves day to day; the trend is what matters.',
        ),
      },
    ],
  },
  {
    id: 'fatloss',
    icon: '▼',
    color: 'coral',
    minutes: 4,
    title: () => tx('Yağ yakmanın gerçekleri', 'The truth about fat loss'),
    summary: () => tx('Kalori açığı, protein ve sabır', 'Calorie deficit, protein and patience'),
    sections: () => [
      {
        h: tx('Kalori açığı şart', 'A deficit is required'),
        p: tx(
          'Yağ kaybı için harcadığından az almalısın. Günlük %15-20 açık (yaklaşık 300-500 kcal) haftada 0,5-1 % vücut ağırlığı kaybettirir.',
          'To lose fat you must eat less than you burn. A 15-20% daily deficit (about 300-500 kcal) loses 0.5-1% of body weight per week.',
        ),
      },
      {
        h: tx('Proteini yüksek tut', 'Keep protein high'),
        p: tx(
          'Kilo verirken kilo başına 1,8-2,2 g protein kas kaybını önler ve tok tutar.',
          'While cutting, 1.8-2.2 g of protein per kg protects muscle and keeps you full.',
        ),
      },
      {
        h: tx('Bölgesel yağ yakımı yoktur', 'No spot reduction'),
        p: tx(
          'Mekik karın yağını yakmaz. Yağ tüm vücuttan, genetiğine göre bir sırayla gider. Karın kasları yağ oranı düştükçe görünür.',
          'Crunches do not burn belly fat. Fat comes off everywhere in a genetic order. Abs show up as body fat drops.',
        ),
      },
      {
        h: tx('Ağırlık çalışmayı bırakma', "Don't stop lifting"),
        p: tx(
          'Diyette ağırlık antrenmanı kasını korur. Kardiyo ek kalori yakar ama tek başına yeterli değildir.',
          'Lifting while dieting protects muscle. Cardio adds extra burn but is not enough on its own.',
        ),
      },
    ],
  },
  {
    id: 'muscle',
    icon: '▲',
    color: 'sky',
    minutes: 4,
    title: () => tx('Kas kazanmak', 'Building muscle'),
    summary: () => tx('Hacim, kalori fazlası ve dinlenme', 'Volume, surplus and recovery'),
    sections: () => [
      {
        h: tx('Haftalık hacim', 'Weekly volume'),
        p: tx(
          'Her kas grubu için haftada 10-20 zorlayıcı set hedefle. Bunu 2-3 güne bölmek tek günde yapmaktan daha etkilidir.',
          'Aim for 10-20 hard sets per muscle per week. Splitting them over 2-3 days works better than one big day.',
        ),
      },
      {
        h: tx('Küçük kalori fazlası', 'A small surplus'),
        p: tx(
          'Günlük %5-10 fazla (200-300 kcal) yeterli. Daha fazlası çoğunlukla yağ olarak depolanır. Ayda 0,5-1 kg artış idealdir.',
          'A 5-10% daily surplus (200-300 kcal) is enough. More mostly turns into fat. 0.5-1 kg a month is ideal.',
        ),
      },
      {
        h: tx('Tekrar aralığı', 'Rep ranges'),
        p: tx(
          '6-15 tekrar aralığı kas gelişimi için en verimli bölgedir. Önemli olan setin tükenişe yakın bitmesidir.',
          '6-15 reps is the most efficient range for growth. What matters is finishing close to failure.',
        ),
      },
      {
        h: tx('Uyku ve dinlenme', 'Sleep and recovery'),
        p: tx(
          'Kas antrenmanda değil, dinlenirken büyür. 7-9 saat uyku ve aynı kası art arda iki gün yüklenmemek önemlidir.',
          'Muscle grows during rest, not training. 7-9 hours of sleep and not hammering the same muscle two days in a row matter.',
        ),
      },
    ],
  },
  {
    id: 'protein',
    icon: '◐',
    color: 'amber',
    minutes: 3,
    title: () => tx('Protein rehberi', 'Protein guide'),
    summary: () => tx('Ne kadar, ne zaman, nereden?', 'How much, when and from where'),
    sections: () => [
      {
        h: tx('Ne kadar?', 'How much?'),
        p: tx(
          'Spor yapan biri için kilo başına 1,6-2,2 g. 75 kg biri için günde 120-165 g protein.',
          'For active people, 1.6-2.2 g per kg. For a 75 kg person that is 120-165 g a day.',
        ),
      },
      {
        h: tx('Öğünlere böl', 'Spread it out'),
        p: tx(
          'Günde 3-5 öğünde 25-40 g protein almak, tek seferde almaktan daha verimlidir.',
          '25-40 g of protein over 3-5 meals is more effective than one big serving.',
        ),
      },
      {
        h: tx('Kaynaklar', 'Sources'),
        p: tx(
          'Tavuk göğsü (100 g ≈ 31 g), yumurta (1 adet ≈ 6 g), süzme yoğurt (100 g ≈ 10 g), lor (100 g ≈ 12 g), ton balığı, mercimek ve whey protein.',
          'Chicken breast (100 g ≈ 31 g), eggs (1 ≈ 6 g), strained yogurt (100 g ≈ 10 g), cottage cheese, tuna, lentils and whey protein.',
        ),
      },
    ],
  },
  {
    id: 'bodyfat',
    icon: '◎',
    color: 'violet',
    minutes: 3,
    title: () => tx('Vücut yağ oranı', 'Body fat percentage'),
    summary: () => tx('Hangi oran neye benzer, nasıl ölçülür?', 'What the numbers mean and how to measure'),
    sections: () => [
      {
        h: tx('Aralıklar', 'Ranges'),
        p: tx(
          'Erkek: %6-13 atletik, %14-17 fit, %18-24 ortalama. Kadın: %14-20 atletik, %21-24 fit, %25-31 ortalama. Kadınların doğal olarak daha fazla esansiyel yağı vardır.',
          'Men: 6-13% athletic, 14-17% fit, 18-24% average. Women: 14-20% athletic, 21-24% fit, 25-31% average. Women naturally carry more essential fat.',
        ),
      },
      {
        h: tx('Nasıl ölçülür?', 'How to measure'),
        p: tx(
          'FORMA ABD Donanması yöntemini kullanır: boyun, bel (kadınlarda kalça) ve boy. Sabah aç karnına, mezurayı sıkmadan ölç. Tartıdaki biyoempedans değerleri su durumuna göre çok değişir.',
          'FORMA uses the US Navy method: neck, waist (plus hips for women) and height. Measure in the morning before eating, without squeezing the tape. Bioimpedance scales swing a lot with hydration.',
        ),
      },
      {
        h: tx('Trend > tek ölçüm', 'Trend over single readings'),
        p: tx(
          'Hiçbir yöntem kusursuz değildir; aynı yöntemle düzenli ölçüp eğilime bakmak en doğrusudur.',
          'No method is perfect; measuring the same way regularly and watching the trend is what works.',
        ),
      },
    ],
  },
  {
    id: 'sleep',
    icon: '☾',
    color: 'sky',
    minutes: 2,
    title: () => tx('Uyku ve toparlanma', 'Sleep and recovery'),
    summary: () => tx('Görünmeyen antrenman', 'The invisible workout'),
    sections: () => [
      {
        h: tx('7-9 saat', '7-9 hours'),
        p: tx(
          'Az uyku açlık hormonlarını artırır, gücü ve motivasyonu düşürür. Diyette az uyuyanlar daha çok kas kaybeder.',
          'Short sleep raises hunger hormones and lowers strength and motivation. Dieters who sleep less lose more muscle.',
        ),
      },
      {
        h: tx('Basit kurallar', 'Simple rules'),
        p: tx(
          'Her gün aynı saatte yat-kalk, yatmadan 1 saat önce ekranı azalt, akşam kafeinden kaçın, odayı serin ve karanlık tut.',
          'Keep a fixed sleep schedule, cut screens an hour before bed, avoid caffeine late, keep the room cool and dark.',
        ),
      },
      {
        h: tx('Check-in kullan', 'Use the check-in'),
        p: tx(
          'Bugün ekranındaki check-in uyku ve ağrıya göre hazır olma puanı verir; düşük günlerde yükü azalt.',
          'The Today check-in gives a readiness score from sleep and soreness; go lighter on low days.',
        ),
      },
    ],
  },
  {
    id: 'home',
    icon: '⌂',
    color: 'amber',
    minutes: 3,
    title: () => tx('Evde etkili antrenman', 'Effective home training'),
    summary: () => tx('Ekipmansız da ilerlenir', 'You can progress without equipment'),
    sections: () => [
      {
        h: tx('Zorlaştırmanın yolları', 'Ways to make it harder'),
        p: tx(
          'Ağırlık yoksa: tekrar sayısını artır, tempoyu yavaşlat (3 sn iniş), tek taraflı çalış (Bulgarian squat), dinlenmeyi kısalt.',
          'No weights? Add reps, slow the tempo (3-second lowering), go single-sided (Bulgarian squat), shorten rest.',
        ),
      },
      {
        h: tx('Akıllı ekipman', 'Smart equipment'),
        p: tx(
          'Bir çift ayarlanabilir dumbbell, direnç bandı ve barfiks barı ile salonun %80\'ini evde yapabilirsin.',
          'Adjustable dumbbells, a resistance band and a pull-up bar cover 80% of a gym at home.',
        ),
      },
      {
        h: tx('Kondisyon için', 'For conditioning'),
        p: tx(
          'Interval zamanlayıcıyla Tabata (20/10 × 8) ya da 40/20 HIIT: burpee, mountain climber, jumping jack, squat jump.',
          'Use the interval timer for Tabata (20/10 × 8) or 40/20 HIIT: burpees, mountain climbers, jumping jacks, squat jumps.',
        ),
      },
    ],
  },
];

export const articleById = (id: string) => ARTICLES.find((a) => a.id === id);
