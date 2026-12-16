import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Food } from '../data/foods';
import { tx } from '../i18n';
import { lookupBarcode } from '../lib/off';
import { colors, fonts } from '../theme';
import { IconClose } from './icons';
import { Button } from './ui';

export function BarcodeScanner({ visible, onClose, onFound }: { visible: boolean; onClose: () => void; onFound: (f: Food) => void }) {
  const insets = useSafeAreaInsets();
  const [perm, requestPerm] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const last = useRef<string | null>(null);

  const handle = async (code: string) => {
    if (busy || last.current === code) return;
    last.current = code;
    setBusy(true);
    setMsg(null);
    try {
      const f = await lookupBarcode(code);
      if (f) {
        onFound(f);
        onClose();
      } else setMsg(tx(`Ürün bulunamadı (${code}). Özel besin olarak ekleyebilirsin.`, `Product not found (${code}). You can add it as a custom food.`));
    } catch {
      setMsg(tx('Bağlantı hatası. İnternetini kontrol et.', 'Connection error. Check your internet.'));
    } finally {
      setBusy(false);
      setTimeout(() => (last.current = null), 2500);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {perm?.granted ? (
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128'] }}
            onBarcodeScanned={({ data }) => handle(data)}
          />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: '#fff', fontSize: 20, textAlign: 'center' }}>
              {tx('Barkod okumak için kamera izni gerekli', 'Camera access is needed to scan barcodes')}
            </Text>
            <Button title={tx('İzin ver', 'Allow camera')} style={{ marginTop: 20 }} onPress={requestPerm} />
          </View>
        )}

        {/* Frame overlay */}
        {perm?.granted ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 280, height: 160, borderRadius: 24, borderWidth: 3, borderColor: colors.lime }} />
            <Text style={{ fontFamily: fonts.bodyBold, color: '#fff', marginTop: 16 }}>{tx('Barkodu çerçeveye hizala', 'Align the barcode in the frame')}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={onClose}
          style={{ position: 'absolute', top: insets.top + 12, left: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' }}
        >
          <IconClose color="#fff" />
        </Pressable>

        {busy || msg ? (
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 24, backgroundColor: colors.surface, borderRadius: 20, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            {busy ? <ActivityIndicator color={colors.lime} /> : null}
            <Text style={{ flex: 1, fontFamily: fonts.bodyMed, color: colors.text }}>{busy ? tx('Ürün aranıyor…', 'Looking up product…') : msg}</Text>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
