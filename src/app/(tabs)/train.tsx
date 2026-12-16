import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { IconChevron, IconPlus } from '../../components/icons';
import { MuscleMap } from '../../components/MuscleMap';
import { Body, Card, Display, Label, Row, Screen, SectionTitle, tap } from '../../components/ui';
import { REGIONS } from '../../data/exercises';
import { programFromTemplate, TEMPLATES } from '../../data/templates';
import { fmtDate, pick, tx, fmtNum } from '../../i18n';
import { useTargets, workoutVolume } from '../../lib/hooks';
import { useStore } from '../../store/useStore';
import { colors, fonts } from '../../theme';

export default function Train() {
  const programs = useStore((s) => s.programs);
  const activeProgramId = useStore((s) => s.activeProgramId);
  const setActiveProgram = useStore((s) => s.setActiveProgram);
  const saveProgram = useStore((s) => s.saveProgram);
  const workouts = useStore((s) => s.workouts);
  const place = useStore((s) => s.profile.place);
  const startWorkout = useStore((s) => s.startWorkout);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const { frequency } = useTargets();

  const templates = [...TEMPLATES].sort((a, b) => (a.place === place ? -1 : 0) - (b.place === place ? -1 : 0));

  const quickStart = () => {
    if (!activeWorkout) startWorkout({ title: tx('Serbest Antrenman', 'Quick Workout'), entries: [] });
    router.push('/workout');
  };

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginTop: 12, alignItems: 'flex-end' }}>
        <Display>{tx('Antren-\nman', 'Train')}</Display>
        <Pressable
          onPress={() => (tap(), quickStart())}
          style={{ backgroundColor: colors.lime, height: 48, paddingHorizontal: 18, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 6 }}
        >
          <IconPlus color={colors.limeInk} size={16} />
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>{tx('Boş başlat', 'Quick start')}</Text>
        </Pressable>
      </Row>

      <Card style={{ marginTop: 20 }} tone="outline">
        <Label>{tx('Hedefine göre öneri', 'Recommended for your goal')}</Label>
        <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 20, marginTop: 6 }}>
          {tx(`Haftada ${frequency.days} gün`, `${frequency.days} days / week`)} · {frequency.split}
        </Text>
        <Body color={colors.muted} style={{ marginTop: 4 }}>
          {tx('Kardiyo', 'Cardio')}: {frequency.cardio}
        </Body>
      </Card>

      <Card tone="lime" style={{ marginTop: 10 }} onPress={() => router.push('/generator')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.display, color: colors.limeInk, fontSize: 20 }}>{tx('Bana program yap', 'Build my program')}</Text>
            <Body color={colors.limeInk} style={{ fontSize: 13, marginTop: 2 }}>
              {tx('Hedef, gün ve süreye göre otomatik plan', 'Auto plan from goal, days and time')}
            </Body>
          </View>
          <Text style={{ fontFamily: fonts.display, color: colors.limeInk, fontSize: 26 }}>✦</Text>
        </Row>
      </Card>

      <Row gap={10} style={{ marginTop: 10 }}>
        {[
          { l: tx('Hesapla', 'Calculate'), s: tx('1RM, plaka', '1RM, plates'), to: '/tools', c: colors.violet },
          { l: tx('Geçmiş', 'History'), s: tx(`${workouts.length} antrenman`, `${workouts.length} workouts`), to: '/history', c: colors.sky },
          { l: tx('Zamanlayıcı', 'Timer'), s: 'Tabata, HIIT', to: '/timer', c: colors.amber },
        ].map((x) => (
          <Pressable
            key={x.to}
            onPress={() => (tap(), router.push(x.to as any))}
            style={({ pressed }) => ({ flex: 1, borderRadius: 22, padding: 16, backgroundColor: x.c, transform: [{ scale: pressed ? 0.97 : 1 }] })}
          >
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.limeInk, fontSize: 16 }}>{x.l}</Text>
            <Text style={{ fontFamily: fonts.bodyMed, color: colors.limeInk, fontSize: 12, marginTop: 2, opacity: 0.8 }}>{x.s}</Text>
          </Pressable>
        ))}
      </Row>

      <SectionTitle title={tx('Son 7 günde çalışan kaslar', 'Muscles trained · last 7 days')} />
      <Card>
        <MuscleMap workouts={workouts} />
      </Card>

      {/* Library by region */}
      <SectionTitle title={tx('Hareket kütüphanesi', 'Exercise library')} action={tx('Tümü', 'All')} onAction={() => router.push('/library')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
        {REGIONS.map((r, i) => (
          <Pressable
            key={r.id}
            onPress={() => (tap(), router.push({ pathname: '/library', params: { region: r.id } }))}
            style={({ pressed }) => ({
              width: 112,
              height: 132,
              borderRadius: 22,
              padding: 14,
              justifyContent: 'space-between',
              backgroundColor: i % 3 === 0 ? colors.surface : i % 3 === 1 ? colors.surface2 : colors.surface,
              borderWidth: 1,
              borderColor: colors.line,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            })}
          >
            <Text style={{ fontSize: 30, color: colors.accentText }}>{r.emoji}</Text>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 16 }}>{pick(r)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* My programs */}
      <SectionTitle title={tx('Programlarım', 'My programs')} action={tx('Yeni', 'New')} onAction={() => router.push('/program/new')} />
      {programs.length === 0 ? (
        <Card tone="outline" style={{ borderStyle: 'dashed' }} onPress={() => router.push('/program/new')}>
          <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 18 }}>{tx('Kendi programını kur', 'Build your own program')}</Text>
          <Body color={colors.muted} style={{ marginTop: 4 }}>
            {tx('Günleri, hareketleri, set ve tekrarları sen belirle.', 'You pick the days, exercises, sets and reps.')}
          </Body>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          {programs.map((p) => {
            const active = p.id === activeProgramId;
            return (
              <Card key={p.id} onPress={() => router.push({ pathname: '/program/[id]', params: { id: p.id } })}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Row gap={12} style={{ flex: 1 }}>
                    <View style={{ width: 14, height: 44, borderRadius: 7, backgroundColor: p.color }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 18 }} numberOfLines={1}>
                        {p.name}
                      </Text>
                      <Body color={colors.muted} style={{ fontSize: 13 }}>
                        {p.days.length} {tx('gün', 'days')} · {p.days.reduce((a, d) => a + d.exercises.length, 0)} {tx('hareket', 'exercises')}
                      </Body>
                    </View>
                  </Row>
                  <Pressable
                    onPress={() => (tap(), setActiveProgram(p.id))}
                    style={{
                      paddingHorizontal: 12,
                      height: 30,
                      borderRadius: 15,
                      justifyContent: 'center',
                      backgroundColor: active ? colors.lime : 'transparent',
                      borderWidth: 1,
                      borderColor: active ? colors.lime : colors.line,
                    }}
                  >
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: active ? colors.limeInk : colors.muted }}>
                      {active ? tx('AKTİF', 'ACTIVE') : tx('Aktif yap', 'Set active')}
                    </Text>
                  </Pressable>
                </Row>
              </Card>
            );
          })}
        </View>
      )}

      {/* Templates */}
      <SectionTitle title={tx('Hazır şablonlar', 'Templates')} />
      <View style={{ gap: 10 }}>
        {templates.map((t) => (
          <Card
            key={t.id}
            onPress={() => {
              const p = programFromTemplate(t);
              saveProgram(p);
              router.push({ pathname: '/program/[id]', params: { id: p.id } });
            }}
          >
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Row gap={8}>
                  <View style={{ backgroundColor: t.color, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: colors.limeInk }}>
                      {t.place === 'home' ? tx('EV', 'HOME') : tx('SALON', 'GYM')} · {t.daysPerWeek}
                      {tx('G', 'D')}
                    </Text>
                  </View>
                </Row>
                <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17, marginTop: 8 }}>{t.name()}</Text>
                <Body color={colors.muted} style={{ fontSize: 13, marginTop: 2 }}>
                  {t.desc()}
                </Body>
              </View>
              <IconChevron color={colors.muted} />
            </Row>
          </Card>
        ))}
      </View>

      {/* History */}
      <SectionTitle title={tx('Geçmiş', 'History')} action={workouts.length ? tx('Rekorlar', 'Records') : undefined} onAction={() => router.push('/records')} />
      {workouts.length === 0 ? (
        <Body color={colors.muted}>{tx('Henüz kayıtlı antrenman yok.', 'No workouts logged yet.')}</Body>
      ) : (
        <View style={{ gap: 8 }}>
          {workouts.slice(0, 5).map((w) => (
            <Card key={w.id} style={{ paddingVertical: 14 }} onPress={() => router.push({ pathname: '/history', params: { id: w.id } })}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }} numberOfLines={1}>
                    {w.title}
                  </Text>
                  <Body color={colors.muted} style={{ fontSize: 12 }}>
                    {fmtDate(w.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {Math.round(w.durationSec / 60)} {tx('dk', 'min')}
                  </Body>
                </View>
                <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 18 }}>
                  {fmtNum(Math.round(workoutVolume(w.entries)))}
                  <Text style={{ fontSize: 11, color: colors.muted }}> kg</Text>
                </Text>
              </Row>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
