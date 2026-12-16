import { tx } from '../i18n';
import { uid, type Program } from '../store/useStore';
import type { Place } from './exercises';

type D = [string, string, [string, number, string, number?][]];

interface Template {
  id: string;
  name: () => string;
  desc: () => string;
  place: Place;
  daysPerWeek: number;
  color: string;
  days: () => D[];
}

export const PROGRAM_COLORS = ['#C6FF2E', '#FF5A36', '#5CC8FF', '#FFC23D', '#A78BFA', '#FF7AB6', '#3DDC97'];

export const TEMPLATES: Template[] = [
  {
    id: 'fb3-gym',
    name: () => tx('Tüm Vücut 3 Gün', 'Full Body 3-Day'),
    desc: () => tx('Yeni başlayanlar için en verimli başlangıç.', 'The most efficient start for beginners.'),
    place: 'gym',
    daysPerWeek: 3,
    color: '#C6FF2E',
    days: () => [
      ['A', tx('Gün A', 'Day A'), [['back-squat', 3, '8'], ['bench-press', 3, '8'], ['barbell-row', 3, '8'], ['lateral-raise', 2, '15', 60], ['plank', 2, '45s', 60]]],
      ['B', tx('Gün B', 'Day B'), [['deadlift', 3, '5', 150], ['ohp', 3, '8'], ['lat-pulldown', 3, '10'], ['lunge', 2, '10'], ['hanging-knee', 2, '12', 60]]],
      ['C', tx('Gün C', 'Day C'), [['leg-press', 3, '12'], ['incline-db-press', 3, '10'], ['seated-row', 3, '12'], ['db-curl', 2, '12', 60], ['triceps-pushdown', 2, '12', 60]]],
    ],
  },
  {
    id: 'ul4-gym',
    name: () => tx('Üst / Alt 4 Gün', 'Upper / Lower 4-Day'),
    desc: () => tx('Her kas haftada 2 kez. Orta seviye için ideal.', 'Each muscle twice a week. Ideal for intermediates.'),
    place: 'gym',
    daysPerWeek: 4,
    color: '#5CC8FF',
    days: () => [
      ['U1', tx('Üst 1', 'Upper 1'), [['bench-press', 4, '6'], ['barbell-row', 4, '8'], ['ohp', 3, '8'], ['lat-pulldown', 3, '10'], ['db-curl', 3, '12', 60], ['skull-crusher', 3, '10', 60]]],
      ['L1', tx('Alt 1', 'Lower 1'), [['back-squat', 4, '6', 150], ['rdl', 3, '8'], ['leg-press', 3, '12'], ['leg-curl', 3, '12', 60], ['calf-raise', 4, '15', 60]]],
      ['U2', tx('Üst 2', 'Upper 2'), [['incline-db-press', 4, '10'], ['pullup', 4, '8'], ['db-shoulder-press', 3, '10'], ['seated-row', 3, '12'], ['lateral-raise', 3, '15', 60], ['face-pull', 3, '15', 60]]],
      ['L2', tx('Alt 2', 'Lower 2'), [['deadlift', 3, '5', 180], ['bulgarian', 3, '10'], ['hip-thrust', 3, '10'], ['leg-ext', 3, '15', 60], ['cable-crunch', 3, '15', 60]]],
    ],
  },
  {
    id: 'ppl-gym',
    name: () => tx('İt / Çek / Bacak', 'Push / Pull / Legs'),
    desc: () => tx('Klasik hacim programı. 3 ya da 6 gün yapılabilir.', 'Classic volume split. Run it 3 or 6 days.'),
    place: 'gym',
    daysPerWeek: 6,
    color: '#FF5A36',
    days: () => [
      ['P', tx('İtiş', 'Push'), [['bench-press', 4, '8'], ['ohp', 3, '8'], ['incline-db-press', 3, '10'], ['cable-fly', 3, '12', 60], ['lateral-raise', 4, '15', 60], ['triceps-pushdown', 3, '12', 60]]],
      ['C', tx('Çekiş', 'Pull'), [['deadlift', 3, '5', 180], ['pullup', 4, '8'], ['barbell-row', 3, '10'], ['face-pull', 3, '15', 60], ['barbell-curl', 3, '10', 60], ['hammer-curl', 3, '12', 60]]],
      ['B', tx('Bacak', 'Legs'), [['back-squat', 4, '8', 150], ['rdl', 3, '10'], ['leg-press', 3, '12'], ['leg-curl', 3, '12', 60], ['calf-raise', 4, '15', 60], ['leg-raise', 3, '12', 60]]],
    ],
  },
  {
    id: 'home-fb',
    name: () => tx('Evde Tüm Vücut', 'Home Full Body'),
    desc: () => tx('Ekipmansız, 30-40 dakika. Her yerde yapılabilir.', 'No equipment, 30-40 min. Do it anywhere.'),
    place: 'home',
    daysPerWeek: 3,
    color: '#FFC23D',
    days: () => [
      ['A', tx('Gün A', 'Day A'), [['squat-bw', 3, '20', 60], ['pushup', 3, '12', 60], ['inverted-row', 3, '10', 60], ['glute-bridge', 3, '15', 45], ['plank', 3, '45s', 45]]],
      ['B', tx('Gün B', 'Day B'), [['bulgarian', 3, '10', 60], ['pike-pushup', 3, '10', 60], ['superman', 3, '15', 45], ['bench-dip', 3, '12', 45], ['russian-twist', 3, '20', 45]]],
      ['C', tx('Gün C · Kondisyon', 'Day C · Conditioning'), [['burpee', 4, '10', 45], ['mountain-climber', 4, '30s', 30], ['lunge', 3, '12', 45], ['diamond-pushup', 3, '10', 45], ['high-knees', 4, '30s', 30]]],
    ],
  },
  {
    id: 'home-beginner',
    name: () => tx('Evde Başlangıç', 'Home Beginner'),
    desc: () => tx('Spora yeni başlayanlar için yumuşak giriş.', 'A gentle start for total beginners.'),
    place: 'home',
    daysPerWeek: 3,
    color: '#A78BFA',
    days: () => [
      ['A', tx('Gün A', 'Day A'), [['jumping-jack', 2, '45s', 30], ['squat-bw', 3, '12', 60], ['knee-pushup', 3, '10', 60], ['glute-bridge', 3, '12', 45], ['plank', 3, '20s', 45]]],
      ['B', tx('Gün B', 'Day B'), [['high-knees', 2, '30s', 30], ['wall-sit', 3, '30s', 60], ['superman', 3, '10', 45], ['crunch', 3, '15', 45], ['side-lying-abd', 2, '15', 30]]],
    ],
  },
  {
    id: 'glute-focus',
    name: () => tx('Kalça & Bacak Odaklı', 'Glutes & Legs Focus'),
    desc: () => tx('Alt vücut ağırlıklı 4 günlük program.', 'Lower-body focused 4-day program.'),
    place: 'gym',
    daysPerWeek: 4,
    color: '#FF7AB6',
    days: () => [
      ['G1', tx('Kalça', 'Glutes'), [['hip-thrust', 4, '10'], ['rdl', 3, '10'], ['bulgarian', 3, '10'], ['cable-kickback', 3, '15', 45], ['side-lying-abd', 3, '20', 30]]],
      ['U1', tx('Üst Vücut', 'Upper'), [['lat-pulldown', 3, '10'], ['db-shoulder-press', 3, '10'], ['seated-row', 3, '12'], ['lateral-raise', 3, '15', 60], ['plank', 3, '45s', 45]]],
      ['L1', tx('Bacak', 'Legs'), [['back-squat', 4, '8', 150], ['leg-press', 3, '12'], ['leg-curl', 3, '12', 60], ['calf-raise', 3, '15', 45]]],
      ['C1', tx('Kardiyo + Core', 'Cardio + Core'), [['incline-walk', 1, '30min', 0], ['leg-raise', 3, '12', 45], ['russian-twist', 3, '20', 45]]],
    ],
  },
];

export function programFromTemplate(t: Template): Program {
  return {
    id: uid(),
    name: t.name(),
    color: t.color,
    createdAt: new Date().toISOString(),
    days: t.days().map(([, name, list]) => ({
      id: uid(),
      name,
      exercises: list.map(([exerciseId, sets, reps, rest]) => ({ exerciseId, sets, reps, restSec: rest ?? 90 })),
    })),
  };
}
