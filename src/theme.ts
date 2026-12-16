export type ThemeMode = 'dark' | 'light';

const dark = {
  bg: '#0A0A0B',
  surface: '#141416',
  surface2: '#1C1C1F',
  surface3: '#26262A',
  line: '#2C2C31',
  text: '#F3EFE6',
  muted: '#8C8880',
  faint: '#55534E',
  lime: '#C6FF2E',
  /** lime tonunda okunabilir yazı rengi */
  accentText: '#C6FF2E',
  limeInk: '#0A0A0B',
  coral: '#FF5A36',
  sky: '#5CC8FF',
  amber: '#FFC23D',
  violet: '#A78BFA',
  protein: '#5CC8FF',
  carbs: '#FFC23D',
  fat: '#FF5A36',
  danger: '#FF4D4D',
  dangerBg: '#2A1210',
  doneBg: '#1B2410',
  tabBar: 'rgba(20,20,22,0.96)',
};

const light: typeof dark = {
  bg: '#E9E4D8',
  surface: '#F8F6F0',
  surface2: '#DFD9CB',
  surface3: '#D2CBBB',
  line: '#C6BEAC',
  text: '#0E0E10',
  muted: '#6A665E',
  faint: '#A39E94',
  lime: '#C6FF2E',
  accentText: '#3F6A00',
  limeInk: '#0A0A0B',
  coral: '#F04A26',
  sky: '#1E9BD7',
  amber: '#E3A200',
  violet: '#7C5CE0',
  protein: '#1E9BD7',
  carbs: '#E3A200',
  fat: '#F04A26',
  danger: '#D92D2D',
  dangerBg: '#FBE3DE',
  doneBg: '#E8F7C8',
  tabBar: 'rgba(255,255,255,0.97)',
};

/** Kişisel vurgu renkleri: [ana renk, koyu temada yazı, açık temada yazı, koyu "tamam" zemini, açık "tamam" zemini] */
export const ACCENTS = {
  lime: ['#C6FF2E', '#C6FF2E', '#3F6A00', '#1B2410', '#E8F7C8'],
  mint: ['#3DF5B0', '#3DF5B0', '#00704A', '#0F2A20', '#D2F7E8'],
  sky: ['#6CD0FF', '#6CD0FF', '#0B6A9E', '#0F2230', '#D6EEFB'],
  violet: ['#B79CFF', '#B79CFF', '#5B3FC4', '#1E1830', '#E7DFFC'],
  pink: ['#FF8AD0', '#FF8AD0', '#A0286A', '#2C1524', '#FBDDEE'],
  amber: ['#FFC23D', '#FFC23D', '#8A5E00', '#2A2010', '#FBEBC4'],
} as const;
export type Accent = keyof typeof ACCENTS;
let accent: Accent = 'lime';

/** Aktif palet. Tema değişince yerinde güncellenir; kök bileşen yeniden mount edilir. */
export const colors = { ...dark };
export let themeMode: ThemeMode = 'dark';

const listeners = new Set<() => void>();
export const onPaletteChange = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function applyTheme(mode: ThemeMode, nextAccent: Accent = accent) {
  if (mode === themeMode && nextAccent === accent) return;
  themeMode = mode;
  accent = ACCENTS[nextAccent] ? nextAccent : 'lime';
  const a = ACCENTS[accent];
  const dk = mode === 'dark';
  Object.assign(colors, dk ? dark : light, { lime: a[0], accentText: dk ? a[1] : a[2], doneBg: dk ? a[3] : a[4] });
  listeners.forEach((l) => l());
}

export const fonts = {
  display: 'Archivo_900Black',
  displayAlt: 'Archivo_800ExtraBold',
  body: 'SpaceGrotesk_400Regular',
  bodyMed: 'SpaceGrotesk_500Medium',
  bodyBold: 'SpaceGrotesk_700Bold',
};

export const radius = { sm: 10, md: 16, lg: 24, xl: 32, pill: 999 };
