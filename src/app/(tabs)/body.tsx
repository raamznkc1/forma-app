import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { IconPlus } from '../../components/icons';
import { Body, Card, Display, Label, LineChart, Row, Screen, SectionTitle, Segmented, tap } from '../../components/ui';
import { fmtDate, pct, tx } from '../../i18n';
import { bmiLabel, fatCategories, fatCategory, idealWeightRange, round, waistToHeight } from '../../lib/calc';
import { useTargets } from '../../lib/hooks';
import { useStore, type Measurement } from '../../store/useStore';
import { colors, fonts } from '../../theme';

type Metric = 'weight' | 'bodyFat' | 'waist' | 'arm' | 'chest';

const METRICS: { id: Metric; label: () => string; unit: string }[] = [
  { id: 'weight', label: () => tx('Kilo', 'Weight'), unit: 'kg' },
  { id: 'bodyFat', label: () => tx('Yağ %', 'Fat %'), unit: '%' },
  { id: 'waist', label: () => tx('Bel', 'Waist'), unit: 'cm' },
  { id: 'chest', label: () => tx('Göğüs', 'Chest'), unit: 'cm' },
  { id: 'arm', label: () => tx('Kol', 'Arm'), unit: 'cm' },
];

function FatScale({ sex, value, target }: { sex: 'male' | 'female'; value: number; target: [number, number] }) {
  const cats = fatCategories(sex);
  const min = cats[0].min;
  const max = cats[cats.length - 1].max;
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100))}%` as const;
  return (
    <View style={{ marginTop: 18 }}>
      <View style={{ height: 14, flexDirection: 'row', borderRadius: 7, overflow: 'hidden' }}>
        {cats.map((c) => (
          <View key={c.label} style={{ flex: c.max - c.min + 1, backgroundColor: c.color, opacity: 0.85 }} />
        ))}
      </View>
      {/* target band */}
      <View
        style={{
          position: 'absolute',
          top: -4,
          height: 22,
          left: pos(target[0]),
          width: `${((target[1] - target[0]) / (max - min)) * 100}%`,
          borderWidth: 2,
          borderColor: colors.text,
          borderRadius: 8,
          borderStyle: 'dashed',
        }}
      />
      {/* marker */}
      <View style={{ position: 'absolute', top: -8, left: pos(value), marginLeft: -2, width: 4, height: 30, borderRadius: 2, backgroundColor: colors.text }} />
      <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
        {cats.map((c) => (
          <Text key={c.label} style={{ fontFamily: fonts.bodyMed, fontSize: 9, color: colors.muted }}>
            {c.label}
          </Text>
        ))}
      </Row>
    </View>
  );
}

export default function BodyTab() {
  const profile = useStore((s) => s.profile);
  const measurements = useStore((s) => s.measurements);
  const deleteMeasurement = useStore((s) => s.deleteMeasurement);
  const photoCount = useStore((s) => s.photos.length);
  const t = useTargets();
  const [metric, setMetric] = useState<Metric>('weight');
  const [w, setW] = useState(320);

  const latest = (k: keyof Measurement) => [...measurements].reverse().find((m) => m[k] != null)?.[k] as number | undefined;
  const series = useMemo(() => measurements.filter((m) => m[metric] != null).map((m) => m[metric] as number), [measurements, metric]);
  // Hareketli ortalama: günlük dalgalanmaları (su, tuz) bastırır
  const trend = useMemo(() => {
    if (series.length < 4) return undefined;
    const k = Math.min(7, Math.max(3, Math.round(series.length / 3)));
    return series.map((_, i) => {
      const win = series.slice(Math.max(0, i - k + 1), i + 1);
      return win.reduce((a, v) => a + v, 0) / win.length;
    });
  }, [series]);
  const first = series[0];
  const last = series[series.length - 1];
  const delta = series.length > 1 ? last - first : 0;
  const cat = fatCategory(profile.sex, t.bodyFat);
  const [iwLo, iwHi] = idealWeightRange(profile.heightCm);
  const waist = latest('waist');
  const whr = waist ? waistToHeight(waist, profile.heightCm) : undefined;
  const leanMass = profile.weightKg * (1 - t.bodyFat / 100);
  const toTarget = profile.targetWeightKg ? round(profile.targetWeightKg - profile.weightKg, 1) : undefined;

  // Her ölçü için ilk ve son kayıt; hedefe göre değişimin iyi/kötü yorumu
  const changes = useMemo(() => {
    const cut = profile.goal === 'cut' || profile.goal === 'recomp';
    const bulk = profile.goal === 'bulk' || profile.goal === 'strength';
    const defs: { k: keyof Measurement; label: string; unit: string; up?: boolean }[] = [
      { k: 'weight', label: tx('Kilo', 'Weight'), unit: 'kg', up: bulk ? true : cut ? false : undefined },
      { k: 'bodyFat', label: tx('Yağ oranı', 'Body fat'), unit: '%', up: false },
      { k: 'waist', label: tx('Bel', 'Waist'), unit: 'cm', up: false },
      { k: 'hip', label: tx('Kalça', 'Hips'), unit: 'cm' },
      { k: 'chest', label: tx('Göğüs', 'Chest'), unit: 'cm', up: bulk ? true : undefined },
      { k: 'arm', label: tx('Kol', 'Arm'), unit: 'cm', up: true },
      { k: 'thigh', label: tx('Bacak', 'Thigh'), unit: 'cm' },
      { k: 'calf', label: tx('Baldır', 'Calf'), unit: 'cm' },
      { k: 'neck', label: tx('Boyun', 'Neck'), unit: 'cm' },
    ];
    return defs
      .map((d) => {
        const vals = measurements.filter((m) => m[d.k] != null).map((m) => m[d.k] as number);
        if (vals.length < 2) return null;
        const delta = round(vals[vals.length - 1] - vals[0], 1);
        return {
          k: d.k,
          label: d.label,
          first: `${vals[0]} ${d.unit}`,
          last: String(vals[vals.length - 1]),
          delta,
          good: d.up == null || delta === 0 ? null : (delta > 0) === d.up,
        };
      })
      .filter((x): x is NonNullable<typeof x> => !!x);
  }, [measurements, profile.goal]);

  // Hedefe ilerleme ve son 4 haftanın eğilimine göre tahmini tarih
  const projection = useMemo(() => {
    const target = profile.targetWeightKg;
    if (!target) return null;
    const ws = measurements.filter((m) => m.weight != null);
    const start = ws[0]?.weight ?? profile.weightKg;
    const total = target - start;
    const progress = total === 0 ? 1 : Math.max(0, Math.min(1, (profile.weightKg - start) / total));
    const since = Date.now() - 28 * 864e5;
    const recent = ws.filter((m) => new Date(m.date).getTime() >= since);
    let rate: number | null = null;
    let eta: Date | null = null;
    if (recent.length >= 2) {
      const xs = recent.map((m) => new Date(m.date).getTime() / (7 * 864e5));
      const ys = recent.map((m) => m.weight as number);
      const span = xs[xs.length - 1] - xs[0];
      if (span >= 1) {
        const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
        const my = ys.reduce((a, b) => a + b, 0) / ys.length;
        const num = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0);
        const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
        const slope = den ? num / den : 0;
        rate = round(slope, 2);
        const remaining = target - profile.weightKg;
        if (slope !== 0 && Math.sign(slope) === Math.sign(remaining)) {
          const weeks = remaining / slope;
          if (weeks < 260) eta = new Date(Date.now() + weeks * 7 * 864e5);
        }
      }
    }
    return { start, progress, rate, eta };
  }, [measurements, profile.targetWeightKg, profile.weightKg]);

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginTop: 12, alignItems: 'flex-end' }}>
        <Display>{tx('Vücut', 'Body')}</Display>
        <Pressable
          onPress={() => (tap(), router.push('/measure'))}
          style={{ backgroundColor: colors.lime, height: 48, paddingHorizontal: 18, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 6 }}
        >
          <IconPlus color={colors.limeInk} size={16} />
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>{tx('Ölçüm', 'Measure')}</Text>
        </Pressable>
      </Row>

      {/* Hero stats */}
      <Row gap={10} style={{ marginTop: 20, alignItems: 'stretch' }}>
        <Card style={{ flex: 1.2 }} tone="lime">
          <Label color={colors.limeInk}>{tx('Kilo', 'Weight')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 44, color: colors.limeInk, letterSpacing: -2, marginTop: 4 }}>
            {round(profile.weightKg, 1)}
            <Text style={{ fontSize: 16 }}> kg</Text>
          </Text>
          {toTarget != null ? (
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 12 }}>
              {tx('Hedefe', 'To goal')}: {toTarget > 0 ? '+' : ''}
              {toTarget} kg
            </Text>
          ) : null}
        </Card>
        <View style={{ flex: 1, gap: 10 }}>
          <Card style={{ flex: 1, paddingVertical: 14 }}>
            <Label>BMI</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.text, marginTop: 2 }}>{round(t.bmi, 1)}</Text>
            <Text style={{ fontFamily: fonts.bodyMed, fontSize: 11, color: colors.muted }}>{bmiLabel(t.bmi)}</Text>
          </Card>
          <Card style={{ flex: 1, paddingVertical: 14 }}>
            <Label>{tx('Yağsız kütle', 'Lean mass')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.text, marginTop: 2 }}>{round(leanMass, 1)} kg</Text>
          </Card>
        </View>
      </Row>

      {/* Goal projection */}
      {projection ? (
        <Card style={{ marginTop: 10 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Label>{tx('Hedef kilo', 'Goal weight')}</Label>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 13 }}>
              {round(projection.start, 1)} → {profile.targetWeightKg} kg
            </Text>
          </Row>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.surface3, marginTop: 12, overflow: 'hidden' }}>
            <View style={{ width: `${Math.round(projection.progress * 100)}%`, height: '100%', backgroundColor: colors.lime, borderRadius: 5 }} />
          </View>
          <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
            <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 18 }}>{pct(Math.round(projection.progress * 100))}</Text>
            <Text style={{ fontFamily: fonts.bodyMed, color: colors.muted, fontSize: 12, textAlign: 'right', flex: 1, marginLeft: 12 }}>
              {projection.rate == null
                ? tx('Tahmin için 2+ hafta kilo kaydı gir.', 'Log weight for 2+ weeks to get a forecast.')
                : projection.eta
                  ? tx(
                      `Haftada ${projection.rate > 0 ? '+' : ''}${projection.rate} kg · tahmini ${fmtDate(projection.eta, { day: 'numeric', month: 'long' })}`,
                      `${projection.rate > 0 ? '+' : ''}${projection.rate} kg/week · est. ${fmtDate(projection.eta, { day: 'numeric', month: 'long' })}`,
                    )
                  : tx(`Haftada ${projection.rate > 0 ? '+' : ''}${projection.rate} kg · trend hedefin tersine`, `${projection.rate > 0 ? '+' : ''}${projection.rate} kg/week · trending away from goal`)}
            </Text>
          </Row>
        </Card>
      ) : null}

      {/* Body fat */}
      <Card style={{ marginTop: 10 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Label>{tx('Yağ oranı', 'Body fat')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 40, color: cat.color, letterSpacing: -1, marginTop: 2 }}>
              {pct(round(t.bodyFat, 1))}
            </Text>
            <Text style={{ fontFamily: fonts.bodyMed, fontSize: 12, color: colors.muted }}>
              {cat.label} · {t.bodyFatMeasured ? tx('ölçümden', 'measured') : tx('tahmini (BMI)', 'estimated (BMI)')}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Label>{tx('Hedefin için', 'For your goal')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.text, marginTop: 4 }}>
              {pct(`${t.targetFat[0]}–${t.targetFat[1]}`)}
            </Text>
          </View>
        </Row>
        <FatScale sex={profile.sex} value={t.bodyFat} target={t.targetFat} />
        {!t.bodyFatMeasured ? (
          <Body color={colors.muted} style={{ fontSize: 13, marginTop: 14 }}>
            {tx(
              'Daha doğru sonuç için boyun ve bel (kadınlarda kalça da) ölçünü gir; ABD Donanması yöntemiyle hesaplarız.',
              'For accuracy, add neck and waist (plus hips for women); we use the US Navy method.',
            )}
          </Body>
        ) : null}
      </Card>

      {/* Energy */}
      <Row gap={10} style={{ marginTop: 10 }}>
        <Card style={{ flex: 1 }}>
          <Label>BMR</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.text, marginTop: 4 }}>{Math.round(t.bmr)}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.muted }}>{tx('dinlenirken kcal', 'kcal at rest')}</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Label>TDEE</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.text, marginTop: 4 }}>{Math.round(t.tdee)}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.muted }}>{tx('günlük harcama', 'daily burn')}</Text>
        </Card>
      </Row>
      <Row gap={10} style={{ marginTop: 10 }}>
        <Card style={{ flex: 1 }}>
          <Label>{tx('İdeal kilo', 'Healthy weight')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.text, marginTop: 4 }}>
            {iwLo}–{iwHi}
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.muted }}>kg · BMI 18.5–25</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Label>{tx('Bel / Boy', 'Waist / Height')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 20, color: whr ? (whr < 0.5 ? colors.accentText : colors.coral) : colors.faint, marginTop: 4 }}>
            {whr ? round(whr, 2) : '—'}
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.muted }}>{tx('0.5 altı sağlıklı', 'under 0.5 is healthy')}</Text>
        </Card>
      </Row>

      {/* Photos */}
      <Card style={{ marginTop: 10 }} tone="outline" onPress={() => router.push('/photos')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17 }}>{tx('İlerleme fotoğrafları', 'Progress photos')}</Text>
            <Body color={colors.muted} style={{ fontSize: 13 }}>
              {photoCount ? tx(`${photoCount} fotoğraf · önce / sonra karşılaştır`, `${photoCount} photos · compare before / after`) : tx('Önce / sonra karşılaştırması yap', 'Compare before / after')}
            </Body>
          </View>
          <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 22 }}>→</Text>
        </Row>
      </Card>

      {/* Trend */}
      <SectionTitle title={tx('Değişim', 'Progress')} />
      <Card>
        <Segmented options={METRICS.map((m) => ({ id: m.id, label: m.label() }))} value={metric} onChange={setMetric} />
        <Row style={{ justifyContent: 'space-between', marginTop: 16 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.text }}>
            {last != null ? round(last, 1) : '—'}
            <Text style={{ fontSize: 14, color: colors.muted }}> {METRICS.find((m) => m.id === metric)!.unit}</Text>
          </Text>
          {series.length > 1 ? (
            <View style={{ backgroundColor: colors.surface2, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: delta <= 0 ? colors.accentText : colors.coral, fontSize: 13 }}>
                {delta > 0 ? '▲' : '▼'} {Math.abs(round(delta, 1))}
              </Text>
            </View>
          ) : null}
        </Row>
        <View style={{ marginTop: 12 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          <LineChart
            data={series}
            width={w}
            color={metric === 'bodyFat' ? colors.coral : colors.lime}
            trend={trend}
            target={metric === 'weight' ? profile.targetWeightKg : undefined}
          />
        </View>
        {trend || (metric === 'weight' && profile.targetWeightKg) ? (
          <Row gap={14} style={{ marginTop: 8 }}>
            {trend ? (
              <Body color={colors.muted} style={{ fontSize: 11 }}>
                ╌ {tx('Eğilim', 'Trend')} {round(trend[trend.length - 1], 1)}
              </Body>
            ) : null}
            {metric === 'weight' && profile.targetWeightKg ? (
              <Body color={colors.muted} style={{ fontSize: 11 }}>
                ┈ {tx('Hedef', 'Target')} {profile.targetWeightKg}
              </Body>
            ) : null}
          </Row>
        ) : null}
      </Card>

      {/* Changes */}
      {changes.length ? (
        <>
          <SectionTitle title={tx('Başlangıçtan bu yana', 'Since you started')} />
          <Card style={{ paddingVertical: 8 }}>
            {changes.map((c, i) => (
              <Row key={c.k} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: colors.line }}>
                <Text style={{ flex: 1, fontFamily: fonts.bodyMed, color: colors.text }}>{c.label}</Text>
                <Text style={{ width: 70, textAlign: 'right', fontFamily: fonts.body, color: colors.muted }}>{c.first}</Text>
                <Text style={{ width: 24, textAlign: 'center', color: colors.faint }}>→</Text>
                <Text style={{ width: 54, fontFamily: fonts.bodyBold, color: colors.text }}>{c.last}</Text>
                <Text style={{ width: 64, textAlign: 'right', fontFamily: fonts.bodyBold, color: c.good == null ? colors.muted : c.good ? colors.accentText : colors.coral }}>
                  {c.delta > 0 ? '+' : ''}
                  {c.delta}
                </Text>
              </Row>
            ))}
          </Card>
        </>
      ) : null}

      {/* Log */}
      <SectionTitle title={tx('Ölçüm geçmişi', 'Measurement log')} />
      {measurements.length === 0 ? (
        <Card tone="outline" style={{ borderStyle: 'dashed', alignItems: 'center', paddingVertical: 28 }} onPress={() => router.push('/measure')}>
          <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17 }}>{tx('İlk ölçümünü ekle', 'Add your first measurement')}</Text>
          <Body color={colors.muted} style={{ marginTop: 4, textAlign: 'center' }}>
            {tx('Haftada bir, sabah aç karnına ölç.', 'Measure weekly, mornings, before eating.')}
          </Body>
        </Card>
      ) : (
        <View style={{ gap: 8 }}>
          {[...measurements].reverse().map((m) => (
            <Card key={m.id} style={{ paddingVertical: 14 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{fmtDate(m.date, { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                <Pressable hitSlop={8} onPress={() => deleteMeasurement(m.id)}>
                  <Text style={{ color: colors.faint, fontSize: 18 }}>×</Text>
                </Pressable>
              </Row>
              <Row gap={14} style={{ flexWrap: 'wrap', marginTop: 6 }}>
                {(
                  [
                    ['weight', tx('Kilo', 'Weight'), 'kg'],
                    ['bodyFat', tx('Yağ', 'Fat'), '%'],
                    ['waist', tx('Bel', 'Waist'), 'cm'],
                    ['neck', tx('Boyun', 'Neck'), 'cm'],
                    ['chest', tx('Göğüs', 'Chest'), 'cm'],
                    ['hip', tx('Kalça', 'Hips'), 'cm'],
                    ['arm', tx('Kol', 'Arm'), 'cm'],
                    ['thigh', tx('Bacak', 'Thigh'), 'cm'],
                    ['calf', tx('Baldır', 'Calf'), 'cm'],
                  ] as [keyof Measurement, string, string][]
                )
                  .filter(([k]) => m[k] != null)
                  .map(([k, l, u]) => (
                    <Text key={k} style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 13 }}>
                      {l} <Text style={{ color: colors.text, fontFamily: fonts.bodyBold }}>{round(m[k] as number, 1)}</Text>
                      {u}
                    </Text>
                  ))}
              </Row>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
