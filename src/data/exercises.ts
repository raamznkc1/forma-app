export type Region =
  | 'gogus'
  | 'sirt'
  | 'omuz'
  | 'biceps'
  | 'triceps'
  | 'bacak'
  | 'kalca'
  | 'karin'
  | 'kardiyo'
  | 'tumvucut';

export type Place = 'home' | 'gym';
export type Level = 'baslangic' | 'orta' | 'ileri';

export interface Exercise {
  id: string;
  name: string;
  region: Region;
  places: Place[];
  equipment: string;
  muscles: string;
  level: Level;
  steps: string[];
  tip: string;
  /** önerilen set x tekrar */
  scheme: string;
}

export const REGIONS: { id: Region; label: string; labelEn: string; emoji: string }[] = [
  { id: 'gogus', label: 'Göğüs', labelEn: 'Chest', emoji: '◆' },
  { id: 'sirt', label: 'Sırt', labelEn: 'Back', emoji: '▲' },
  { id: 'omuz', label: 'Omuz', labelEn: 'Shoulders', emoji: '●' },
  { id: 'biceps', label: 'Biceps', labelEn: 'Biceps', emoji: '◗' },
  { id: 'triceps', label: 'Triceps', labelEn: 'Triceps', emoji: '◖' },
  { id: 'bacak', label: 'Bacak', labelEn: 'Legs', emoji: '▮' },
  { id: 'kalca', label: 'Kalça', labelEn: 'Glutes', emoji: '◉' },
  { id: 'karin', label: 'Karın', labelEn: 'Core', emoji: '▦' },
  { id: 'kardiyo', label: 'Kardiyo', labelEn: 'Cardio', emoji: '♥' },
  { id: 'tumvucut', label: 'Tüm Vücut', labelEn: 'Full Body', emoji: '✦' },
];

export const LEVEL_LABEL: Record<Level, string> = {
  baslangic: 'Başlangıç',
  orta: 'Orta',
  ileri: 'İleri',
};

const e = (x: Exercise) => x;

