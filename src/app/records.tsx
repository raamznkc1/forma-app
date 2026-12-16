import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Card, Chip, Empty, Label, Row, Screen } from '../components/ui';
import { exerciseById, REGIONS, type Region } from '../data/exercises';
import { loc } from '../data/exercises.en';
import { fmtDate, pick, tx } from '../i18n';
import { oneRepMax, round } from '../lib/calc';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

interface Rec {
  id: string;
  e1rm: number;
  e1rmDate: string;
  heaviest: number;
  heaviestReps: number;
  mostReps: number;
  sessions: number;
  first: number; // ilk seanstaki en iyi e1RM
}

export default function Records() {
  const workouts = useStore((s) => s.workouts);
  const [region, setRegion] = useState<Region | undefined>();

  const records = useMemo(() => {
    const map: Record<string, Rec> = {};
    // eskiden yeniye
    for (const w of [...workouts].reverse()) {
      for (const e of w.entries) {
        const best = Math.max(0, ...e.sets.map((s) => oneRepMax(s.weight, s.reps)));
        const r = (map[e.exerciseId] ??= { id: e.exerciseId, e1rm: 0, e1rmDate: w.date, heaviest: 0, heaviestReps: 0, mostReps: 0, sessions: 0, first: best });
        r.sessions++;
        if (best > r.e1rm) {
          r.e1rm = best;
          r.e1rmDate = w.date;
        }
        for (const s of e.sets) {
          if (s.weight > r.heaviest || (s.weight === r.heaviest && s.reps > r.heaviestReps)) {
            r.heaviest = s.weight;
            r.heaviestReps = s.reps;
          }
          r.mostReps = Math.max(r.mostReps, s.reps);
        }
      }
    }
    return Object.values(map).sort((a, b) => b.e1rmDate.localeCompare(a.e1rmDate));
  }, [workouts]);

  const list = records.filter((r) => !region || exerciseById(r.id)?.region === region);
  const regions = REGIONS.filter((rg) => records.some((r) => exerciseById(r.id)?.region === rg.id));

  return (
    <Screen header={<TopBar title={tx('Kişisel rekorlar', 'Personal records')} />}>
      {records.length === 0 ? (
        <Empty title={tx('Henüz rekor yok', 'No records yet')} sub={tx('Antrenman kaydettikçe rekorların burada birikir.', 'Your records build up here as you log workouts.')} />
      ) : (
        <>
          <Row gap={8} style={{ flexWrap: 'wrap', marginTop: 4, marginBottom: 14 }}>
            <Chip label={tx('Tümü', 'All')} active={!region} onPress={() => setRegion(undefined)} />
            {regions.map((r) => (
              <Chip key={r.id} label={pick(r)} active={region === r.id} onPress={() => setRegion(r.id)} />
            ))}
          </Row>
          <View style={{ gap: 10 }}>
            {list.map((r) => {
              const ex = exerciseById(r.id);
              const gain = r.first > 0 ? Math.round(((r.e1rm - r.first) / r.first) * 100) : 0;
              const bodyweight = r.heaviest === 0;
              return (
                <Pressable key={r.id} onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: r.id } })}>
                  <Card>
                    <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 16 }} numberOfLines={1}>
                          {ex ? loc(ex).name : r.id}
                        </Text>
                        <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginTop: 2 }}>
                          {r.sessions} {tx('seans', r.sessions === 1 ? 'session' : 'sessions')} · {tx('rekor', 'PR')} {fmtDate(r.e1rmDate)}
                        </Text>
                      </View>
                      {gain > 0 ? (
                        <View style={{ backgroundColor: colors.lime, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 }}>
                          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 12 }}>+{gain}%</Text>
                        </View>
                      ) : null}
                    </Row>
                    <Row gap={8} style={{ marginTop: 12 }}>
                      {(bodyweight
                        ? [[tx('En çok tekrar', 'Most reps'), String(r.mostReps)]]
                        : [
                            [tx('Tahmini 1RM', 'Est. 1RM'), `${round(r.e1rm, 1)} kg`],
                            [tx('En ağır', 'Heaviest'), `${r.heaviest} × ${r.heaviestReps}`],
                            [tx('En çok tekrar', 'Most reps'), String(r.mostReps)],
                          ]
                      ).map(([l, v]) => (
                        <View key={l} style={{ flex: 1, backgroundColor: colors.surface2, borderRadius: 14, padding: 10 }}>
                          <Label style={{ fontSize: 9 }}>{l}</Label>
                          <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 16, marginTop: 4 }}>{v}</Text>
                        </View>
                      ))}
                    </Row>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}
