import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

/**
 * İlerleme fotoğrafı seçer/çeker ve kalıcı bir konuma kaydeder.
 * - iOS/Android: uygulamanın belge klasörüne kopyalanır
 * - Web: küçültülmüş base64 veri URI'si olarak saklanır
 */
export async function pickProgressPhoto(source: 'camera' | 'library'): Promise<string | null> {
  const opts: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: Platform.OS === 'web' ? 0.4 : 0.7,
    allowsEditing: true,
    aspect: [3, 4],
    base64: Platform.OS === 'web',
  };
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;
  }
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];

  if (Platform.OS === 'web') {
    if (a.base64) return `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}`;
    return a.uri;
  }

  const dir = new Directory(Paths.document, 'progress');
  if (!dir.exists) dir.create();
  const dest = new File(dir, `p-${Date.now()}.jpg`);
  await new File(a.uri).copy(dest);
  return dest.uri;
}

export function deletePhotoFile(uri: string) {
  if (Platform.OS === 'web' || !uri.startsWith('file:')) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // dosya zaten yoksa sorun değil
  }
}
