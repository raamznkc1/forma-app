import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { tx } from '../i18n';
import { todayKey, useStore, type CheckIn } from '../store/useStore';
import { colors, fonts } from '../theme';
import { Card, Label, Row, tap } from './ui';

/** 0-100 arası hazır olma puanı */
export function readinessScore(c: CheckIn, trainedYesterday: boolean) {
  const sleep = Math.max(0, Math.min(1, (c.sleep - 4) / 4)); // 4s = 0, 8s+ = 1
  const energy = (c.energy - 1) / 4;
  const sore = 1 - (c.soreness - 1) / 4;
  const mood = c.mood ? (c.mood - 1) / 4 : energy;
  let s = sleep * 35 + energy * 25 + sore * 25 + mood * 15;
  if (trainedYesterday && c.soreness >= 4) s -= 5;
  return Math.round(Math.max(0, Math.min(100, s)));
}

function Scale({ value, onChange, labels }: { value: number; onChange: (v: number) => void; labels: [string, string] }) {
  return (
    <View>
      <Row gap={6}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => (tap(), onChange(n))}
            style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: value === n ? colors.text : colors.surface2 }}
          >
            <Text style={{ fontFamily: fonts.bodyBold, color: value === n ? colors.bg : colors.muted }}>{n}</Text>
          </Pressable>
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={{ fontFamily: fonts.body, fontSize: 10, color: colors.faint }}>{labels[0]}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 10, color: colors.faint }}>{labels[1]}</Text>
      </Row>
    </View>
  );
}

export function ReadinessCard() {
  const key = todayKey();
  const saved = useStore((s) => s.checkins[key]);
  const setCheckIn = useStore((s) => s.setCheckIn);
  const workouts = useStore((s) => s.workouts);
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState<CheckIn>(saved ?? { sleep: 7, energy: 3, soreness: 2, mood: 3 });

  const y = new Date();
  y.setDate(y.getDate() - 1);
  const trainedYesterday = workouts.some((w) => todayKey(new Date(w.date)) === todayKey(y));

  if (!saved || edit) {
    return (
      <Card>
        <Label>{tx('Günlük check-in', 'Daily check-in')}</Label>
        <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17, marginTop: 4 }}>{tx('Bugün nasılsın?', 'How do you feel today?')}</Text>

        <Row style={{ justifyContent: 'space-between', marginTop: 14 }}>
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{tx('Uyku', 'Sleep')}</Text>
          <Row gap={8}>
            <Pressable onPress={() => (tap(), setDraft((d) => ({ ...d, sleep: Math.max(0, d.sleep - 0.5) })))} style={stepBtn()}>
              <Text style={{ color: colors.text, fontFamily: fonts.bodyBold }}>−</Text>
            </Pressable>
            <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 18, minWidth: 54, textAlign: 'center' }}>
              {draft.sleep}
              {tx('s', 'h')}
            </Text>
            <Pressable onPress={() => (tap(), setDraft((d) => ({ ...d, sleep: Math.min(14, d.sleep + 0.5) })))} style={stepBtn()}>
              <Text style={{ color: colors.text, fontFamily: fonts.bodyBold }}>+</Text>
            </Pressable>
          </Row>
        </Row>

        <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, marginTop: 14, marginBottom: 6 }}>{tx('Enerji', 'Energy')}</Text>
        <Scale value={draft.energy} onChange={(v) => setDraft((d) => ({ ...d, energy: v }))} labels={[tx('bitkin', 'drained'), tx('enerjik', 'energized')]} />
        <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, marginTop: 10, marginBottom: 6 }}>{tx('Kas ağrısı', 'Soreness')}</Text>
        <Scale value={draft.soreness} onChange={(v) => setDraft((d) => ({ ...d, soreness: v }))} labels={[tx('yok', 'none'), tx('çok', 'very')]} />
        <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, marginTop: 10, marginBottom: 6 }}>{tx('Ruh hali', 'Mood')}</Text>
        <Scale value={draft.mood ?? 3} onChange={(v) => setDraft((d) => ({ ...d, mood: v }))} labels={[tx('kötü', 'low'), tx('harika', 'great')]} />

        <Pressable
          onPress={() => {
            tap();
            setCheckIn(key, draft);
            setEdit(false);
          }}
          style={{ marginTop: 16, height: 46, borderRadius: 23, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>{tx('Kaydet', 'Save')}</Text>
        </Pressable>
      </Card>
    );
  }

  const score = readinessScore(saved, trainedYesterday);
  const level = score >= 70 ? 'high' : score >= 45 ? 'mid' : 'low';
  const tone = level === 'high' ? colors.lime : level === 'mid' ? colors.amber : colors.coral;
  const advice =
    level === 'high'
      ? tx('Hazırsın! Ağır bir antrenman ya da yeni rekor denemesi için iyi bir gün.', 'You are ready! A good day for a heavy session or a PR attempt.')
      : level === 'mid'
        ? tx('Normal antrenman yap, ama zorlamadan. RPE 7-8 civarında kal.', "Train as usual but don't grind. Stay around RPE 7-8.")
        : tx('Toparlanmaya odaklan: hafif kardiyo, mobilite ya da dinlenme. Erken yat.', 'Focus on recovery: light cardio, mobility or rest. Get to bed early.');

  return (
    <Card onPress={() => (setDraft(saved), setEdit(true))}>
      <Row gap={16}>
        <View style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 6, borderColor: tone, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.text }}>{score}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Label>{tx('Hazır olma', 'Readiness')}</Label>
          <Text style={{ fontFamily: fonts.body, color: colors.text, fontSize: 13, marginTop: 4, lineHeight: 18 }}>{advice}</Text>
          <Text style={{ fontFamily: fonts.bodyMed, color: colors.faint, fontSize: 11, marginTop: 6 }}>
            {tx('Uyku', 'Sleep')} {saved.sleep}
            {tx('s', 'h')} · {tx('Enerji', 'Energy')} {saved.energy}/5 · {tx('Ağrı', 'Sore')} {saved.soreness}/5
          </Text>
        </View>
      </Row>
    </Card>
  );
}

const stepBtn = () => ({ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surface2, alignItems: 'center' as const, justifyContent: 'center' as const });
