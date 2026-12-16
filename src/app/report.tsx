import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { TopBar } from '../components/TopBar';
import { Body, Card, Label, Row, Screen, SectionTitle, Segmented } from '../components/ui';
import { macrosFor } from '../data/foods';
import { fmtDate, tx, fmtNum } from '../i18n';
import { router } from 'expo-router';
import { exerciseById } from '../data/exercises';
import { loc } from '../data/exercises.en';
import { round } from '../lib/calc';
import { findPlateaus } from '../lib/plateau';
import { useFoodById, useTargets, workoutVolume } from '../lib/hooks';
import { todayKey, useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

function Bars({ data, target, width, height = 160, labels }: { data: number[]; target: number; width: number; height?: number; labels: string[] }) {
  const max = Math.max(target * 1.25, ...data, 1);
  const gap = 8;
  const bw = (width - gap * (data.length - 1)) / data.length;
  const ty = height - 20 - (target / max) * (height - 30);
  return (
    <Svg width={width} height={height}>
      {data.map((v, i) => {
        const h = (v / max) * (height - 30);
        const over = v > target * 1.05;
        return (
          <Rect
            key={i}
            x={i * (bw + gap)}
            y={height - 20 - h}
            width={bw}
            height={Math.max(v ? 3 : 0, h)}
            rx={6}
            fill={v === 0 ? colors.surface3 : over ? colors.coral : colors.lime}
          />
        );
      })}
      <Line x1={0} x2={width} y1={ty} y2={ty} stroke={colors.text} strokeWidth={1.5} strokeDasharray="4 4" />
      {labels.map((l, i) => (
        <SvgText key={i} x={i * (bw + gap) + bw / 2} y={height - 4} fontSize={10} fill={colors.muted} textAnchor="middle" fontFamily={fonts.bodyBold}>
          {l}
        </SvgText>
      ))}
    </Svg>
  );
}

export default function Report() {
  const [range, setRange] = useState<'7' | '30'>('7');
  const days = Number(range);
  const foodLog = useStore((s) => s.foodLog);
  const water = useStore((s) => s.water);
  const workouts = useStore((s) => s.workouts);
  const plateaus = useMemo(() => findPlateaus(workouts).slice(0, 4), [workouts]);
  const measurements = useStore((s) => s.measurements);
  const getFood = useFoodById();
  const t = useTargets();
  const [w, setW] = useState(320);

  const r = useMemo(() => {
    const keys: string[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      keys.push(todayKey(d));
    }
    const daily = keys.map((k) => {
      const tot = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
      for (const e of foodLog[k] ?? []) {
        const f = getFood(e.foodId);
        if (!f) continue;
        const m = macrosFor(f, e.grams);
        tot.kcal += m.kcal;
        tot.protein += m.protein;
        tot.carbs += m.carbs;
        tot.fat += m.fat;
      }
      return tot;
    });
    const logged = daily.filter((d) => d.kcal > 0);
    const avg = (k: keyof (typeof daily)[0]) => (logged.length ? logged.reduce((a, d) => a + d[k], 0) / logged.length : 0);
    const since = Date.now() - days * 864e5;
    const ws = workouts.filter((x) => new Date(x.date).getTime() >= since);
    const ms = measurements.filter((m) => new Date(m.date).getTime() >= since && m.weight);
    const waterDays = keys.map((k) => water[k] ?? 0);
    const proteinHit = logged.filter((d) => d.protein >= t.macros.protein * 0.9).length;
    const inRange = logged.filter((d) => Math.abs(d.kcal - t.macros.kcal) <= t.macros.kcal * 0.1).length;
    return {
      keys,
      daily,
      logged: logged.length,
      kcal: avg('kcal'),
      protein: avg('protein'),
      carbs: avg('carbs'),
      fat: avg('fat'),
      workouts: ws.length,
      volume: ws.reduce((a, x) => a + workoutVolume(x.entries), 0),
      minutes: ws.reduce((a, x) => a + x.durationSec, 0) / 60,
      weightDelta: ms.length >= 2 ? (ms[ms.length - 1].weight ?? 0) - (ms[0].weight ?? 0) : null,
      waterAvg: waterDays.reduce((a, b) => a + b, 0) / days,
      proteinHit,
      inRange,
    };
  }, [days, foodLog, water, workouts, measurements, getFood, t]);

  const labels = r.keys.map((k, i) => (days === 7 ? fmtDate(k + 'T12:00:00', { weekday: 'narrow' }) : i % 5 === 0 ? fmtDate(k + 'T12:00:00', { day: 'numeric' }) : ''));
  const expectedWorkouts = Math.round((t.frequency.days * days) / 7);
  const balance = r.logged ? Math.round((r.kcal - t.tdee) * r.logged) : 0;

  // Basit puan: kalori tutarlılığı + protein + antrenman + su
  const score = Math.round(
    (r.logged ? (r.inRange / r.logged) * 30 : 0) +
      (r.logged ? (r.proteinHit / r.logged) * 25 : 0) +
      Math.min(1, r.workouts / Math.max(1, expectedWorkouts)) * 30 +
      Math.min(1, r.waterAvg / t.water) * 15,
  );

  return (
    <Screen header={<TopBar title={tx('Rapor', 'Report')} />}>
      <Segmented
        options={[
          { id: '7', label: tx('7 gün', '7 days') },
          { id: '30', label: tx('30 gün', '30 days') },
        ]}
        value={range}
        onChange={setRange}
      />

      <Card tone="lime" style={{ marginTop: 16 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Label color={colors.limeInk}>{tx('FORMA puanı', 'FORMA score')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 64, color: colors.limeInk, letterSpacing: -3 }}>
              {score}
              <Text style={{ fontSize: 22 }}>/100</Text>
            </Text>
          </View>
          <Text style={{ fontFamily: fonts.displayAlt, color: colors.limeInk, fontSize: 16, maxWidth: 140, textAlign: 'right' }}>
            {score >= 80
              ? tx('Mükemmel gidiyorsun!', 'Crushing it!')
              : score >= 60
                ? tx('İyi gidiyorsun', 'Solid work')
                : score >= 35
                  ? tx('Biraz daha düzen', 'Room to improve')
                  : tx('Haydi başlayalım', "Let's get going")}
          </Text>
        </Row>
        <Body color={colors.limeInk} style={{ fontSize: 12, marginTop: 4 }}>
          {tx('Kalori tutarlılığı, protein, antrenman ve su hedeflerinden hesaplanır.', 'Based on calorie consistency, protein, training and water.')}
        </Body>
      </Card>

      <SectionTitle title={tx('Günlük kalori', 'Daily calories')} />
      <Card>
        <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          <Bars data={r.daily.map((d) => d.kcal)} target={t.macros.kcal} width={w} labels={labels} />
        </View>
        <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
          <Body color={colors.muted} style={{ fontSize: 12 }}>
            - - {tx('hedef', 'goal')} {t.macros.kcal} kcal
          </Body>
          <Body color={colors.muted} style={{ fontSize: 12 }}>
            {r.logged}/{days} {tx('gün kayıtlı', 'days logged')}
          </Body>
        </Row>
      </Card>

      <Row gap={10} style={{ marginTop: 10 }}>
        <Card style={{ flex: 1 }}>
          <Label>{tx('Ort. kalori', 'Avg calories')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.text, marginTop: 4 }}>{Math.round(r.kcal)}</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Label>{tx('Enerji dengesi', 'Energy balance')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: balance <= 0 ? colors.accentText : colors.coral, marginTop: 4 }}>
            {balance > 0 ? '+' : ''}
            {fmtNum(balance)}
          </Text>
          <Body color={colors.muted} style={{ fontSize: 11 }}>
            ≈ {balance > 0 ? '+' : ''}
            {round(balance / 7700, 2)} kg {tx('yağ', 'fat')}
          </Body>
        </Card>
      </Row>

      <SectionTitle title={tx('Ortalama makrolar', 'Average macros')} />
      <Card>
        {[
          { l: 'Protein', v: r.protein, t: t.macros.protein, c: colors.protein },
          { l: tx('Karbonhidrat', 'Carbs'), v: r.carbs, t: t.macros.carbs, c: colors.carbs },
          { l: tx('Yağ', 'Fat'), v: r.fat, t: t.macros.fat, c: colors.fat },
        ].map((m) => (
          <View key={m.l} style={{ marginBottom: 12 }}>
            <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{m.l}</Text>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted }}>
                {Math.round(m.v)} / {m.t} g
              </Text>
            </Row>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surface3, overflow: 'hidden' }}>
              <View style={{ width: `${Math.min(100, (m.v / m.t) * 100)}%`, height: '100%', backgroundColor: m.c }} />
            </View>
          </View>
        ))}
        <Body color={colors.muted} style={{ fontSize: 12 }}>
          {tx(`Protein hedefine ${r.proteinHit} gün ulaştın.`, `You hit your protein goal on ${r.proteinHit} days.`)}
        </Body>
      </Card>

      <SectionTitle title={tx('Antrenman', 'Training')} />
      <Row gap={10}>
        {[
          [tx('Antrenman', 'Workouts'), `${r.workouts}/${expectedWorkouts}`],
          [tx('Hacim', 'Volume'), `${(r.volume / 1000).toFixed(1)}t`],
          [tx('Süre', 'Time'), `${Math.round(r.minutes)} ${tx('dk', 'min')}`],
        ].map(([l, v]) => (
          <Card key={l} style={{ flex: 1, paddingVertical: 14 }}>
            <Label style={{ fontSize: 9 }}>{l}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.text, marginTop: 4 }}>{v}</Text>
          </Card>
        ))}
      </Row>

      {plateaus.length ? (
        <>
          <SectionTitle title={tx('Plato uyarısı', 'Plateau watch')} />
          <Card tone="outline">
            <Body color={colors.muted} style={{ fontSize: 13, marginBottom: 10 }}>
              {tx(
                'Bu hareketlerde son seanslarda rekor kıramadın. Dene: tekrar aralığını değiştir, 1 hafta yükü %10 azalt (deload) ya da varyasyon değiştir.',
                'No new bests on these lifts lately. Try: change the rep range, take a deload week at −10%, or swap the variation.',
              )}
            </Body>
            {plateaus.map((p) => {
              const ex = exerciseById(p.exerciseId);
              return (
                <Pressable
                  key={p.exerciseId}
                  style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 1, borderColor: colors.line }}
                  onPress={() => router.push(`/exercise/${p.exerciseId}`)}
                >
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, flex: 1 }}>{ex ? loc(ex).name : p.exerciseId}</Text>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.amber, fontSize: 12 }}>
                    {p.sessions} {tx('seans', 'sessions')} · ~{p.weeks} {tx('hf', 'wk')} · 1RM {round(p.best, 1)}
                  </Text>
                </Pressable>
              );
            })}
          </Card>
        </>
      ) : null}

      <SectionTitle title={tx('Vücut & su', 'Body & water')} />
      <Row gap={10}>
        <Card style={{ flex: 1 }}>
          <Label>{tx('Kilo değişimi', 'Weight change')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.text, marginTop: 4 }}>
            {r.weightDelta == null ? '—' : `${r.weightDelta > 0 ? '+' : ''}${round(r.weightDelta, 1)} kg`}
          </Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Label>{tx('Ort. su', 'Avg water')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.sky, marginTop: 4 }}>{(r.waterAvg / 1000).toFixed(1)} L</Text>
        </Card>
      </Row>
    </Screen>
  );
}
