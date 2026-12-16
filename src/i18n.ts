export type Lang = 'tr' | 'en';

export let lang: Lang = 'tr';

export function applyLang(l: Lang) {
  lang = l;
  // Web'de doğru büyük harf dönüşümü (i → İ) için belge dilini ayarla
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}

/** Satır içi çeviri: tx('Bugün', 'Today') */
export const tx = (tr: string, en: string) => (lang === 'en' ? en : tr);

/** {label, labelEn} gibi nesnelerden aktif dile göre metin seçer */
export const pick = <T extends { label: string; labelEn?: string }>(o: T) => (lang === 'en' && o.labelEn ? o.labelEn : o.label);

export const locale = () => (lang === 'en' ? 'en-US' : 'tr-TR');

export function fmtDate(d: Date | string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  return new Date(d).toLocaleDateString(locale(), opts);
}

export const WEEKDAYS_SHORT = () => (lang === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['P', 'S', 'Ç', 'P', 'C', 'C', 'P']);

export function greeting() {
  const h = new Date().getHours();
  if (h < 5) return tx('İyi geceler', 'Good night');
  if (h < 12) return tx('Günaydın', 'Good morning');
  if (h < 18) return tx('İyi günler', 'Good afternoon');
  return tx('İyi akşamlar', 'Good evening');
}

/** Yüzde biçimi: TR '%18', EN '18%' */
export const pct = (v: number | string) => (lang === 'en' ? `${v}%` : `%${v}`);

/** Sayı biçimi (seçili dile göre binlik ayırıcı) */
export const fmtNum = (n: number) => n.toLocaleString(locale());
