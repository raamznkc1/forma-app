import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Field, Label, Row } from '../components/ui';
import { pct, tx } from '../i18n';
import { fatCategory, navyBodyFat, round } from '../lib/calc';
import { useStore, type Measurement } from '../store/useStore';
import { colors, fonts } from '../theme';

type K = 'weight' | 'neck' | 'chest' | 'waist' | 'hip' | 'arm' | 'thigh' | 'calf' | 'bodyFat';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function Measure() {
  const insets = useSafeAreaInsets();
  const profile = useStore((s) => s.profile);
  const measurements = useStore((s) => s.measurements);
  const addMeasurement = useStore((s) => s.addMeasurement);
  const prev = measurements[measurements.length - 1];

  const [v, setV] = useState<Record<K, string>>({
    weight: String(profile.weightKg),
    neck: '',
    chest: '',
    waist: '',
    hip: '',
    arm: '',
    thigh: '',
    calf: '',
    bodyFat: '',
  });
  const n = (s: string) => {
    const x = parseFloat(s.replace(',', '.'));
    return isNaN(x) || x <= 0 ? undefined : x;
  };

  const navy =
    n(v.neck) && n(v.waist) && (profile.sex === 'male' || n(v.hip))
      ? navyBodyFat(profile.sex, profile.heightCm, n(v.neck)!, n(v.waist)!, n(v.hip))
      : undefined;
  const bf = n(v.bodyFat) ?? (navy && isFinite(navy) && navy > 2 && navy < 60 ? navy : undefined);

  const save = () => {
    const m: Omit<Measurement, 'id'> = { date: new Date().toISOString() };
    (['weight', 'neck', 'chest', 'waist', 'hip', 'arm', 'thigh', 'calf'] as K[]).forEach((k) => {
      const x = n(v[k]);
      if (x) (m as any)[k] = x;
    });
    if (bf) m.bodyFat = round(bf, 1);
    addMeasurement(m);
    goBack();
  };

  const F = ({ k, label, hint }: { k: K; label: string; hint?: string }) => (
    <Field
      key={k}
      style={{ flex: 1, minWidth: 140 }}
      label={label}
      keyboardType="decimal-pad"
      value={v[k]}
      placeholder={prev?.[k] != null ? String(prev[k]) : hint}
      onChangeText={(x) => setV((o) => ({ ...o, [k]: x }))}
      suffix={k === 'weight' ? 'kg' : k === 'bodyFat' ? '%' : 'cm'}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: Platform.OS === 'ios' ? 8 : insets.top }}>
      <TopBar close title={tx('Yeni ölçüm', 'New measurement')} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60, maxWidth: 640, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        {F({ k: "weight", label: tx('Kilo', 'Weight') })}

        <Label style={{ marginTop: 24, marginBottom: 4 }}>{tx('Yağ oranı için', 'For body fat')}</Label>
        <Body color={colors.muted} style={{ fontSize: 13, marginBottom: 10 }}>
          {profile.sex === 'male'
            ? tx('Boyun: gırtlağın altından. Bel: göbek hizasından.', 'Neck: below the larynx. Waist: at the navel.')
            : tx('Boyun: gırtlağın altından. Bel: en ince yerden. Kalça: en geniş yerden.', 'Neck: below the larynx. Waist: narrowest point. Hips: widest point.')}
        </Body>
        <Row gap={10} style={{ flexWrap: 'wrap' }}>
          {F({ k: "neck", label: tx('Boyun', 'Neck') })}
          {F({ k: "waist", label: tx('Bel', 'Waist') })}
          {profile.sex === 'female' ? F({ k: 'hip', label: tx('Kalça', 'Hips') }) : null}
        </Row>

        {bf ? (
          <Card tone="lime" style={{ marginTop: 14 }}>
            <Label color={colors.limeInk}>{n(v.bodyFat) ? tx('Girilen yağ oranı', 'Entered body fat') : tx('Hesaplanan yağ oranı (Navy)', 'Calculated body fat (Navy)')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 40, color: colors.limeInk, letterSpacing: -1 }}>{pct(round(bf, 1))}</Text>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>{fatCategory(profile.sex, bf).label}</Text>
          </Card>
        ) : null}

        <Label style={{ marginTop: 24, marginBottom: 10 }}>{tx('Diğer ölçüler (opsiyonel)', 'Other measurements (optional)')}</Label>
        <Row gap={10} style={{ flexWrap: 'wrap' }}>
          {F({ k: "chest", label: tx('Göğüs', 'Chest') })}
          {F({ k: "arm", label: tx('Kol', 'Arm') })}
        </Row>
        <Row gap={10} style={{ flexWrap: 'wrap', marginTop: 10 }}>
          {F({ k: "thigh", label: tx('Bacak (üst)', 'Thigh') })}
          {F({ k: "calf", label: tx('Baldır', 'Calf') })}
        </Row>
        {profile.sex === 'male' ? (
          <Row gap={10} style={{ marginTop: 10 }}>
            {F({ k: "hip", label: tx('Kalça', 'Hips') })}
          </Row>
        ) : null}

        <Label style={{ marginTop: 24, marginBottom: 10 }}>{tx('Cihazla ölçtüysen', 'If measured with a device')}</Label>
        {F({ k: "bodyFat", label: tx('Yağ oranı (tartı / kaliper)', 'Body fat (scale / caliper)') })}

        <Button title={tx('Kaydet', 'Save')} style={{ marginTop: 28 }} onPress={save} disabled={!n(v.weight) && !bf} />
      </ScrollView>
    </View>
  );
}
