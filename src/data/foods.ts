/** Değerler 100 g (ya da 100 ml) içindir. Kaynak: genel besin tabloları, yaklaşık değerler. */
export interface Food {
  id: string;
  name: string;
  category: FoodCategory;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** yaygın porsiyon */
  serving: { label: string; grams: number };
  custom?: boolean;
}

export type FoodCategory =
  | 'protein'
  | 'sut'
  | 'tahil'
  | 'sebze'
  | 'meyve'
  | 'kuruyemis'
  | 'yemek'
  | 'icecek'
  | 'atistirmalik'
  | 'takviye';

export const FOOD_CATEGORIES: { id: FoodCategory; label: string }[] = [
  { id: 'protein', label: 'Et, Tavuk, Balık, Yumurta' },
  { id: 'sut', label: 'Süt Ürünleri' },
  { id: 'tahil', label: 'Tahıl & Ekmek' },
  { id: 'sebze', label: 'Sebze & Baklagil' },
  { id: 'meyve', label: 'Meyve' },
  { id: 'kuruyemis', label: 'Kuruyemiş & Yağ' },
  { id: 'yemek', label: 'Türk Yemekleri' },
  { id: 'icecek', label: 'İçecek' },
  { id: 'atistirmalik', label: 'Atıştırmalık' },
  { id: 'takviye', label: 'Takviye' },
];

const f = (
  id: string,
  name: string,
  category: FoodCategory,
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  servingLabel: string,
  servingGrams: number,
): Food => ({ id, name, category, kcal, protein, carbs, fat, serving: { label: servingLabel, grams: servingGrams } });

