import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TopBar } from '../../components/TopBar';
import { Body, Card, Label, LineChart, Row, Screen, SectionTitle } from '../../components/ui';
import { EXERCISES, exerciseById, LEVEL_LABEL, REGIONS } from '../../data/exercises';
import { levelLabel, loc } from '../../data/exercises.en';
import { fmtDate, pick, tx } from '../../i18n';
import { oneRepMax, round } from '../../lib/calc';
import { useStore } from '../../store/useStore';
import { colors, fonts } from '../../theme';

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const raw = exerciseById(id);
  const workouts = useStore((s) => s.workouts);
  const [w, setW] = useState(320);
  const isFav = useStore((s) => s.favoriteExercises.includes(id));
  const toggleFav = useStore((s) => s.toggleFavoriteExercise);

  const history = useMemo(() => {
    const rows: { date: string; best: number; e1rm: number; reps: number }[] = [];
    for (const wk of [...workouts].reverse()) {
      const entry = wk.entries.find((e) => e.exerciseId === id);
      if (!entry || entry.sets.length === 0) continue;
      let best = entry.sets[0];
      for (const s of entry.sets) if (oneRepMax(s.weight, s.reps) > oneRepMax(best.weight, best.reps)) best = s;
      rows.push({ date: wk.date, best: best.weight, reps: best.reps, e1rm: oneRepMax(best.weight, best.reps) });
    }
    return rows;
  }, [workouts, id]);

  if (!raw) {
    return (
      <Screen header={<TopBar />}>
        <Body>{tx('Hareket bulunamadı.', 'Exercise not found.')}</Body>
      </Screen>
    );
  }
  const ex = loc(raw);
  const region = REGIONS.find((r) => r.id === ex.region)!;
  const pr = history.reduce((a, h) => (h.e1rm > a ? h.e1rm : a), 0);
  // Aynı bölge; önce farklı mekân (ev ↔ salon alternatifi), sonra ortak kas grubu
  const alternatives = EXERCISES.filter((x) => x.region === raw.region && x.id !== raw.id)
    .map((x) => ({
      x,
      score: (x.places.some((p) => !raw.places.includes(p)) ? 2 : 0) + (x.muscles.split(',')[0].trim() === raw.muscles.split(',')[0].trim() ? 3 : 0) + (x.level === raw.level ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((a) => a.x);

  return (
    <Screen
      header={
        <TopBar
          title={pick(region)}
          right={
            <Pressable
              hitSlop={10}
              onPress={() => toggleFav(raw.id)}
              accessibilityRole="button"
              accessibilityLabel={tx('Favori', 'Favorite')}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontSize: 18, color: isFav ? colors.amber : colors.faint }}>{isFav ? '★' : '☆'}</Text>
            </Pressable>
          }
        />
      }
    >
      <View style={{ marginTop: 8 }}>
        <Row gap={6}>
          {ex.places.map((p) => (
            <View key={p} style={{ backgroundColor: p === 'home' ? colors.amber : colors.sky, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: colors.limeInk }}>
                {p === 'home' ? tx('EVDE', 'HOME') : tx('SALONDA', 'GYM')}
              </Text>
            </View>
          ))}
          <View style={{ borderColor: colors.line, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: colors.muted }}>
              {levelLabel(ex.level, LEVEL_LABEL[ex.level]).toLocaleUpperCase()}
            </Text>
          </View>
        </Row>
        <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 42, color: colors.text, letterSpacing: -1.2, marginTop: 14, textTransform: 'uppercase' }}>
          {ex.name}
        </Text>
      </View>

      <Row gap={10} style={{ marginTop: 20, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }}>
          <Label>{tx('Önerilen', 'Suggested')}</Label>
          <Text style={{ fontFamily: fonts.displayAlt, fontSize: 18, color: colors.text, marginTop: 6 }}>{ex.scheme}</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Label>{tx('Ekipman', 'Equipment')}</Label>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: colors.text, marginTop: 6 }}>{ex.equipment}</Text>
        </Card>
      </Row>
      <Card style={{ marginTop: 10 }}>
        <Label>{tx('Çalışan kaslar', 'Muscles worked')}</Label>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text, marginTop: 6 }}>{ex.muscles}</Text>
      </Card>

      <SectionTitle title={tx('Nasıl yapılır', 'How to')} />
      <View style={{ gap: 10 }}>
        {ex.steps.map((s, i) => (
          <Row key={i} gap={14} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.display, color: colors.limeInk }}>{i + 1}</Text>
            </View>
            <Body style={{ flex: 1, marginTop: 5 }}>{s}</Body>
          </Row>
        ))}
      </View>

      <Card tone="outline" style={{ marginTop: 16, borderColor: colors.coral }}>
        <Label color={colors.coral}>{tx('İpucu', 'Pro tip')}</Label>
        <Body style={{ marginTop: 6 }}>{ex.tip}</Body>
      </Card>

      <SectionTitle title={tx('İlerlemen', 'Your progress')} />
      {history.length === 0 ? (
        <Body color={colors.muted}>{tx('Bu hareketi henüz kaydetmedin.', "You haven't logged this exercise yet.")}</Body>
      ) : (
        <>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <View>
                <Label>{tx('Tahmini 1RM', 'Est. 1RM')}</Label>
                <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.accentText }}>{round(pr, 1)} kg</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Label>{tx('Seans', 'Sessions')}</Label>
                <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.text }}>{history.length}</Text>
              </View>
            </Row>
            <View style={{ marginTop: 12 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
              <LineChart data={history.map((h) => round(h.e1rm, 1))} width={w} />
            </View>
          </Card>
          <View style={{ gap: 6, marginTop: 10 }}>
            {[...history].reverse().slice(0, 8).map((h, i) => (
              <Row key={i} style={{ justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderColor: colors.line }}>
                <Body color={colors.muted}>{fmtDate(h.date)}</Body>
                <Body>
                  {h.best} kg × {h.reps}
                </Body>
              </Row>
            ))}
          </View>
        </>
      )}

      {alternatives.length ? (
        <>
          <SectionTitle title={tx('Benzer hareketler', 'Similar exercises')} />
          <View style={{ gap: 8 }}>
            {alternatives.map((a) => {
              const l = loc(a);
              return (
                <Pressable key={a.id} onPress={() => router.replace({ pathname: '/exercise/[id]', params: { id: a.id } })}>
                  <Card style={{ paddingVertical: 12 }}>
                    <Row style={{ justifyContent: 'space-between' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }}>{l.name}</Text>
                        <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                          {a.places.map((p) => (p === 'home' ? tx('Ev', 'Home') : tx('Salon', 'Gym'))).join(' · ')} · {l.equipment}
                        </Text>
                      </View>
                      <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 18 }}>→</Text>
                    </Row>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