export const EXERCISES: Exercise[] = [
  // ───────── GÖĞÜS ─────────
  e({ id: 'pushup', name: 'Şınav', region: 'gogus', places: ['home', 'gym'], equipment: 'Ekipmansız', muscles: 'Göğüs, ön omuz, triceps', level: 'baslangic', scheme: '3 × 10-20',
    steps: ['Eller omuz genişliğinden biraz açık, vücut düz bir çizgi.', 'Göğüs yere yaklaşana kadar dirsekleri 45° bükerek in.', 'Avuçlarla yeri iterek başlangıca dön.'],
    tip: 'Kalçanı düşürme; karnını ve kalçanı sık.' }),
  e({ id: 'knee-pushup', name: 'Dizüstü Şınav', region: 'gogus', places: ['home'], equipment: 'Ekipmansız', muscles: 'Göğüs, triceps', level: 'baslangic', scheme: '3 × 10-15',
    steps: ['Dizler yerde, gövde dizden başa düz.', 'Göğsü kontrollü şekilde yere indir.', 'İterek yukarı çık.'],
    tip: 'Normal şınava geçiş için ideal.' }),
  e({ id: 'decline-pushup', name: 'Ayak Yüksekte Şınav', region: 'gogus', places: ['home'], equipment: 'Sandalye / koltuk', muscles: 'Üst göğüs, omuz', level: 'orta', scheme: '3 × 8-15',
    steps: ['Ayaklarını sandalyeye koy, ellerin yerde.', 'Başını nötr tutarak göğsünü indir.', 'Güçlü şekilde yukarı it.'],
    tip: 'Ayak ne kadar yüksekse üst göğüs ve omuz o kadar çalışır.' }),
  e({ id: 'bench-press', name: 'Bench Press', region: 'gogus', places: ['gym'], equipment: 'Barbell, sehpa', muscles: 'Göğüs, ön omuz, triceps', level: 'orta', scheme: '4 × 6-10',
    steps: ['Sehpaya uzan, kürek kemiklerini geriye ve aşağı sık.', 'Barı göğüs ucuna kontrollü indir.', 'Ayaklarla yeri iterek barı yukarı pres et.'],
    tip: 'Ağır setlerde mutlaka spotter (yardımcı) kullan.' }),
  e({ id: 'incline-db-press', name: 'İncline Dumbbell Press', region: 'gogus', places: ['gym'], equipment: 'Dumbbell, eğimli sehpa', muscles: 'Üst göğüs, ön omuz', level: 'orta', scheme: '3 × 8-12',
    steps: ['Sehpayı 30-45° eğimle ayarla.', 'Dumbbellları göğüs hizasına indir.', 'Yukarıda hafifçe birleştirerek pres et.'],
    tip: 'Dirsekleri tamamen yana açma, hafif içeride tut.' }),
  e({ id: 'cable-fly', name: 'Cable Fly', region: 'gogus', places: ['gym'], equipment: 'Kablo istasyonu', muscles: 'Göğüs (iç kısım)', level: 'orta', scheme: '3 × 12-15',
    steps: ['Makaraları omuz hizasına ayarla, bir adım öne çık.', 'Dirsekler hafif bükük, kolları önde birleştir.', 'Göğüste esnemeyi hissederek geri aç.'],
    tip: 'Ağırlıktan çok kasılmaya odaklan.' }),
  e({ id: 'dips-chest', name: 'Paralel Bar Dips', region: 'gogus', places: ['gym'], equipment: 'Paralel bar', muscles: 'Alt göğüs, triceps', level: 'ileri', scheme: '3 × 6-12',
    steps: ['Barlarda kollar düz, gövdeni öne eğ.', 'Omuzlar dirsek hizasına gelene kadar in.', 'Kendini yukarı it.'],
    tip: 'Öne eğilmek göğsü, dik durmak tricepsi hedefler.' }),

  // ───────── SIRT ─────────
  e({ id: 'pullup', name: 'Barfiks', region: 'sirt', places: ['home', 'gym'], equipment: 'Barfiks barı', muscles: 'Latissimus, biceps', level: 'ileri', scheme: '4 × 5-10',
    steps: ['Barı omuz genişliğinden biraz geniş, avuçlar önde tut.', 'Göğsünü bara doğru çekerek çenen barı geçsin.', 'Kontrollü şekilde tam aşağı in.'],
    tip: 'Yapamıyorsan bant destekli ya da negatif barfiksle başla.' }),
  e({ id: 'inverted-row', name: 'Masa Altı Row', region: 'sirt', places: ['home'], equipment: 'Sağlam masa', muscles: 'Orta sırt, arka omuz', level: 'baslangic', scheme: '3 × 8-12',
    steps: ['Sağlam bir masanın altına uzan, kenarı tut.', 'Vücudun düz, göğsünü masaya doğru çek.', 'Yavaşça in.'],
    tip: 'Masanın sağlam olduğundan emin ol!' }),
  e({ id: 'superman', name: 'Superman', region: 'sirt', places: ['home'], equipment: 'Ekipmansız', muscles: 'Bel, kalça', level: 'baslangic', scheme: '3 × 12-15',
    steps: ['Yüzüstü uzan, kollar önde.', 'Kol ve bacakları aynı anda yerden kaldır.', '2 sn tut, yavaşça indir.'],
    tip: 'Boynunu fazla geriye bükme.' }),
  e({ id: 'lat-pulldown', name: 'Lat Pulldown', region: 'sirt', places: ['gym'], equipment: 'Lat makinesi', muscles: 'Latissimus, biceps', level: 'baslangic', scheme: '4 × 8-12',
    steps: ['Barı geniş tut, dizleri pedin altına sabitle.', 'Barı üst göğse doğru çek, dirsekleri aşağı indir.', 'Kontrollü şekilde yukarı bırak.'],
    tip: 'Gövdeni sallama, sırtınla çek.' }),
  e({ id: 'barbell-row', name: 'Barbell Row', region: 'sirt', places: ['gym'], equipment: 'Barbell', muscles: 'Orta sırt, lat, arka omuz', level: 'orta', scheme: '4 × 6-10',
    steps: ['Kalçadan eğil, sırt düz, bar dizlerin önünde.', 'Barı göbeğine doğru çek.', 'Kontrollü indir.'],
    tip: 'Belini yuvarlatma; karnını sık.' }),
  e({ id: 'seated-row', name: 'Seated Cable Row', region: 'sirt', places: ['gym'], equipment: 'Kablo makinesi', muscles: 'Orta sırt, romboid', level: 'baslangic', scheme: '3 × 10-12',
    steps: ['Dik otur, tutamağı kavra.', 'Kürek kemiklerini sıkarak karnına çek.', 'Kollar uzayana kadar yavaşça bırak.'],
    tip: 'Göğsünü dik tut, geriye yaslanma.' }),
  e({ id: 'deadlift', name: 'Deadlift', region: 'sirt', places: ['gym'], equipment: 'Barbell', muscles: 'Bel, kalça, hamstring, sırt', level: 'ileri', scheme: '3 × 3-6',
    steps: ['Bar ayak ortasının üstünde, kalça genişliğinde dur.', 'Sırt düz, kalçayı geriye iterek barı kavra.', 'Yeri iterek barı vücuduna yakın kaldır, kalçayı kilitle.'],
    tip: 'Tekniği oturtmadan ağırlık artırma.' }),
  e({ id: 'db-row', name: 'Tek Kol Dumbbell Row', region: 'sirt', places: ['home', 'gym'], equipment: 'Dumbbell / su bidonu', muscles: 'Lat, orta sırt', level: 'baslangic', scheme: '3 × 10-12 (her kol)',
    steps: ['Bir el ve diz sehpada/sandalyede, sırt düz.', 'Ağırlığı kalçana doğru çek.', 'Yavaşça indir.'],
    tip: 'Evde dolu su bidonu ya da çanta kullanabilirsin.' }),

  // ───────── OMUZ ─────────
  e({ id: 'pike-pushup', name: 'Pike Şınav', region: 'omuz', places: ['home'], equipment: 'Ekipmansız', muscles: 'Ön ve yan omuz, triceps', level: 'orta', scheme: '3 × 8-12',
    steps: ['Ters V pozisyonu al, kalça yukarıda.', 'Başını ellerinin arasına doğru indir.', 'İterek yukarı çık.'],
    tip: 'Amuda kalkma şınavına hazırlık hareketi.' }),
  e({ id: 'ohp', name: 'Overhead Press', region: 'omuz', places: ['gym'], equipment: 'Barbell', muscles: 'Omuz, triceps, core', level: 'orta', scheme: '4 × 6-10',
    steps: ['Bar köprücük kemiğinde, ayakta dik dur.', 'Barı başının üstüne pres et.', 'Kontrollü şekilde indir.'],
    tip: 'Kalçanı ve karnını sık, belini aşırı bükme.' }),
  e({ id: 'db-shoulder-press', name: 'Dumbbell Shoulder Press', region: 'omuz', places: ['home', 'gym'], equipment: 'Dumbbell', muscles: 'Ön ve yan omuz', level: 'baslangic', scheme: '3 × 8-12',
    steps: ['Oturarak dumbbellları kulak hizasına getir.', 'Başının üstüne doğru pres et.', 'Yavaşça indir.'],
    tip: 'Sırtını sehpaya yasla.' }),
  e({ id: 'lateral-raise', name: 'Lateral Raise', region: 'omuz', places: ['home', 'gym'], equipment: 'Dumbbell / su şişesi', muscles: 'Yan omuz', level: 'baslangic', scheme: '3 × 12-20',
    steps: ['Ayakta, dumbbelllar yanlarda.', 'Dirsekler hafif bükük, kolları omuz hizasına kaldır.', 'Yavaşça indir.'],
    tip: 'Hafif ağırlık + yüksek tekrar en iyi sonucu verir.' }),
  e({ id: 'face-pull', name: 'Face Pull', region: 'omuz', places: ['gym'], equipment: 'Kablo + ip', muscles: 'Arka omuz, rotator cuff', level: 'baslangic', scheme: '3 × 12-15',
    steps: ['Makarayı yüz hizasına ayarla, ipi tut.', 'İpi yüzüne doğru çek, elleri kulak yanına aç.', 'Kontrollü bırak.'],
    tip: 'Omuz sağlığı için her programda olmalı.' }),
  e({ id: 'reverse-fly', name: 'Reverse Fly', region: 'omuz', places: ['home', 'gym'], equipment: 'Dumbbell', muscles: 'Arka omuz, üst sırt', level: 'baslangic', scheme: '3 × 12-15',
    steps: ['Öne eğil, sırt düz.', 'Kolları yanlara aç, kürek kemiklerini sık.', 'Yavaşça indir.'],
    tip: 'Ağırlık hafif, hareket kontrollü olmalı.' }),

  // ───────── BICEPS ─────────
  e({ id: 'db-curl', name: 'Dumbbell Curl', region: 'biceps', places: ['home', 'gym'], equipment: 'Dumbbell', muscles: 'Biceps', level: 'baslangic', scheme: '3 × 10-12',
    steps: ['Ayakta, avuçlar önde.', 'Dirsekleri sabit tutarak ağırlığı omza kaldır.', 'Yavaşça indir.'],
    tip: 'Gövdeni sallayarak hile yapma.' }),
  e({ id: 'hammer-curl', name: 'Hammer Curl', region: 'biceps', places: ['home', 'gym'], equipment: 'Dumbbell', muscles: 'Biceps, brachialis, ön kol', level: 'baslangic', scheme: '3 × 10-12',
    steps: ['Avuçlar birbirine bakacak şekilde tut.', 'Dirsekten bükerek kaldır.', 'Kontrollü indir.'],
    tip: 'Kol kalınlığı için harika.' }),
  e({ id: 'barbell-curl', name: 'Barbell Curl', region: 'biceps', places: ['gym'], equipment: 'Barbell / EZ bar', muscles: 'Biceps', level: 'baslangic', scheme: '3 × 8-12',
    steps: ['Barı omuz genişliğinde tut.', 'Dirsekleri gövdeye yakın tutarak kaldır.', 'Yavaşça indir.'],
    tip: 'EZ bar bilekleri daha az zorlar.' }),
  e({ id: 'towel-curl', name: 'Havlu Curl', region: 'biceps', places: ['home'], equipment: 'Havlu', muscles: 'Biceps', level: 'baslangic', scheme: '3 × 12-15 (her kol)',
    steps: ['Havluyu ayağının altından geçir, iki ucunu tut.', 'Ayağınla direnç uygula, havluyu yukarı çek.', 'Kontrollü bırak.'],
    tip: 'Direnci ayağınla ayarlayabilirsin.' }),

  // ───────── TRICEPS ─────────
  e({ id: 'bench-dip', name: 'Sandalye Dips', region: 'triceps', places: ['home'], equipment: 'Sandalye', muscles: 'Triceps', level: 'baslangic', scheme: '3 × 10-15',
    steps: ['Ellerin sandalyenin kenarında, bacaklar önde.', 'Dirsekleri 90° bükerek in.', 'Kollarınla yukarı it.'],
    tip: 'Dirsekleri dışa değil geriye bük.' }),
  e({ id: 'diamond-pushup', name: 'Elmas Şınav', region: 'triceps', places: ['home'], equipment: 'Ekipmansız', muscles: 'Triceps, iç göğüs', level: 'orta', scheme: '3 × 8-12',
    steps: ['Başparmak ve işaret parmaklarınla elmas yap.', 'Göğsünü ellerine indir.', 'İterek çık.'],
    tip: 'Zorlanırsan dizlerin üstünde yap.' }),
  e({ id: 'triceps-pushdown', name: 'Triceps Pushdown', region: 'triceps', places: ['gym'], equipment: 'Kablo + ip/bar', muscles: 'Triceps', level: 'baslangic', scheme: '3 × 10-15',
    steps: ['Dirsekler gövdeye yapışık.', 'Kolları tamamen aşağı uzat.', 'Yavaşça geri bırak.'],
    tip: 'Dirseklerini sabit tut.' }),
  e({ id: 'skull-crusher', name: 'Skull Crusher', region: 'triceps', places: ['gym'], equipment: 'EZ bar, sehpa', muscles: 'Triceps (uzun baş)', level: 'orta', scheme: '3 × 8-12',
    steps: ['Sehpaya uzan, barı yukarıda tut.', 'Dirsekleri bükerek barı alnına doğru indir.', 'Kolları uzatarak kaldır.'],
    tip: 'Dirsekleri dışarı açma.' }),
  e({ id: 'overhead-ext', name: 'Overhead Triceps Extension', region: 'triceps', places: ['home', 'gym'], equipment: 'Dumbbell', muscles: 'Triceps', level: 'baslangic', scheme: '3 × 10-12',
    steps: ['Dumbbell iki elle başının üstünde.', 'Başının arkasına doğru indir.', 'Kolları uzatarak kaldır.'],
    tip: 'Dirsekler tavana baksın.' }),

  // ───────── BACAK ─────────
  e({ id: 'squat-bw', name: 'Vücut Ağırlığı Squat', region: 'bacak', places: ['home'], equipment: 'Ekipmansız', muscles: 'Ön bacak, kalça', level: 'baslangic', scheme: '3 × 15-20',
    steps: ['Ayaklar omuz genişliğinde.', 'Kalçanı geriye iterek dizleri bük.', 'Topuklardan iterek kalk.'],
    tip: 'Dizlerin içe çökmesin.' }),
  e({ id: 'back-squat', name: 'Back Squat', region: 'bacak', places: ['gym'], equipment: 'Barbell, squat rack', muscles: 'Quadriceps, kalça, core', level: 'orta', scheme: '4 × 5-8',
    steps: ['Barı üst sırtına yerleştir.', 'Uyluk paralel ya da altına gelene kadar in.', 'Göğüs dik, yukarı it.'],
    tip: 'Güvenlik barlarını mutlaka ayarla.' }),
  e({ id: 'lunge', name: 'Lunge', region: 'bacak', places: ['home', 'gym'], equipment: 'Ekipmansız / dumbbell', muscles: 'Quadriceps, kalça', level: 'baslangic', scheme: '3 × 10-12 (her bacak)',
    steps: ['Büyük bir adım öne at.', 'Arka diz yere yaklaşana kadar in.', 'Ön topuktan iterek geri dön.'],
    tip: 'Gövdeni dik tut.' }),
  e({ id: 'bulgarian', name: 'Bulgarian Split Squat', region: 'bacak', places: ['home', 'gym'], equipment: 'Sandalye / sehpa', muscles: 'Quadriceps, kalça', level: 'orta', scheme: '3 × 8-12 (her bacak)',
    steps: ['Arka ayağın sandalyede.', 'Ön bacakla aşağı in.', 'Ön topuktan iterek kalk.'],
    tip: 'Evde yapılabilecek en etkili bacak hareketlerinden.' }),
  e({ id: 'leg-press', name: 'Leg Press', region: 'bacak', places: ['gym'], equipment: 'Leg press makinesi', muscles: 'Quadriceps, kalça', level: 'baslangic', scheme: '4 × 10-12',
    steps: ['Ayaklar platformda omuz genişliğinde.', 'Dizleri 90° olana kadar bük.', 'Platformu it, dizleri kilitleme.'],
    tip: 'Belin pedden kalkmasın.' }),
  e({ id: 'rdl', name: 'Romanian Deadlift', region: 'bacak', places: ['gym', 'home'], equipment: 'Barbell / dumbbell', muscles: 'Hamstring, kalça', level: 'orta', scheme: '3 × 8-10',
    steps: ['Dizler hafif bükük, ağırlık önde.', 'Kalçayı geriye iterek ağırlığı bacak boyunca indir.', 'Hamstringde gerilmeyi hissedince kalçayı öne it.'],
    tip: 'Sırtın düz kalmalı.' }),
  e({ id: 'leg-curl', name: 'Leg Curl', region: 'bacak', places: ['gym'], equipment: 'Leg curl makinesi', muscles: 'Hamstring', level: 'baslangic', scheme: '3 × 10-15',
    steps: ['Makineye yüzüstü/oturarak yerleş.', 'Topukları kalçana doğru çek.', 'Yavaşça bırak.'],
    tip: 'Kalçanı pedden kaldırma.' }),
  e({ id: 'leg-ext', name: 'Leg Extension', region: 'bacak', places: ['gym'], equipment: 'Leg extension makinesi', muscles: 'Quadriceps', level: 'baslangic', scheme: '3 × 12-15',
    steps: ['Pedi ayak bileğinin önüne ayarla.', 'Bacakları tamamen uzat.', 'Kontrollü indir.'],
    tip: 'Tepede 1 sn sık.' }),
  e({ id: 'calf-raise', name: 'Calf Raise', region: 'bacak', places: ['home', 'gym'], equipment: 'Basamak / makine', muscles: 'Baldır', level: 'baslangic', scheme: '4 × 15-20',
    steps: ['Ayak uçların basamakta.', 'Topukları olabildiğince yükselt.', 'Topukları basamağın altına indir.'],
    tip: 'Tam hareket açıklığı kullan.' }),
  e({ id: 'wall-sit', name: 'Duvarda Oturma', region: 'bacak', places: ['home'], equipment: 'Duvar', muscles: 'Quadriceps', level: 'baslangic', scheme: '3 × 30-60 sn',
    steps: ['Sırtını duvara yasla.', 'Dizler 90° olana kadar kay.', 'Pozisyonu koru.'],
    tip: 'Nefesini tutma.' }),

  // ───────── KALÇA ─────────
  e({ id: 'glute-bridge', name: 'Glute Bridge', region: 'kalca', places: ['home'], equipment: 'Ekipmansız', muscles: 'Kalça, hamstring', level: 'baslangic', scheme: '3 × 15-20',
    steps: ['Sırt üstü uzan, dizler bükük.', 'Kalçanı sıkarak yukarı kaldır.', 'Tepede 2 sn tut, indir.'],
    tip: 'Topuklarından it.' }),
  e({ id: 'hip-thrust', name: 'Hip Thrust', region: 'kalca', places: ['gym'], equipment: 'Barbell, sehpa', muscles: 'Kalça', level: 'orta', scheme: '4 × 8-12',
    steps: ['Sırtın sehpada, bar kalçanda (pedli).', 'Kalçanı tavana doğru it.', 'Tepede sık, kontrollü indir.'],
    tip: 'Çeneni göğsüne yakın tut.' }),
  e({ id: 'donkey-kick', name: 'Donkey Kick', region: 'kalca', places: ['home'], equipment: 'Ekipmansız', muscles: 'Kalça', level: 'baslangic', scheme: '3 × 15 (her bacak)',
    steps: ['Dört ayak pozisyonu al.', 'Bir bacağı dizi bükük şekilde tavana it.', 'Yavaşça indir.'],
    tip: 'Belini bükme, hareket kalçadan.' }),
  e({ id: 'cable-kickback', name: 'Cable Kickback', region: 'kalca', places: ['gym'], equipment: 'Kablo + ayak bilekliği', muscles: 'Kalça', level: 'baslangic', scheme: '3 × 12-15 (her bacak)',
    steps: ['Bilekliği tak, makineye dön.', 'Bacağı geriye doğru it.', 'Kontrollü geri getir.'],
    tip: 'Gövdeni sabit tut.' }),
  e({ id: 'side-lying-abd', name: 'Yan Yatış Bacak Açma', region: 'kalca', places: ['home'], equipment: 'Ekipmansız', muscles: 'Yan kalça (gluteus medius)', level: 'baslangic', scheme: '3 × 15-20 (her bacak)',
    steps: ['Yan yat, bacaklar düz.', 'Üstteki bacağı yukarı kaldır.', 'Yavaşça indir.'],
    tip: 'Ayak ucunu hafif aşağı çevir.' }),

  // ───────── KARIN ─────────
  e({ id: 'plank', name: 'Plank', region: 'karin', places: ['home', 'gym'], equipment: 'Ekipmansız', muscles: 'Core', level: 'baslangic', scheme: '3 × 30-60 sn',
    steps: ['Dirsekler omuz altında.', 'Vücut baştan topuğa düz.', 'Karnını sık ve pozisyonu koru.'],
    tip: 'Kalça ne yukarıda ne aşağıda olsun.' }),
  e({ id: 'crunch', name: 'Crunch', region: 'karin', places: ['home'], equipment: 'Ekipmansız', muscles: 'Üst karın', level: 'baslangic', scheme: '3 × 15-20',
    steps: ['Sırt üstü, dizler bükük.', 'Omuzları yerden kaldırarak karnını sık.', 'Yavaşça in.'],
    tip: 'Boynundan çekme.' }),
  e({ id: 'leg-raise', name: 'Bacak Kaldırma', region: 'karin', places: ['home', 'gym'], equipment: 'Ekipmansız', muscles: 'Alt karın', level: 'orta', scheme: '3 × 10-15',
    steps: ['Sırt üstü uzan, bacaklar düz.', 'Bacakları 90° kaldır.', 'Yere değmeden yavaşça indir.'],
    tip: 'Belin yerden kalkmasın.' }),
  e({ id: 'russian-twist', name: 'Russian Twist', region: 'karin', places: ['home', 'gym'], equipment: 'Ekipmansız / ağırlık', muscles: 'Yan karın', level: 'baslangic', scheme: '3 × 20 (toplam)',
    steps: ['Otur, gövdeni hafif geriye yatır.', 'Ayakları kaldır, gövdeni sağa sola döndür.', 'Kontrolü kaybetme.'],
    tip: 'Hareket gövdeden gelsin, kollardan değil.' }),
  e({ id: 'mountain-climber', name: 'Mountain Climber', region: 'karin', places: ['home', 'gym'], equipment: 'Ekipmansız', muscles: 'Core, kardiyo', level: 'baslangic', scheme: '3 × 30 sn',
    steps: ['Şınav pozisyonu al.', 'Dizleri sırayla göğsüne çek.', 'Tempoyu koru.'],
    tip: 'Kalçanı sabit tut.' }),
  e({ id: 'hanging-knee', name: 'Asılı Diz Çekme', region: 'karin', places: ['gym'], equipment: 'Barfiks barı', muscles: 'Alt karın', level: 'orta', scheme: '3 × 10-15',
    steps: ['Bara asıl.', 'Dizleri göğsüne çek.', 'Sallanmadan indir.'],
    tip: 'Sallanmayı engellemek için yavaş çalış.' }),
  e({ id: 'cable-crunch', name: 'Cable Crunch', region: 'karin', places: ['gym'], equipment: 'Kablo + ip', muscles: 'Karın', level: 'orta', scheme: '3 × 12-15',
    steps: ['Diz çök, ipi başının yanında tut.', 'Karnını bükerek dirsekleri dizlere getir.', 'Kontrollü geri dön.'],
    tip: 'Kalçadan değil, omurgadan bük.' }),

  // ───────── KARDİYO ─────────
  e({ id: 'jumping-jack', name: 'Jumping Jack', region: 'kardiyo', places: ['home'], equipment: 'Ekipmansız', muscles: 'Tüm vücut', level: 'baslangic', scheme: '3 × 45 sn',
    steps: ['Ayakta, kollar yanda.', 'Zıplayarak bacakları aç, kolları başının üstüne kaldır.', 'Zıplayarak başlangıca dön.'],
    tip: 'Isınma için mükemmel.' }),
  e({ id: 'high-knees', name: 'Yüksek Diz', region: 'kardiyo', places: ['home'], equipment: 'Ekipmansız', muscles: 'Kardiyo, kalça fleksörleri', level: 'baslangic', scheme: '3 × 30 sn',
    steps: ['Yerinde koş.', 'Dizleri kalça hizasına kaldır.', 'Kollarını aktif kullan.'],
    tip: 'Ayak uçlarına bas.' }),
  e({ id: 'jump-rope', name: 'İp Atlama', region: 'kardiyo', places: ['home', 'gym'], equipment: 'Atlama ipi', muscles: 'Baldır, kardiyo', level: 'baslangic', scheme: '5 × 1 dk',
    steps: ['İpi bileklerinden çevir.', 'Ayak uçlarında hafif zıpla.', 'Ritmi koru.'],
    tip: 'Dakikada 10-15 kalori yakabilir.' }),
  e({ id: 'treadmill-hiit', name: 'Koşu Bandı HIIT', region: 'kardiyo', places: ['gym'], equipment: 'Koşu bandı', muscles: 'Kardiyo', level: 'orta', scheme: '10 × (30 sn sprint / 60 sn yürüyüş)',
    steps: ['5 dk ısın.', '30 sn yüksek tempo koş.', '60 sn yürü, tekrarla.'],
    tip: 'Haftada 2-3 kez yeterli.' }),
  e({ id: 'incline-walk', name: 'Eğimli Yürüyüş', region: 'kardiyo', places: ['gym'], equipment: 'Koşu bandı', muscles: 'Kardiyo, kalça, baldır', level: 'baslangic', scheme: '20-40 dk',
    steps: ['Eğimi %8-12 yap.', 'Hızı 4.5-6 km/s ayarla.', 'Tutamaklara tutunma.'],
    tip: 'Yağ yakımı için düşük etkili ve etkili.' }),
  e({ id: 'rowing', name: 'Kürek Makinesi', region: 'kardiyo', places: ['gym'], equipment: 'Kürek makinesi', muscles: 'Tüm vücut, kardiyo', level: 'baslangic', scheme: '15-20 dk',
    steps: ['Önce bacaklarla it.', 'Sonra gövdeyi geriye yatır.', 'En son kollarla çek.'],
    tip: 'Gücün %60\'ı bacaklardan gelmeli.' }),
  e({ id: 'bike', name: 'Bisiklet', region: 'kardiyo', places: ['gym'], equipment: 'Sabit bisiklet', muscles: 'Bacak, kardiyo', level: 'baslangic', scheme: '20-45 dk',
    steps: ['Seleyi kalça hizasına ayarla.', 'Sabit tempoda pedal çevir.', 'Direnci kademeli artır.'],
    tip: 'Dizlere dost kardiyo.' }),

  // ───────── TÜM VÜCUT ─────────
  e({ id: 'burpee', name: 'Burpee', region: 'tumvucut', places: ['home', 'gym'], equipment: 'Ekipmansız', muscles: 'Tüm vücut', level: 'orta', scheme: '3 × 10-15',
    steps: ['Çömel, ellerini yere koy.', 'Ayakları geriye at, şınav çek.', 'Ayakları topla ve yukarı zıpla.'],
    tip: 'Yorulunca şınavı atlayabilirsin.' }),
  e({ id: 'kb-swing', name: 'Kettlebell Swing', region: 'tumvucut', places: ['gym', 'home'], equipment: 'Kettlebell', muscles: 'Kalça, hamstring, core, omuz', level: 'orta', scheme: '4 × 15-20',
    steps: ['Kettlebellı bacaklarının arasından geriye savur.', 'Kalçanı patlayıcı şekilde öne it.', 'Kettlebell göğüs hizasına çıksın.'],
    tip: 'Kollarınla değil kalçanla kaldır.' }),
  e({ id: 'thruster', name: 'Thruster', region: 'tumvucut', places: ['gym', 'home'], equipment: 'Dumbbell / barbell', muscles: 'Bacak, omuz', level: 'orta', scheme: '3 × 10-12',
    steps: ['Ağırlık omuzda, squat yap.', 'Kalkarken ağırlığı başının üstüne pres et.', 'İndirip tekrarla.'],
    tip: 'Hareket tek akış halinde olmalı.' }),
  e({ id: 'bear-crawl', name: 'Ayı Yürüyüşü', region: 'tumvucut', places: ['home'], equipment: 'Ekipmansız', muscles: 'Core, omuz, bacak', level: 'baslangic', scheme: '3 × 20 m',
    steps: ['Dört ayak, dizler yerden 5 cm yukarıda.', 'Karşı el ve ayakla ilerle.', 'Kalçanı alçak tut.'],
    tip: 'Sırtında su bardağı varmış gibi düşün.' }),
  e({ id: 'farmer-walk', name: 'Farmer Walk', region: 'tumvucut', places: ['gym', 'home'], equipment: 'Dumbbell / alışveriş poşeti', muscles: 'Kavrama, trapez, core', level: 'baslangic', scheme: '3 × 30-40 m',
    steps: ['Ağır ağırlıkları iki yanda tut.', 'Dik durarak yürü.', 'Omuzları geriye al.'],
    tip: 'Kavrama gücü için harika.' }),
];

export const exerciseById = (id: string) => EXERCISES.find((x) => x.id === id);