export const FOODS: Food[] = [
  // protein
  f('tavuk-gogus', 'Tavuk Göğsü (ızgara)', 'protein', 165, 31, 0, 3.6, '1 porsiyon', 150),
  f('tavuk-but', 'Tavuk But (derisiz)', 'protein', 177, 24, 0, 8.5, '1 adet', 120),
  f('hindi', 'Hindi Göğüs', 'protein', 135, 30, 0, 1, '1 porsiyon', 120),
  f('kiyma-az', 'Dana Kıyma (az yağlı)', 'protein', 176, 20, 0, 10, '1 porsiyon', 120),
  f('biftek', 'Dana Bonfile', 'protein', 190, 28, 0, 8, '1 porsiyon', 150),
  f('kofte', 'Izgara Köfte', 'protein', 250, 18, 6, 17, '4 adet', 120),
  f('somon', 'Somon', 'protein', 208, 20, 0, 13, '1 dilim', 150),
  f('ton', 'Ton Balığı (suda)', 'protein', 116, 26, 0, 1, '1 kutu', 120),
  f('levrek', 'Levrek', 'protein', 124, 24, 0, 2.6, '1 adet', 200),
  f('yumurta', 'Yumurta', 'protein', 143, 13, 0.7, 10, '1 adet', 55),
  f('yumurta-aki', 'Yumurta Akı', 'protein', 52, 11, 0.7, 0.2, '1 adet', 33),
  f('sucuk', 'Sucuk', 'protein', 452, 18, 2, 41, '5 dilim', 40),

  // süt
  f('sut', 'Süt (yarım yağlı)', 'sut', 47, 3.4, 4.8, 1.6, '1 su bardağı', 200),
  f('yogurt', 'Yoğurt (tam yağlı)', 'sut', 61, 3.5, 4.7, 3.3, '1 kase', 200),
  f('suzme-yogurt', 'Süzme Yoğurt', 'sut', 97, 9, 4, 5, '1 kase', 150),
  f('ayran', 'Ayran', 'sut', 36, 1.7, 2.6, 2, '1 bardak', 250),
  f('beyaz-peynir', 'Beyaz Peynir', 'sut', 264, 17, 2, 21, '1 dilim', 30),
  f('lor', 'Lor Peyniri', 'sut', 90, 12, 3, 3.5, '2 yemek kaşığı', 50),
  f('kasar', 'Kaşar Peyniri', 'sut', 350, 25, 1.5, 27, '1 dilim', 25),
  f('kefir', 'Kefir', 'sut', 55, 3.5, 4.5, 2.5, '1 bardak', 250),

  // tahıl
  f('yulaf', 'Yulaf Ezmesi', 'tahil', 379, 13, 67, 6.5, '1 kase', 50),
  f('pirinc', 'Pirinç Pilavı', 'tahil', 160, 3, 30, 3, '1 porsiyon', 180),
  f('bulgur', 'Bulgur Pilavı', 'tahil', 120, 3.5, 22, 2.5, '1 porsiyon', 180),
  f('makarna', 'Makarna (haşlanmış)', 'tahil', 158, 5.8, 31, 0.9, '1 porsiyon', 180),
  f('tam-ekmek', 'Tam Buğday Ekmeği', 'tahil', 247, 13, 41, 3.4, '1 dilim', 30),
  f('beyaz-ekmek', 'Beyaz Ekmek', 'tahil', 265, 9, 49, 3.2, '1 dilim', 30),
  f('lavas', 'Lavaş', 'tahil', 275, 9, 55, 1.5, '1 adet', 60),
  f('patates', 'Haşlanmış Patates', 'tahil', 87, 1.9, 20, 0.1, '1 orta boy', 150),
  f('tatli-patates', 'Tatlı Patates', 'tahil', 90, 2, 21, 0.2, '1 orta boy', 150),
  f('pirinc-patlagi', 'Pirinç Patlağı', 'tahil', 387, 8, 81, 2.8, '1 adet', 9),

  // sebze & baklagil
  f('brokoli', 'Brokoli', 'sebze', 34, 2.8, 7, 0.4, '1 kase', 90),
  f('salata', 'Karışık Salata', 'sebze', 20, 1.2, 3.5, 0.2, '1 kase', 150),
  f('domates', 'Domates', 'sebze', 18, 0.9, 3.9, 0.2, '1 adet', 120),
  f('salatalik', 'Salatalık', 'sebze', 15, 0.7, 3.6, 0.1, '1 adet', 150),
  f('ispanak', 'Ispanak Yemeği', 'sebze', 70, 3, 5, 4, '1 porsiyon', 200),
  f('mercimek-corba', 'Mercimek Çorbası', 'sebze', 60, 3.5, 9, 1.3, '1 kase', 250),
  f('nohut', 'Nohut (haşlanmış)', 'sebze', 164, 8.9, 27, 2.6, '1 porsiyon', 150),
  f('kuru-fasulye', 'Kuru Fasulye Yemeği', 'sebze', 110, 6, 15, 3, '1 porsiyon', 250),

  // meyve
  f('muz', 'Muz', 'meyve', 89, 1.1, 23, 0.3, '1 orta boy', 120),
  f('elma', 'Elma', 'meyve', 52, 0.3, 14, 0.2, '1 orta boy', 180),
  f('portakal', 'Portakal', 'meyve', 47, 0.9, 12, 0.1, '1 orta boy', 150),
  f('cilek', 'Çilek', 'meyve', 32, 0.7, 7.7, 0.3, '1 kase', 150),
  f('hurma', 'Hurma', 'meyve', 277, 1.8, 75, 0.2, '1 adet', 8),
  f('karpuz', 'Karpuz', 'meyve', 30, 0.6, 7.6, 0.2, '1 dilim', 300),

  // kuruyemiş & yağ
  f('badem', 'Badem', 'kuruyemis', 579, 21, 22, 50, '1 avuç', 25),
  f('ceviz', 'Ceviz', 'kuruyemis', 654, 15, 14, 65, '3 adet', 20),
  f('fistik-ezmesi', 'Fıstık Ezmesi', 'kuruyemis', 588, 25, 20, 50, '1 yemek kaşığı', 16),
  f('zeytinyagi', 'Zeytinyağı', 'kuruyemis', 884, 0, 0, 100, '1 yemek kaşığı', 10),
  f('zeytin', 'Siyah Zeytin', 'kuruyemis', 115, 0.8, 6, 11, '5 adet', 20),
  f('avokado', 'Avokado', 'kuruyemis', 160, 2, 9, 15, 'yarım adet', 100),

  // Türk yemekleri
  f('menemen', 'Menemen', 'yemek', 110, 6, 4, 8, '1 porsiyon', 200),
  f('mantı', 'Mantı', 'yemek', 190, 8, 24, 7, '1 porsiyon', 250),
  f('lahmacun', 'Lahmacun', 'yemek', 230, 10, 31, 7, '1 adet', 130),
  f('doner-tavuk', 'Tavuk Döner (porsiyon)', 'yemek', 190, 20, 6, 10, '1 porsiyon', 150),
  f('tavuk-durum', 'Tavuk Dürüm', 'yemek', 220, 13, 23, 8, '1 adet', 250),
  f('karniyarik', 'Karnıyarık', 'yemek', 130, 5, 7, 9, '1 adet', 200),
  f('kisir', 'Kısır', 'yemek', 150, 3.5, 22, 5.5, '1 porsiyon', 150),
  f('simit', 'Simit', 'yemek', 300, 9, 52, 6, '1 adet', 100),
  f('pide', 'Kıymalı Pide', 'yemek', 240, 11, 30, 8, '1 adet', 300),
  f('iskender', 'İskender', 'yemek', 200, 11, 12, 12, '1 porsiyon', 350),
  f('baklava', 'Baklava', 'yemek', 430, 6, 50, 23, '1 dilim', 40),

  // içecek
  f('cay', 'Çay (şekersiz)', 'icecek', 1, 0, 0.2, 0, '1 bardak', 100),
  f('turk-kahvesi', 'Türk Kahvesi (sade)', 'icecek', 5, 0.3, 0.6, 0.2, '1 fincan', 70),
  f('latte', 'Latte', 'icecek', 54, 3, 5, 2.3, '1 orta boy', 350),
  f('kola', 'Kola', 'icecek', 42, 0, 10.6, 0, '1 kutu', 330),
  f('portakal-suyu', 'Portakal Suyu', 'icecek', 45, 0.7, 10, 0.2, '1 bardak', 200),

  // atıştırmalık
  f('bitter', 'Bitter Çikolata (%70)', 'atistirmalik', 598, 7.8, 46, 43, '2 kare', 20),
  f('protein-bar', 'Protein Bar', 'atistirmalik', 360, 30, 35, 10, '1 adet', 60),
  f('cips', 'Patates Cipsi', 'atistirmalik', 536, 7, 53, 35, '1 küçük paket', 40),

  // takviye
  f('whey', 'Whey Protein', 'takviye', 380, 78, 8, 5, '1 ölçek', 30),
  f('kazein', 'Kazein Protein', 'takviye', 360, 80, 6, 2, '1 ölçek', 30),
  f('kreatin', 'Kreatin', 'takviye', 0, 0, 0, 0, '1 ölçek', 5),
  // ek besinler
  f('tavuk-sis', 'Tavuk Şiş', 'protein', 165, 27, 2, 5.5, '1 şiş', 120),
  f('dana-kusbasi', 'Dana Kuşbaşı', 'protein', 215, 26, 0, 12, '1 porsiyon', 150),
  f('hamsi', 'Hamsi (ızgara)', 'protein', 180, 20, 0, 11, '1 porsiyon', 150),
  f('karides', 'Karides', 'protein', 99, 24, 0.2, 0.3, '1 porsiyon', 120),
  f('haslanmis-yumurta', 'Haşlanmış Yumurta', 'protein', 155, 13, 1.1, 11, '1 adet', 50),
  f('pastirma', 'Pastırma', 'protein', 250, 30, 1, 14, '5 dilim', 40),
  f('tulum', 'Tulum Peyniri', 'sut', 340, 22, 2, 27, '1 dilim', 30),
  f('labne', 'Labne', 'sut', 200, 6, 4, 18, '1 yemek kaşığı', 20),
  f('skyr', 'Skyr / Yüksek Proteinli Yoğurt', 'sut', 65, 11, 4, 0.2, '1 kase', 170),
  f('cottage', 'Cottage Peyniri', 'sut', 98, 11, 3.4, 4.3, '1 kase', 150),
  f('karabugday', 'Karabuğday (haşlanmış)', 'tahil', 92, 3.4, 20, 0.6, '1 kase', 170),
  f('kinoa', 'Kinoa (haşlanmış)', 'tahil', 120, 4.4, 21, 1.9, '1 kase', 185),
  f('tam-makarna', 'Tam Buğday Makarna (pişmiş)', 'tahil', 149, 6, 30, 1.7, '1 tabak', 200),
  f('bazlama', 'Bazlama', 'tahil', 280, 9, 54, 3, '1 adet', 120),
  f('corn-flakes', 'Mısır Gevreği', 'tahil', 357, 7.5, 84, 0.4, '1 kase', 40),
  f('granola', 'Granola', 'tahil', 470, 10, 64, 20, '1 kase', 50),
  f('nohut-haslama', 'Nohut (haşlanmış)', 'sebze', 164, 8.9, 27, 2.6, '1 kase', 160),
  f('yesil-mercimek', 'Yeşil Mercimek (haşlanmış)', 'sebze', 116, 9, 20, 0.4, '1 kase', 200),
  f('havuc', 'Havuç', 'sebze', 41, 0.9, 10, 0.2, '1 adet', 70),
  f('kabak', 'Kabak', 'sebze', 17, 1.2, 3.1, 0.3, '1 adet', 200),
  f('mantar', 'Mantar', 'sebze', 22, 3.1, 3.3, 0.3, '1 kase', 100),
  f('biber', 'Kırmızı Biber', 'sebze', 31, 1, 6, 0.3, '1 adet', 120),
  f('zeytinyagli-fasulye', 'Zeytinyağlı Taze Fasulye', 'yemek', 95, 2, 8, 6, '1 porsiyon', 200),
  f('tavuk-sote', 'Tavuk Sote', 'yemek', 140, 16, 5, 6, '1 porsiyon', 250),
  f('etli-nohut', 'Etli Nohut', 'yemek', 150, 10, 14, 6, '1 porsiyon', 250),
  f('yayla-corbasi', 'Yayla Çorbası', 'yemek', 65, 3, 8, 2.2, '1 kase', 250),
  f('ezogelin', 'Ezogelin Çorbası', 'yemek', 70, 3.5, 10, 2, '1 kase', 250),
  f('borek', 'Su Böreği', 'yemek', 280, 10, 25, 16, '1 dilim', 120),
  f('gozleme', 'Peynirli Gözleme', 'yemek', 250, 10, 30, 10, '1 adet', 200),
  f('adana', 'Adana Kebap', 'yemek', 280, 18, 2, 22, '1 porsiyon', 180),
  f('dolma', 'Zeytinyağlı Yaprak Sarma', 'yemek', 180, 3, 22, 9, '5 adet', 100),
  f('sutlac', 'Sütlaç', 'atistirmalik', 130, 3.5, 22, 3, '1 kase', 150),
  f('kuru-kayisi', 'Kuru Kayısı', 'meyve', 241, 3.4, 63, 0.5, '5 adet', 40),
  f('uzum', 'Üzüm', 'meyve', 69, 0.7, 18, 0.2, '1 kase', 150),
  f('armut', 'Armut', 'meyve', 57, 0.4, 15, 0.1, '1 adet', 180),
  f('kivi', 'Kivi', 'meyve', 61, 1.1, 15, 0.5, '1 adet', 75),
  f('yaban-mersini', 'Yaban Mersini', 'meyve', 57, 0.7, 14, 0.3, '1 kase', 150),
  f('findik', 'Fındık', 'kuruyemis', 628, 15, 17, 61, '1 avuç', 30),
  f('kaju', 'Kaju', 'kuruyemis', 553, 18, 30, 44, '1 avuç', 30),
  f('tahin', 'Tahin', 'kuruyemis', 595, 17, 21, 54, '1 yemek kaşığı', 15),
  f('pekmez', 'Üzüm Pekmezi', 'kuruyemis', 293, 0.5, 74, 0.1, '1 yemek kaşığı', 20),
  f('bal', 'Bal', 'kuruyemis', 304, 0.3, 82, 0, '1 yemek kaşığı', 20),
  f('tereyagi', 'Tereyağı', 'kuruyemis', 717, 0.9, 0.1, 81, '1 yemek kaşığı', 10),
  f('chia', 'Chia Tohumu', 'kuruyemis', 486, 17, 42, 31, '1 yemek kaşığı', 12),
  f('protein-sut', 'Proteinli Süt', 'icecek', 60, 7, 5, 1.2, '1 kutu', 330),
  f('badem-sutu', 'Badem Sütü (şekersiz)', 'icecek', 15, 0.5, 0.3, 1.1, '1 bardak', 250),
  f('smoothie', 'Muzlu Süt', 'icecek', 85, 3.3, 14, 1.8, '1 bardak', 250),
  f('enerji-icecegi', 'Enerji İçeceği', 'icecek', 45, 0, 11, 0, '1 kutu', 250),
  f('pirinc-keki', 'Pirinç Patlağı Keki', 'atistirmalik', 387, 8, 81, 2.8, '2 adet', 18),
  f('kraker', 'Tuzlu Kraker', 'atistirmalik', 450, 9, 68, 16, '1 küçük paket', 40),
  f('dondurma', 'Dondurma', 'atistirmalik', 207, 3.5, 24, 11, '2 top', 100),
  f('lokum', 'Lokum', 'atistirmalik', 360, 0.2, 89, 0.5, '2 adet', 30),
];

export const macrosFor = (food: Food, grams: number) => {
  const r = grams / 100;
  return {
    kcal: food.kcal * r,
    protein: food.protein * r,
    carbs: food.carbs * r,
    fat: food.fat * r,
  };
};
