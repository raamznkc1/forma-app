import { useState } from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Empty, Label, Row, Screen, SectionTitle, Segmented, tap } from '../components/ui';
import { fmtDate, tx } from '../i18n';
import { deletePhotoFile, pickProgressPhoto } from '../lib/photos';
import { useStore, type ProgressPhoto } from '../store/useStore';
import { colors, fonts } from '../theme';

type Pose = ProgressPhoto['pose'];

export default function Photos() {
  const photos = useStore((s) => s.photos);
  const addPhoto = useStore((s) => s.addPhoto);
  const deletePhoto = useStore((s) => s.deletePhoto);
  const weight = useStore((s) => s.profile.weightKg);
  const [pose, setPose] = useState<Pose>('front');
  const [compare, setCompare] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const list = photos.filter((p) => p.pose === pose);
  const [a, b] = compare.map((id) => photos.find((p) => p.id === id)).filter(Boolean) as ProgressPhoto[];

  const add = async (src: 'camera' | 'library') => {
    setBusy(true);
    try {
      const uri = await pickProgressPhoto(src);
      if (uri) addPhoto({ uri, pose, date: new Date().toISOString(), weight });
    } finally {
      setBusy(false);
    }
  };

  const toggle = (id: string) => {
    tap();
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c.slice(-1), id]));
  };

  const remove = (p: ProgressPhoto) => {
    const go = () => {
      deletePhotoFile(p.uri);
      deletePhoto(p.id);
      setCompare((c) => c.filter((x) => x !== p.id));
    };
    if (Platform.OS === 'web') {
      if (window.confirm(tx('Fotoğraf silinsin mi?', 'Delete this photo?'))) go();
    } else go();
  };

  return (
    <Screen header={<TopBar title={tx('İlerleme fotoğrafları', 'Progress photos')} />}>
      <Body color={colors.muted}>
        {tx(
          'Her 2-4 haftada bir, aynı ışıkta ve aynı pozda çek. Değişimi rakamlardan daha iyi gösterir. Fotoğraflar sadece bu cihazda saklanır.',
          'Shoot every 2-4 weeks, same light, same pose. It shows change better than numbers. Photos stay on this device only.',
        )}
      </Body>

      <View style={{ marginTop: 16 }}>
        <Segmented
          options={[
            { id: 'front', label: tx('Ön', 'Front') },
            { id: 'side', label: tx('Yan', 'Side') },
            { id: 'back', label: tx('Arka', 'Back') },
          ]}
          value={pose}
          onChange={setPose}
        />
      </View>

      <Row gap={10} style={{ marginTop: 12 }}>
        {Platform.OS !== 'web' ? (
          <Button style={{ flex: 1 }} title={tx('Fotoğraf çek', 'Take photo')} onPress={() => add('camera')} disabled={busy} />
        ) : null}
        <Button style={{ flex: 1 }} variant={Platform.OS === 'web' ? 'primary' : 'dark'} title={tx('Galeriden seç', 'From library')} onPress={() => add('library')} disabled={busy} />
      </Row>

      {a && b ? (
        <>
          <SectionTitle title={tx('Karşılaştırma', 'Compare')} />
          <Card style={{ padding: 10 }}>
            <Row gap={8} style={{ alignItems: 'flex-start' }}>
              {[a, b]
                .sort((x, y) => x.date.localeCompare(y.date))
                .map((p, i) => (
                  <View key={p.id} style={{ flex: 1 }}>
                    <Image source={{ uri: p.uri }} style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: 16, backgroundColor: colors.surface3 }} />
                    <Label style={{ marginTop: 8, fontSize: 9 }}>{i === 0 ? tx('Önce', 'Before') : tx('Sonra', 'After')}</Label>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 13 }}>{fmtDate(p.date, { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                    {p.weight ? <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12 }}>{p.weight} kg</Text> : null}
                  </View>
                ))}
            </Row>
            {a.weight && b.weight ? (
              <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 20, textAlign: 'center', marginTop: 12 }}>
                {(() => {
                  const [x, y] = [a, b].sort((m, n) => m.date.localeCompare(n.date));
                  const d = Math.round(((y.weight ?? 0) - (x.weight ?? 0)) * 10) / 10;
                  const days = Math.round((new Date(y.date).getTime() - new Date(x.date).getTime()) / 864e5);
                  return `${d > 0 ? '+' : ''}${d} kg · ${days} ${tx('gün', 'days')}`;
                })()}
              </Text>
            ) : null}
          </Card>
        </>
      ) : null}

      <SectionTitle title={`${list.length} ${tx('fotoğraf', 'photos')}`} />
      {list.length === 0 ? (
        <Empty title={tx('Henüz fotoğraf yok', 'No photos yet')} sub={tx('İlk fotoğrafını ekle, ilerlemeni zamanla karşılaştır.', 'Add your first photo and compare over time.')} />
      ) : (
        <>
          <Body color={colors.muted} style={{ fontSize: 12, marginBottom: 10 }}>
            {tx('Karşılaştırmak için iki fotoğraf seç.', 'Select two photos to compare.')}
          </Body>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[...list].reverse().map((p) => {
              const sel = compare.includes(p.id);
              return (
                <Pressable key={p.id} onPress={() => toggle(p.id)} onLongPress={() => remove(p)} style={{ width: '31.5%' }}>
                  <Image
                    source={{ uri: p.uri }}
                    style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: 14, borderWidth: sel ? 3 : 0, borderColor: colors.lime, backgroundColor: colors.surface3 }}
                  />
                  <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
                    <Text style={{ fontFamily: fonts.bodyMed, color: colors.muted, fontSize: 11 }}>{fmtDate(p.date)}</Text>
                    <Pressable hitSlop={8} onPress={() => remove(p)}>
                      <Text style={{ color: colors.faint, fontSize: 14 }}>×</Text>
                    </Pressable>
                  </Row>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}
