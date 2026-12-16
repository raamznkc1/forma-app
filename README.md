# FORMA.

**Kişisel fitness koçun.** Antrenmanını kendin kur, vücut ölçülerini takip et, makrolarını say. Android, iOS ve web'de çalışır.

🌐 **Web:** https://raamznkc1.github.io/forma-app/

---

## Özellikler

### 🏋️ Antrenman
- **85+ hareket kütüphanesi.** Bölgeye göre (göğüs, sırt, omuz, kol, bacak, kalça, karın, kardiyo, tüm vücut) ve **evde / salonda** filtresi
- Her hareket için adım adım anlatım, çalışan kaslar, ekipman, önerilen set × tekrar, ipucu ve **benzer hareketler** (ev ↔ salon alternatifi)
- **Bana program yap:** hedef, gün sayısı, süre, yer, seviye ve odak bölgeye göre otomatik program
- **Program editörü:** günleri, hareketleri, set, tekrar ve dinlenme sürelerini sen belirle
- Hazır şablonlar: Tüm Vücut, Üst/Alt, İt/Çek/Bacak, Evde Tüm Vücut, Evde Başlangıç, Kalça & Bacak
- **Program paylaşma:** bağlantıyla arkadaşına gönder, tek dokunuşla içe aktarsın
- **Canlı antrenman kaydı:** önceki seans değerleri, otomatik dinlenme sayacı, hareket değiştirme, hareket notları, **süperset**
- **Hafif gün** (yükleri %10 azalt), hazırlık puanı düşükse otomatik öneri
- Antrenman sonrası **zorluk değerlendirmesi** ve geçmişten **antrenmanı tekrarlama**
- **Plato uyarısı:** rekor kıramadığın hareketleri tespit edip çözüm önerir
- **Haftalık set hedefleri:** her kas için önerilen set aralığına göre hacmin
- **Isınma setleri** ve **aşamalı yüklenme önerisi** (hedef tekrarlar tamamsa ağırlığı artır)
- Kişisel rekor (tahmini 1RM) tespiti, antrenman geçmişi, hacim takibi ve **6 aylık antrenman takvimi**
- **Haftalık kas haritası:** önden/arkadan vücut üzerinde hangi kası ne kadar çalıştırdığın
- **Interval zamanlayıcı:** Tabata, EMOM, HIIT ve devre antrenmanları
- Hesaplayıcılar: 1RM + yüzde tablosu, plaka hesabı, nabız bölgeleri, tempo

### 📏 Vücut
- Kilo, boyun, göğüs, bel, kalça, kol, bacak, baldır ölçümleri
- **ABD Donanması yöntemiyle yağ oranı** (ya da tartı/kaliper değeri)
- BMI, BMR, TDEE, yağsız kütle, ideal kilo aralığı, bel/boy oranı
- Hedefe göre ideal yağ oranı aralığı ve görsel skala
- **Hedef kilo ilerlemesi** ve son 4 haftanın eğilimine göre **tahmini varış tarihi**
- **İlerleme fotoğrafları:** ön / yan / arka, önce–sonra karşılaştırması
- Ölçüm grafikleri, **hareketli ortalama eğilim çizgisi** ve hedef çizgisi

### 🥗 Beslenme
- 125+ besinlik veritabanı, Türk mutfağı dahil (FatSecret tarzı)
- **Open Food Facts ile çevrimiçi arama** ve **barkod okutma** (iOS/Android)
- Öğün bazlı kayıt (kahvaltı, öğle, akşam, ara öğün)
- Kalori ve **protein / karbonhidrat / yağ** hedefleri, halka grafikleri
- Favoriler, son eklenenler, **kayıtlı öğünler** ve **önceki günü kopyalama**
- Kendi besinini ekleme, tarif oluşturma, su takibi
- **Aktivite kaydı:** koşu, bisiklet, yüzme, futbol… MET tabanlı kalori yakımı günlük bütçeye eklenir
- **Adım sayar** (telefon sensörü ya da elle giriş) ve günlük adım hedefi
- **Alışveriş listesi:** kayıtlı öğünlerinin malzemelerinden tek dokunuşla
- **Özel hedefler:** kalori, protein, yağ ve su hedeflerini kendin belirle
- **Aralıklı oruç zamanlayıcısı:** 12:12'den OMAD'a planlar, vücut evreleri ve geçmiş

### 🎯 Koçluk
- Hedefe göre (yağ yakma, kas kazanma, sıkılaşma, güç, kondisyon, sağlık) günlük kalori ve makro hesabı
- **Haftada kaç gün spor yapmalısın?** Hedefine ve deneyimine göre öneri
- **Günlük check-in:** uyku, enerji, kas ağrısı ve ruh haline göre **hazır olma puanı** ve antrenman tavsiyesi
- **7 / 30 günlük rapor:** FORMA puanı, kalori grafiği, enerji dengesi, ortalama makrolar
- 23 başarı rozeti, **haftalık görevler**, haftalık seri, günün ipucu
- **Antrenman günlerini planla**, dinlenme günü hatırlatması
- **Rehber:** yağ yakımı, kas kazanımı, protein, yağ oranı, uyku ve ev antrenmanı üzerine kısa yazılar
- **Hatırlatıcılar** (iOS/Android): antrenman günleri, su, haftalık ölçüm

### ⚙️ Diğer
- **Türkçe / İngilizce**
- **Koyu / açık tema** (ya da sistem teması) ve **6 vurgu rengi**
- **Bugün ekranını özelleştir:** istediğin kartları gizle
- Web sürümü **ana ekrana uygulama olarak eklenebilir** (PWA)
- Veriler yalnızca cihazda saklanır; **yedek alma ve geri yükleme** (JSON), **CSV dışa aktarma** (Excel / Sheets)

---

## Teknoloji

- [Expo](https://expo.dev) + React Native + TypeScript (tek kod tabanı: Android, iOS, web)
- Expo Router (dosya tabanlı navigasyon)
- Zustand + AsyncStorage (cihazda kalıcı veri)
- react-native-svg (grafikler ve ikonlar)

## Geliştirme

```bash
npm install
npm run web       # tarayıcıda aç
npm run android   # Android emülatör / Expo Go
npm run ios       # iOS simülatör / Expo Go (macOS)
npm run typecheck
npm run lint
```

Telefonda denemek için: [Expo Go](https://expo.dev/go) uygulamasını indir, `npx expo start` çalıştır ve QR kodu okut.

## Uygulama olarak yükleme (Android / iOS)

[EAS Build](https://docs.expo.dev/build/introduction/) ile bulutta derlenir, Mac gerekmez:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android   # telefona yüklenebilir APK
npx eas-cli@latest build --profile production --platform ios     # App Store (Apple Developer hesabı gerekir)
```

## Web sitesi

`main` dalına her push'ta GitHub Actions web sürümünü derleyip GitHub Pages'a yayınlar (`.github/workflows/deploy-web.yml`).

## Proje yapısı

```
src/
  app/            ekranlar (Expo Router)
    (tabs)/       Bugün, Antrenman, Beslenme, Vücut, Profil
  components/     arayüz bileşenleri, ikonlar
  data/           hareketler, besinler, şablonlar (+ İngilizce çeviriler)
  lib/            hesaplamalar (BMR, TDEE, yağ oranı, makrolar…) ve hook'lar
  store/          kalıcı uygulama durumu
  i18n.ts         dil desteği
  theme.ts        renk paletleri ve yazı tipleri
```
