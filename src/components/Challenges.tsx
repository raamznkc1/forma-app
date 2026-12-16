import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { macrosFor } from '../data/foods';
import { fmtNum, tx } from '../i18n';
import { useFoodById, useTargets, workoutVolume } from '../lib/hooks';
import { todayKey, useStore } from '../store/useStore';
import { colors, fonts } from '../theme';
import { Bar, Card, Label, Row } from './ui';

interface Challenge {
  id: string;
  icon: string;
  title: string;
  value: number;
  goal: number;
  unit?: string;
}

/** Pazartesiden bugüne kadar olan günlerin anahtarları */
function weekKeys() {
  const d = new Date();
  const idx = (d.getDay() + 6) % 7;
  const out: string[] = [];
  for (let i = idx; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    out.push(todayKey(x));
  }
  return out;
}

/** Yılın kaçıncı haftası (seçimleri haftaya göre döndürmek için) */
const weekNo = () => {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((d.getTime() - start.getTime()) / (7 * 864e5));
};

export function ChallengesCard() {
  const s = useStore();
  const t = useTargets();
  const getFood = useFoodById();

  const list = useMemo(() => {
    const keys = weekKeys();
    const set = new Set(keys);
    const weekWorkouts = s.workouts.filter((w) => set.has(todayKey(new Date(w.date))));
    const proteinDays = keys.filter((k) => {
      const p = (s.foodLog[k] ?? []).reduce((a, e) => {
        const f = getFood(e.foodId);
        return f ? a + macrosFor(f, e.grams).protein : a;
      }, 0);
      return p >= t.macros.protein * 0.9;
    }).length;
    const waterDays = keys.filter((k) => (s.water[k] ?? 0) >= t.water).length;
    const steps = keys.reduce((a, k) => a + (s.steps[k] ?? 0), 0);
    const loggedDays = keys.filter((k) => (s.foodLog[k] ?? []).length > 0).length;
    const volume = weekWorkouts.reduce((a, w) => a + workoutVolume(w.entries), 0);
    const cardio = s.activities.filter((a) => set.has(a.date)).reduce((a, x) => a + x.minutes, 0);
    const habitTicks = keys.reduce((a, k) => a + (s.habitLog[k]?.length ?? 0), 0);

    const pool: Challenge[] = [
      { id: 'protein', icon: '◐', title: tx('5 gün protein hedefi', 'Hit protein 5 days'), value: proteinDays, goal: 5 },
      { id: 'water', icon: '💧', title: tx('5 gün su hedefi', 'Hit water 5 days'), value: waterDays, goal: 5 },
      { id: 'steps', icon: '👟', title: tx('Haftada 50.000 adım', '50,000 steps this week'), value: steps, goal: 50000 },
      { id: 'log', icon: '✎', title: tx('7 gün besin kaydı', 'Log food 7 days'), value: loggedDays, goal: 7 },
      { id: 'volume', icon: '▲', title: tx('5 ton hacim kaldır', 'Lift 5 tonnes'), value: Math.round(volume), goal: 5000, unit: 'kg' },
      { id: 'cardio', icon: '♥', title: tx('90 dk kardiyo', '90 min cardio'), value: cardio, goal: 90, unit: tx('dk', 'min') },
      { id: 'habits', icon: '◎', title: tx('10 alışkanlık işareti', 'Tick 10 habits'), value: habitTicks, goal: 10 },
    ];
    // Her hafta: antrenman hedefi + havuzdan döndürülen 2 görev
    const n = weekNo();
    const a = pool[n % pool.length];
    const b = pool[(n + 3) % pool.length];
    return [
      { id: 'train', icon: '◆', title: tx(`${t.frequency.days} antrenman`, `${t.frequency.days} workouts`), value: weekWorkouts.length, goal: t.frequency.days },
      a,
      b,
    ];
  }, [s.workouts, s.foodLog, s.water, s.steps, s.activities, s.habitLog, t, getFood]);

  const done = list.filter((c) => c.value >= c.goal).length;
  const daysLeft = 6 - ((new Date().getDay() + 6) % 7);

  return (
    <Card>
      <Row style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <Label>
          {done}/3 {tx('tamamlandı', 'done')}
        </Label>
        <Label>{daysLeft ? tx(`${daysLeft} gün kaldı`, `${daysLeft} days left`) : tx('Son gün!', 'Last day!')}</Label>
      </Row>
      <View style={{ gap: 14 }}>
        {list.map((c) => {
          const ok = c.value >= c.goal;
          return (
            <View key={c.id}>
              <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                <Row gap={8} style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, color: ok ? colors.accentText : colors.muted, width: 20, textAlign: 'center' }}>{ok ? '✓' : c.icon}</Text>
                  <Text style={{ fontFamily: fonts.bodyMed, color: ok ? colors.muted : colors.text, textDecorationLine: ok ? 'line-through' : 'none', flex: 1 }}>{c.title}</Text>
                </Row>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 12 }}>
                  {fmtNum(Math.min(c.value, c.goal))}/{fmtNum(c.goal)}
                  {c.unit ? ` ${c.unit}` : ''}
                </Text>
              </Row>
              <Bar progress={Math.min(1, c.value / c.goal)} height={6} />
            </View>
          );
        })}
      </View>
    </Card>
  );
}
