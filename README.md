# FORMA.

**Kişisel fitness koçun.** Antrenmanını kendin kur, vücut ölçülerini takip et, makrolarını say. Android, iOS ve web'de çalışır.

🌐 **Web:** https://raamznkc1.github.io/forma-app/

---

## Özellikler

### 🏋️ Antrenman
- **60+ hareket kütüphanesi.** Bölgeye göre (göğüs, sırt, omuz, kol, bacak, kalça, karın, kardiyo, tüm vücut) ve **evde / salonda** filtresi
- Her hareket için adım adım anlatım, çalışan kaslar, ekipman, önerilen set × tekrar ve ipucu
- **Program oluşturucu:** günleri, hareketleri, set, tekrar ve dinlenme sürelerini sen belirle
- Hazır şablonlar: Tüm Vücut, Üst/Alt, İt/Çek/Bacak, Evde Tüm Vücut, Evde Başlangıç, Kalça & Bacak
- **Canlı antrenman kaydı:** önceki seans değerleri, otomatik dinlenme sayacı, set ekleme/çıkarma
- Kişisel rekor (tahmini 1RM) tespiti, antrenman geçmişi ve hacim takibi

### 📏 Vücut
- Kilo, boyun, göğüs, bel, kalça, kol, bacak, baldır ölçümleri
- **ABD Donanması yöntemiyle yağ oranı** (ya da tartı/kaliper değeri)
- BMI, BMR, TDEE, yağsız kütle, ideal kilo aralığı, bel/boy oranı
- Hedefe göre ideal yağ oranı aralığı ve görsel skala
- Ölçüm grafikleri ve geçmiş

### 🥗 Beslenme
- Türk mutfağını da içeren besin veritabanı (FatSecret tarzı)
- Öğün bazlı kayıt (kahvaltı, öğle, akşam, ara öğün)
- Kalori ve **protein / karbonhidrat / yağ** hedefleri, halka grafikleri
- Favoriler, son eklenenler ve **kendi besinini ekleme**
- Su takibi

### 🎯 Kişisel hedefler
- Hedefe göre (yağ yakma, kas kazanma, sıkılaşma, güç, kondisyon, sağlık) günlük kalori ve makro hesabı
- **Haftada kaç gün spor yapmalısın?** Hedefine ve deneyimine göre öneri
- Haftalık seri, günün ipucu

### ⚙️ Diğer
- **Türkçe / İngilizce**
- **Koyu / açık tema** (ya da sistem teması)
- Veriler cihazda saklanır, JSON olarak dışa aktarılabilir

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
