import { tx } from '../i18n';
import type { Meal } from '../store/useStore';

export const MEALS: { id: Meal; label: () => string; emoji: string }[] = [
  { id: 'kahvalti', label: () => tx('Kahvaltı', 'Breakfast'), emoji: '☀' },
  { id: 'ogle', label: () => tx('Öğle', 'Lunch'), emoji: '◐' },
  { id: 'aksam', label: () => tx('Akşam', 'Dinner'), emoji: '☾' },
  { id: 'ara', label: () => tx('Ara Öğün', 'Snacks'), emoji: '✦' },
];
export const mealForNow = (): Meal => {
  const h = new Date().getHours();
  if (h < 11) return 'kahvalti';
  if (h < 15) return 'ogle';
  if (h >= 18 && h < 22) return 'aksam';
  return 'ara';
};
