import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Card, Chip, Field, Label, Row, Screen, SectionTitle, Segmented } from '../components/ui';
import { pct, tx } from '../i18n';
import { fatCategory, navyBodyFat, oneRepMax, round } from '../lib/calc';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

type Tool = '1rm' | 'plates' | 'fat' | 'hr' | 'pace';

const n = (v: string) => parseFloat(v.replace(',', '.')) || 0;

const PLATE_SET = [25, 20, 15, 10, 5, 2.5, 1.25];
const PLATE_COLORS: Record<number, string> = { 25: '#FF4D4D', 20: '#5CC8FF', 15: '#FFC23D', 10: '#3DDC97', 5: '#F3EFE6', 2.5: '#8C8880', 1.25: '#55534E' };

function plates(target: number, bar: number) {
  let side = (target - bar) / 2;
  const out: number[] = [];
  if (side <= 0) return { out, rest: 0 };
  for (const p of PLATE_SET) {
    while (side >= p - 1e-9) {
      out.push(p);
      side -= p;
    }
  }
  return { out, rest: round(side * 2, 2) };
}

export default function Tools() {
  const profile = useStore((s) => s.profile);
  const [tool, setTool] = useState<Tool>('1rm');

  // 1RM
  const [w, setW] = useState('80');
  const [r, setR] = useState('5');
  const orm = oneRepMax(n(w), Math.round(n(r)));

  // Plates
  const [target, setTarget] = useState('100');
  const [bar, setBar] = useState(20);
  const pl = plates(n(target), bar);

  // Body fat
  const [neck, setNeck] = useState('');
  const [waist, setWaist] = useState('');
  const [hip, setHip] = useState('');
  const bf = n(neck) && n(waist) ? navyBodyFat(profile.sex, profile.heightCm, n(neck), n(waist), n(hip) || undefined) : NaN;

  // HR
  const [age, setAge] = useState(String(profile.age));
  const [rest, setRest] = useState('65');
  const maxHr = 208 - 0.7 * n(age); // Tanaka
  const reserve = maxHr - n(rest);
  const zones = [
    { z: 1, l: tx('Isınma / toparlanma', 'Warm-up / recovery'), lo: 0.5, hi: 0.6, c: colors.sky },
    { z: 2, l: tx('Yağ yakımı / aerobik baz', 'Fat burn / aerobic base'), lo: 0.6, hi: 0.7, c: '#3DDC97' },
    { z: 3, l: tx('Aerobik / tempo', 'Aerobic / tempo'), lo: 0.7, hi: 0.8, c: colors.amber },
    { z: 4, l: tx('Eşik', 'Threshold'), lo: 0.8, hi: 0.9, c: colors.coral },
    { z: 5, l: tx('Maksimum', 'Max effort'), lo: 0.9, hi: 1.0, c: colors.danger },
  ];

  // Pace
  const [dist, setDist] = useState('5');
  const [min, setMin] = useState('30');
  const paceMin = n(dist) > 0 ? n(min) / n(dist) : 0;
  const speed = n(min) > 0 ? n(dist) / (n(min) / 60) : 0;

  return (
    <Screen header={<TopBar title={tx('Hesaplayıcılar', 'Calculators')} />}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {(
          [
            ['1rm', '1RM'],
            ['plates', tx('Plaka', 'Plates')],
            ['fat', tx('Yağ oranı', 'Body fat')],
            ['hr', tx('Nabız bölgeleri', 'HR zones')],
            ['pace', tx('Tempo', 'Pace')],
          ] as [Tool, string][]
        ).map(([id, l]) => (
          <Chip key={id} label={l} active={tool === id} onPress={() => setTool(id)} />
        ))}
      </ScrollView>

      {tool === '1rm' && (
        <View style={{ marginTop: 20 }}>
          <Body color={colors.muted}>
            {tx('Kaldırdığın ağırlık ve tekrar sayısından maksimum tek tekrarını tahmin et (Epley).', 'Estimate your one-rep max from weight and reps (Epley).')}
          </Body>
          <Row gap={10} style={{ marginTop: 16 }}>
            <Field style={{ flex: 1 }} label={tx('Ağırlık', 'Weight')} keyboardType="decimal-pad" value={w} onChangeText={setW} suffix="kg" />
            <Field style={{ flex: 1 }} label={tx('Tekrar', 'Reps')} keyboardType="number-pad" value={r} onChangeText={setR} />
          </Row>
          <Card tone="lime" style={{ marginTop: 16 }}>
            <Label color={colors.limeInk}>{tx('Tahmini 1RM', 'Estimated 1RM')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 56, color: colors.limeInk, letterSpacing: -2 }}>
              {round(orm, 1)}
              <Text style={{ fontSize: 20 }}> kg</Text>
            </Text>
          </Card>
          <SectionTitle title={tx('Yüzde tablosu', 'Percentage chart')} />
          <Card style={{ padding: 6 }}>
            {[100, 95, 90, 85, 80, 75, 70, 65, 60].map((p, i) => (
              <Row key={p} style={{ justifyContent: 'space-between', padding: 10, borderTopWidth: i ? 1 : 0, borderColor: colors.line }}>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted }}>{pct(p)}</Text>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{round((orm * p) / 100 / 2.5) * 2.5} kg</Text>
                <Text style={{ fontFamily: fonts.body, color: colors.muted, width: 80, textAlign: 'right' }}>
                  ~{[1, 2, 4, 6, 8, 10, 12, 16, 20][i]} {tx('tekrar', 'reps')}
                </Text>
              </Row>
            ))}
          </Card>
        </View>
      )}

      {tool === 'plates' && (
        <View style={{ marginTop: 20 }}>
          <Body color={colors.muted}>{tx('Bara her iki tarafa hangi plakaları takacağını hesapla.', 'Work out which plates to load on each side.')}</Body>
          <Field style={{ marginTop: 16 }} label={tx('Hedef ağırlık', 'Target weight')} keyboardType="decimal-pad" value={target} onChangeText={setTarget} suffix="kg" />
          <Label style={{ marginTop: 16, marginBottom: 8, fontSize: 10 }}>{tx('Bar', 'Bar')}</Label>
          <Segmented
            options={[
              { id: '20', label: '20 kg' },
              { id: '15', label: '15 kg' },
              { id: '10', label: '10 kg' },
            ]}
            value={String(bar) as '20' | '15' | '10'}
            onChange={(v) => setBar(Number(v))}
          />
          <Card style={{ marginTop: 16, alignItems: 'center', paddingVertical: 28 }}>
            <Row gap={3} style={{ alignItems: 'center' }}>
              <View style={{ width: 40, height: 10, backgroundColor: colors.muted, borderRadius: 2 }} />
              {pl.out.map((p, i) => (
                <View
                  key={i}
                  style={{
                    width: p >= 10 ? 16 : 12,
                    height: 40 + p * 4,
                    backgroundColor: PLATE_COLORS[p],
                    borderRadius: 4,
                  }}
                />
              ))}
              <View style={{ width: 14, height: 18, backgroundColor: colors.muted, borderRadius: 2 }} />
            </Row>
            <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 22, marginTop: 20 }}>
              {pl.out.length ? pl.out.join(' + ') : tx('Sadece bar', 'Bar only')}
            </Text>
            <Body color={colors.muted}>{tx('her tarafa', 'per side')}</Body>
            {pl.rest > 0 ? (
              <Body color={colors.coral} style={{ marginTop: 6 }}>
                {tx(`${pl.rest} kg tamamlanamadı`, `${pl.rest} kg can't be loaded`)}
              </Body>
            ) : null}
          </Card>
        </View>
      )}

      {tool === 'fat' && (
        <View style={{ marginTop: 20 }}>
          <Body color={colors.muted}>
            {tx(`ABD Donanması yöntemi · Boy: ${profile.heightCm} cm`, `US Navy method · Height: ${profile.heightCm} cm`)}
          </Body>
          <Row gap={10} style={{ marginTop: 16 }}>
            <Field style={{ flex: 1 }} label={tx('Boyun', 'Neck')} keyboardType="decimal-pad" value={neck} onChangeText={setNeck} suffix="cm" />
            <Field style={{ flex: 1 }} label={tx('Bel', 'Waist')} keyboardType="decimal-pad" value={waist} onChangeText={setWaist} suffix="cm" />
          </Row>
          {profile.sex === 'female' ? (
            <Field style={{ marginTop: 10 }} label={tx('Kalça', 'Hips')} keyboardType="decimal-pad" value={hip} onChangeText={setHip} suffix="cm" />
          ) : null}
          {isFinite(bf) && bf > 0 ? (
            <Card tone="lime" style={{ marginTop: 16 }}>
              <Label color={colors.limeInk}>{tx('Yağ oranı', 'Body fat')}</Label>
              <Text style={{ fontFamily: fonts.display, fontSize: 56, color: colors.limeInk, letterSpacing: -2 }}>{pct(round(bf, 1))}</Text>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>{fatCategory(profile.sex, bf).label}</Text>
            </Card>
          ) : null}
        </View>
      )}

      {tool === 'hr' && (
        <View style={{ marginTop: 20 }}>
          <Body color={colors.muted}>{tx('Karvonen yöntemiyle kişisel nabız bölgelerin.', 'Your personal heart-rate zones (Karvonen method).')}</Body>
          <Row gap={10} style={{ marginTop: 16 }}>
            <Field style={{ flex: 1 }} label={tx('Yaş', 'Age')} keyboardType="number-pad" value={age} onChangeText={setAge} />
            <Field style={{ flex: 1 }} label={tx('Dinlenik nabız', 'Resting HR')} keyboardType="number-pad" value={rest} onChangeText={setRest} suffix="bpm" />
          </Row>
          <Card style={{ marginTop: 16 }}>
            <Label>{tx('Maksimum nabız', 'Max heart rate')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 36, color: colors.text }}>{Math.round(maxHr)} bpm</Text>
          </Card>
          <View style={{ gap: 8, marginTop: 10 }}>
            {zones.map((z) => (
              <Row key={z.z} gap={12} style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 14 }}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: z.c, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.display, color: colors.limeInk }}>Z{z.z}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{z.l}</Text>
                  <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12 }}>
                    {pct(`${z.lo * 100}–${z.hi * 100}`)}
                  </Text>
                </View>
                <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 16 }}>
                  {Math.round(n(rest) + reserve * z.lo)}–{Math.round(n(rest) + reserve * z.hi)}
                </Text>
              </Row>
            ))}
          </View>
        </View>
      )}

      {tool === 'pace' && (
        <View style={{ marginTop: 20 }}>
          <Body color={colors.muted}>{tx('Koşu / yürüyüş temposu ve hızı.', 'Running / walking pace and speed.')}</Body>
          <Row gap={10} style={{ marginTop: 16 }}>
            <Field style={{ flex: 1 }} label={tx('Mesafe', 'Distance')} keyboardType="decimal-pad" value={dist} onChangeText={setDist} suffix="km" />
            <Field style={{ flex: 1 }} label={tx('Süre', 'Time')} keyboardType="decimal-pad" value={min} onChangeText={setMin} suffix={tx('dk', 'min')} />
          </Row>
          <Row gap={10} style={{ marginTop: 16 }}>
            <Card tone="lime" style={{ flex: 1 }}>
              <Label color={colors.limeInk}>{tx('Tempo', 'Pace')}</Label>
              <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.limeInk }}>
                {Math.floor(paceMin)}:{String(Math.round((paceMin % 1) * 60)).padStart(2, '0')}
              </Text>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 12 }}>{tx('dk / km', 'min / km')}</Text>
            </Card>
            <Card style={{ flex: 1 }}>
              <Label>{tx('Hız', 'Speed')}</Label>
              <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.text }}>{round(speed, 1)}</Text>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 12 }}>km/h</Text>
            </Card>
          </Row>
          <Card style={{ marginTop: 10 }}>
            <Label>{tx('Tahmini yakılan', 'Estimated burn')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.text, marginTop: 4 }}>
              {Math.round(profile.weightKg * n(dist) * (speed > 7 ? 1.0 : 0.75))} kcal
            </Text>
            <Body color={colors.muted} style={{ fontSize: 12 }}>
              {tx('Kilo × mesafe tabanlı yaklaşık değer', 'Approximation from weight × distance')}
            </Body>
          </Card>
        </View>
      )}
    </Screen>
  );
}
