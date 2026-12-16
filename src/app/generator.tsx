import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Chip, Label, Row, Screen, SectionTitle, Segmented } from '../components/ui';
import { exerciseById, REGIONS, type Place, type Region } from '../data/exercises';
import { loc } from '../data/exercises.en';
import { pick, tx } from '../i18n';
import { GOALS, type Experience, type Goal } from '../lib/calc';
import { generateProgram } from '../lib/generator';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

export default function Generator() {
  const profile = useStore((s) => s.profile);
  const saveProgram = useStore((s) => s.saveProgram);
  const setActiveProgram = useStore((s) => s.setActiveProgram);

  const [goal, setGoal] = useState<Goal>(profile.goal);
  const [days, setDays] = useState(3);
  const [place, setPlace] = useState<Place>(profile.place);
  const [exp, setExp] = useState<Experience>(profile.experience);
  const [minutes, setMinutes] = useState(45);
  const [focus, setFocus] = useState<Region | undefined>();
  const [seed, setSeed] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const program = useMemo(() => generateProgram({ goal, days, place, experience: exp, minutes, focus, seed }), [goal, days, place, exp, minutes, focus, seed]);

  const save = () => {
    saveProgram(program);
    setActiveProgram(program.id);
    router.replace(`/program/${program.id}`);
  };

  return (
    <Screen header={<TopBar title={tx('Program oluşturucu', 'Program builder')} />}>
      <Body color={colors.muted}>
        {tx('Hedefini ve zamanını seç, sana özel bir program hazırlayalım. Sonra istediğin gibi düzenleyebilirsin.', "Pick your goal and time, we'll build a program for you. You can edit it afterwards.")}
      </Body>

      <SectionTitle title={tx('Hedef', 'Goal')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GOALS.map((g) => (
          <Chip key={g.id} label={pick(g)} active={goal === g.id} onPress={() => setGoal(g.id)} />
        ))}
      </View>

      <SectionTitle title={tx('Haftada kaç gün?', 'Days per week')} />
      <Segmented options={[2, 3, 4, 5, 6].map((d) => ({ id: String(d), label: String(d) }))} value={String(days)} onChange={(v) => setDays(Number(v))} />

      <SectionTitle title={tx('Antrenman süresi', 'Session length')} />
      <Segmented options={[30, 45, 60, 75].map((d) => ({ id: String(d), label: `${d} ${tx('dk', 'min')}` }))} value={String(minutes)} onChange={(v) => setMinutes(Number(v))} />

      <SectionTitle title={tx('Yer ve seviye', 'Place & level')} />
      <Segmented
        options={[
          { id: 'home', label: tx('Ev', 'Home') },
          { id: 'gym', label: tx('Salon', 'Gym') },
        ]}
        value={place}
        onChange={setPlace}
      />
      <View style={{ height: 8 }} />
      <Segmented
        options={[
          { id: 'beginner', label: tx('Başlangıç', 'Beginner') },
          { id: 'intermediate', label: tx('Orta', 'Intermediate') },
          { id: 'advanced', label: tx('İleri', 'Advanced') },
        ]}
        value={exp}
        onChange={setExp}
      />

      <SectionTitle title={tx('Odak bölge (opsiyonel)', 'Focus area (optional)')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {REGIONS.filter((r) => r.id !== 'kardiyo' && r.id !== 'tumvucut').map((r) => (
          <Chip key={r.id} label={pick(r)} active={focus === r.id} onPress={() => setFocus(focus === r.id ? undefined : r.id)} />
        ))}
      </View>

      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 28, marginBottom: 12 }}>
        <View style={{ flex: 1 }}>
          <Label>{tx('Önizleme', 'Preview')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.text, marginTop: 4 }}>{program.name}</Text>
        </View>
        <Button variant="ghost" title={tx('Karıştır', 'Shuffle')} icon="↻" onPress={() => setSeed((x) => x + 1)} />
      </Row>

      <View style={{ gap: 10 }}>
        {program.days.map((d) => (
          <Card key={d.id}>
            <Text style={{ fontFamily: fonts.displayAlt, fontSize: 16, color: colors.text, marginBottom: 8 }}>{d.name}</Text>
            {d.exercises.map((e, i) => {
              const ex = exerciseById(e.exerciseId);
              return (
                <Row key={i} style={{ justifyContent: 'space-between', paddingVertical: 5 }}>
                  <Text style={{ fontFamily: fonts.bodyMed, color: colors.text, flex: 1 }} numberOfLines={1}>
                    {ex ? loc(ex).name : e.exerciseId}
                  </Text>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted }}>
                    {e.sets}×{e.reps}
                  </Text>
                </Row>
              );
            })}
          </Card>
        ))}
      </View>

      <Button title={tx('Programı kaydet ve başla', 'Save & make active')} style={{ marginTop: 20 }} onPress={save} />
    </Screen>
  );
}
