import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { useStore } from '../store/useStore';

/** Yedekte saklanan alanlar (fonksiyonlar hariç tüm veri) */
const DATA_KEYS = [
  'settings',
  'profile',
  'measurements',
  'programs',
  'activeProgramId',
  'workouts',
  'foodLog',
  'customFoods',
  'favoriteFoods',
  'water',
  'steps',
  'shopping',
  'photos',
  'savedMeals',
  'fasts',
  'checkins',
  'habits',
  'habitLog',
  'favoriteExercises',
  'activities',
] as const;

export function buildBackup() {
  const s = useStore.getState() as unknown as Record<string, unknown>;
  const data: Record<string, unknown> = {};
  for (const k of DATA_KEYS) data[k] = s[k];
  // Web'deki fotoğraflar base64 olduğu için çok yer kaplar; cihaz yollarını da taşımanın anlamı yok
  data.photos = [];
  return { app: 'forma', version: 1, exportedAt: new Date().toISOString(), data };
}

export async function exportBackup() {
  const json = JSON.stringify(buildBackup(), null, 2);
  const name = `forma-backup-${new Date().toISOString().slice(0, 10)}.json`;
  if (Platform.OS === 'web') {
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(json);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'FORMA' });
}

async function readPicked(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json,.json';
      input.onchange = () => {
        const f = input.files?.[0];
        if (!f) return resolve(null);
        f.text().then(resolve, () => resolve(null));
      };
      input.click();
    });
  }
  const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.[0]) return null;
  return new File(res.assets[0].uri).text();
}

export type ImportResult = { ok: true; workouts: number; days: number } | { ok: false; reason: 'cancel' | 'invalid' };

/** Yedek dosyasını seçip mevcut verilerin yerine yükler */
export async function importBackup(): Promise<ImportResult> {
  const text = await readPicked();
  if (!text) return { ok: false, reason: 'cancel' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  const root = parsed as Record<string, unknown>;
  // Eski dışa aktarım biçimi tüm state'i doğrudan içeriyordu
  const data = (root?.app === 'forma' ? root.data : root) as Record<string, unknown> | undefined;
  if (!data || typeof data !== 'object' || typeof data.profile !== 'object' || !Array.isArray(data.workouts)) {
    return { ok: false, reason: 'invalid' };
  }
  const cur = useStore.getState() as unknown as Record<string, unknown>;
  const next: Record<string, unknown> = {};
  for (const k of DATA_KEYS) {
    if (!(k in data)) continue;
    const v = data[k];
    const c = cur[k];
    // tür uyuşmuyorsa mevcut değeri koru
    if (c !== undefined && v !== undefined && Array.isArray(c) !== Array.isArray(v)) continue;
    next[k] = k === 'settings' || k === 'profile' ? { ...(c as object), ...(v as object) } : v;
  }
  if (!Array.isArray(next.photos) || !(next.photos as unknown[]).length) delete next.photos;
  useStore.setState(next as never);
  return {
    ok: true,
    workouts: (data.workouts as unknown[]).length,
    days: Object.keys((data.foodLog as object) ?? {}).length,
  };
}
