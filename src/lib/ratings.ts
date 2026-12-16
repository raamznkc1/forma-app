import { tx } from '../i18n';

/** Antrenman sonrası zorluk değerlendirmesi (1-5) */
export const RATINGS = [
  { e: '😌', l: () => tx('Çok kolay', 'Too easy') },
  { e: '🙂', l: () => tx('Rahat', 'Easy') },
  { e: '💪', l: () => tx('İyi', 'Solid') },
  { e: '😤', l: () => tx('Zor', 'Hard') },
  { e: '🥵', l: () => tx('Tükeniş', 'Brutal') },
];
