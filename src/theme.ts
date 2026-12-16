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
  bg: '#F2EEE6',
  surface: '#FFFFFF',
  surface2: '#E9E4DA',
  surface3: '#DDD7CB',
  line: '#D3CDC0',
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

/** Aktif palet. Tema değişince yerinde güncellenir; kök bileşen yeniden mount edilir. */
export const colors = { ...dark };
export let themeMode: ThemeMode = 'dark';

const listeners = new Set<() => void>();
export const onPaletteChange = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function applyTheme(mode: ThemeMode) {
  if (mode === themeMode) return;
  themeMode = mode;
  Object.assign(colors, mode === 'dark' ? dark : light);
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
