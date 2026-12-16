import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { ActivityCalendar } from '../components/ActivityCalendar';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Empty, Label, Row, Screen } from '../components/ui';
import { exerciseById } from '../data/exercises';
import { loc } from '../data/exercises.en';
import { fmtDate, tx, fmtNum } from '../i18n';
import { workoutVolume } from '../lib/hooks';
import { useStore } from '../store/useStore';
import { RATINGS } from '../lib/ratings';
import { colors, fonts } from '../theme';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function History() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const workouts = useStore((s) => s.workouts);
  const deleteWorkout = useStore((s) => s.deleteWorkout);
  const startWorkout = useStore((s) => s.startWorkout);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const w = id ? workouts.find((x) => x.id === id) : undefined;

  if (w) {
    return (
      <Screen header={<TopBar title={fmtDate(w.date, { weekday: 'long', day: 'numeric', month: 'long' })} />}>
        <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.text, letterSpacing: -1, marginTop: 8, textTransform: 'uppercase' }}>{w.title}</Text>
        {w.rating ? (
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, marginTop: 6 }}>
            {RATINGS[w.rating - 1].e} {RATINGS[w.rating - 1].l()}
          </Text>
        ) : null}
        <Row gap={10} style={{ marginTop: 16 }}>
          {[
            [tx('Süre', 'Time'), `${Math.round(w.durationSec / 60)} ${tx('dk', 'min')}`],
            [tx('Hacim', 'Volume'), `${fmtNum(Math.round(workoutVolume(w.entries)))} kg`],
            ['Set', String(w.entries.reduce((a, e) => a + e.sets.length, 0))],
          ].map(([l, v]) => (
            <Card key={l} style={{ flex: 1, paddingVertical: 14 }}>
              <Label style={{ fontSize: 9 }}>{l}</Label>
              <Text style={{ fontFamily: fonts.display, fontSize: 18, color: colors.text, marginTop: 4 }}>{v}</Text>
            </Card>
          ))}
        </Row>
        <View style={{ gap: 10, marginTop: 16 }}>
          {w.entries.map((e, i) => {
            const ex = exerciseById(e.exerciseId);
            return (
              <Card key={i}>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.accentText, fontSize: 16 }}>{ex ? loc(ex).name : e.exerciseId}</Text>
                {e.note ? (
                  <Body color={colors.muted} style={{ fontSize: 13, fontStyle: 'italic', marginTop: 2 }}>
                    “{e.note}”
                  </Body>
                ) : null}
                {e.sets.map((s, j) => (
                  <Row key={j} style={{ justifyContent: 'space-between', marginTop: 6 }}>
                    <Body color={colors.muted}>Set {j + 1}</Body>
                    <Body>
                      {s.weight} kg × {s.reps}
                    </Body>
                  </Row>
                ))}
              </Card>
            );
          })}
        </View>
        <Button
          title={activeWorkout ? tx('Devam eden antrenmana dön', 'Back to current workout') : tx('Bu antrenmanı tekrarla', 'Repeat this workout')}
          style={{ marginTop: 20 }}
          onPress={() => {
            if (!activeWorkout) {
              startWorkout({
                title: w.title,
                programId: w.programId,
                entries: w.entries.map((e) => ({
                  exerciseId: e.exerciseId,
                  supersetNext: e.supersetNext,
                  sets: e.sets.map((s) => ({ weight: s.weight, reps: s.reps, done: false })),
                })),
              });
            }
            router.push('/workout');
          }}
        />
        <Button
          variant="danger"
          title={tx('Kaydı sil', 'Delete entry')}
          style={{ marginTop: 10 }}
          onPress={() => {
            deleteWorkout(w.id);
            goBack();
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen header={<TopBar title={tx('Antrenman geçmişi', 'Workout history')} />}>
      {workouts.length === 0 ? (
        <Empty title={tx('Henüz antrenman yok', 'No workouts yet')} sub={tx('İlk antrenmanını tamamla, burada görünsün.', 'Finish your first workout to see it here.')} />
      ) : (
        <View style={{ gap: 8 }}>
          <Card style={{ marginBottom: 8 }}>
            <ActivityCalendar workouts={workouts} />
          </Card>
          {workouts.map((x) => (
            <Pressable key={x.id} onPress={() => router.setParams({ id: x.id })}>
              <Card style={{ paddingVertical: 14 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }} numberOfLines={1}>
                      {x.title}
                    </Text>
                    <Body color={colors.muted} style={{ fontSize: 12 }}>
                      {fmtDate(x.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · {Math.round(x.durationSec / 60)} {tx('dk', 'min')}
                    </Body>
                  </View>
                  <Text style={{ fontFamily: fonts.display, color: colors.text }}>{fmtNum(Math.round(workoutVolume(x.entries)))} kg</Text>
                </Row>
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}
