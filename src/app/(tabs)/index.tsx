import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { IconDrop, IconFlame, IconPlus } from '../../components/icons';
import { HabitsCard } from '../../components/Habits';
import { StepsCard } from '../../components/Steps';
import { ChallengesCard } from '../../components/Challenges';
import { ReadinessCard } from '../../components/Readiness';
import { Bar, Body, Button, Card, Label, Num, Ring, Row, Screen, SectionTitle, tap } from '../../components/ui';
import { exerciseById } from '../../data/exercises';
import { loc } from '../../data/exercises.en';
import { fmtDate, greeting, tx, WEEKDAYS_SHORT } from '../../i18n';
import { useDayTotals, useStreak, useTargets } from '../../lib/hooks';
import { tipOfDay } from '../../lib/tips';
import { todayKey, useStore, type TodayCard } from '../../store/useStore';
import { colors, fonts, themeMode } from '../../theme';

export default function Today() {
  const profile = useStore((s) => s.profile);
  const programs = useStore((s) => s.programs);
  const activeProgramId = useStore((s) => s.activeProgramId);
  const workouts = useStore((s) => s.workouts);
  const water = useStore((s) => s.water[todayKey()] ?? 0);
  const addWater = useStore((s) => s.addWater);
  const startWorkout = useStore((s) => s.startWorkout);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const targets = useTargets();
  const totals = useDayTotals();
  const streak = useStreak();
  const activeFast = useStore((s) => s.fasts.find((f) => !f.end));
  const trainingDays = useStore((s) => s.settings.trainingDays);
  const hidden = useStore((s) => s.settings.hiddenCards);
  const lastMeasure = useStore((s) => s.measurements.reduce<string | undefined>((a, m) => (!a || m.date > a ? m.date : a), undefined));
  // gün farkı yerel tarih anahtarlarıyla (saat dilimi kaymasından etkilenmez)
  const daysSinceMeasure = lastMeasure ? Math.round((Date.parse(todayKey()) - Date.parse(todayKey(new Date(lastMeasure)))) / 864e5) : null;
  const show = (k: TodayCard) => !hidden?.includes(k);
  const setSettings = useStore((s) => s.setSettings);

  const program = programs.find((p) => p.id === activeProgramId) ?? programs[0];
  // Sıradaki gün: bu programla yapılan son antrenmandan sonraki gün
  const lastForProgram = workouts.find((w) => w.programId === program?.id);
  const lastIdx = program ? program.days.findIndex((d) => d.id === lastForProgram?.dayId) : -1;
  const nextDay = program ? program.days[(lastIdx + 1) % Math.max(1, program.days.length)] : undefined;

  const burned = useStore((s) => s.activities.filter((a) => a.date === todayKey()).reduce((a, x) => a + x.kcal, 0));
  const remaining = Math.round(targets.macros.kcal + burned - totals.kcal);
  const todayIdx = (new Date().getDay() + 6) % 7;
  const restDay = !!trainingDays?.length && !trainingDays.includes(todayIdx) && !streak.daysDone.has(todayIdx) && !activeWorkout;

  const beginNext = () => {
    if (!program || !nextDay) return;
    if (!activeWorkout) {
      startWorkout({
        title: `${program.name} · ${nextDay.name}`,
        programId: program.id,
        dayId: nextDay.id,
        entries: nextDay.exercises.map((e) => ({
          exerciseId: e.exerciseId,
          sets: Array.from({ length: e.sets }).map(() => ({ reps: parseInt(e.reps) || 10, weight: 0, done: false })),
        })),
      });
    }
    router.push('/workout');
  };

  return (
    <Screen>
      {/* Header */}
      <Row style={{ justifyContent: 'space-between', marginTop: 12 }}>
        <View>
          <Label>{fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 34, color: colors.text, letterSpacing: -1, marginTop: 4 }}>
            {greeting()},{'\n'}
            <Text style={{ color: colors.accentText }}>{profile.name || tx('sporcu', 'athlete')}</Text>
          </Text>
        </View>
        <Row gap={10} style={{ alignItems: 'flex-start' }}>
        <Pressable
          onPress={() => {
            tap();
            setSettings({ theme: themeMode === 'dark' ? 'light' : 'dark' });
          }}
          accessibilityRole="button"
          accessibilityLabel={tx('Koyu / açık mod', 'Dark / light mode')}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ fontSize: 20 }}>{themeMode === 'dark' ? '☀️' : '🌙'}</Text>
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconFlame color={streak.weekStreak > 0 ? colors.coral : colors.faint} filled={streak.weekStreak > 0} size={26} />
          </View>
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 12, marginTop: 4 }}>
            {streak.weekStreak} {tx('hafta', 'wk')}
          </Text>
        </View>
        </Row>
      </Row>

      {activeWorkout ? (
        <Card tone="coral" style={{ marginTop: 20 }} onPress={() => router.push('/workout')}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Label color={colors.limeInk}>{tx('Devam eden antrenman', 'Workout in progress')}</Label>
              <Text style={{ fontFamily: fonts.displayAlt, fontSize: 18, color: colors.limeInk, marginTop: 4 }} numberOfLines={1}>
                {activeWorkout.title}
              </Text>
            </View>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.limeInk }}>→</Text>
          </Row>
        </Card>
      ) : null}

      {/* Calorie hero */}
      <Card style={{ marginTop: 16, padding: 20, backgroundColor: '#141416' }} onPress={() => router.push('/nutrition')}>
        <Row gap={18}>
          <Ring size={128} stroke={13} track="#2C2C31" progress={totals.kcal / (targets.macros.kcal + burned)}>
            <Text style={{ fontFamily: fonts.display, fontSize: 30, color: '#F3EFE6', letterSpacing: -1 }}>
              {Math.abs(remaining)}
            </Text>
            <Text style={{ fontFamily: fonts.bodyMed, fontSize: 11, color: '#8C8880' }}>
              {remaining >= 0 ? tx('kcal kaldı', 'kcal left') : tx('kcal fazla', 'kcal over')}
            </Text>
            {burned ? <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: colors.coral, marginTop: 2 }}>🔥 +{burned}</Text> : null}
          </Ring>
          <View style={{ flex: 1, gap: 12 }}>
            {[
              { l: tx('Protein', 'Protein'), v: totals.protein, t: targets.macros.protein, c: colors.protein },
              { l: tx('Karbonhidrat', 'Carbs'), v: totals.carbs, t: targets.macros.carbs, c: colors.carbs },
              { l: tx('Yağ', 'Fat'), v: totals.fat, t: targets.macros.fat, c: colors.fat },
            ].map((m) => (
              <View key={m.l}>
                <Row style={{ justifyContent: 'space-between', marginBottom: 5 }}>
                  <Text style={{ fontFamily: fonts.bodyMed, color: '#F3EFE6', fontSize: 13 }}>{m.l}</Text>
                  <Text style={{ fontFamily: fonts.bodyBold, color: '#8C8880', fontSize: 12 }}>
                    {Math.round(m.v)}/{m.t}g
                  </Text>
                </Row>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: '#2C2C31', overflow: 'hidden' }}>
                  <View style={{ width: `${Math.min(100, (m.v / m.t) * 100)}%`, height: '100%', borderRadius: 3, backgroundColor: m.c }} />
                </View>
              </View>
            ))}
          </View>
        </Row>
      </Card>

      {/* Week strip */}
      <SectionTitle
        title={tx(`Bu hafta · ${streak.thisWeekCount}/${targets.frequency.days} antrenman`, `This week · ${streak.thisWeekCount}/${targets.frequency.days} workouts`)}
        action={tx('Rapor', 'Report')}
        onAction={() => router.push('/report')}
      />
      <Row gap={6}>
        {WEEKDAYS_SHORT().map((d, i) => {
          const done = streak.daysDone.has(i);
          const isToday = i === todayIdx;
          const planned = trainingDays?.includes(i);
          return (
            <Pressable
              key={i}
              onPress={() => {
                tap();
                const cur = trainingDays ?? [];
                setSettings({ trainingDays: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort() });
              }}
              accessibilityLabel={tx(`${d}: antrenman günü olarak işaretle`, `${d}: toggle training day`)}
              style={{
                flex: 1,
                height: 64,
                borderRadius: 18,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: done ? colors.lime : colors.surface,
                borderWidth: isToday ? 1.5 : 0,
                borderColor: colors.text,
              }}
            >
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: done ? colors.limeInk : colors.muted }}>{d}</Text>
              <Text style={{ fontSize: 14, marginTop: 2, color: done ? colors.limeInk : planned ? colors.accentText : colors.faint }}>{done ? '●' : planned ? '◆' : '○'}</Text>
            </Pressable>
          );
        })}
      </Row>

      <Body color={colors.faint} style={{ fontSize: 11, marginTop: 6 }}>
        {trainingDays?.length
          ? tx(`◆ planlı gün · haftada ${trainingDays.length} gün`, `◆ planned day · ${trainingDays.length} days a week`)
          : tx('Antrenman günlerini planlamak için günlere dokun', 'Tap days to plan your training days')}
      </Body>

      {/* Readiness */}
      {show('readiness') ? (
        <View style={{ marginTop: 10 }}>
          <ReadinessCard />
        </View>
      ) : null}

      {/* Next workout */}
      <SectionTitle title={tx('Sıradaki antrenman', 'Up next')} action={tx('Programlar', 'Programs')} onAction={() => router.push('/train')} />
      {daysSinceMeasure == null || daysSinceMeasure >= 14 ? (
        <Card tone="outline" style={{ marginBottom: 10 }} onPress={() => router.push('/measure')}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 16 }}>📏 {tx('Ölçüm zamanı', 'Time to measure')}</Text>
              <Body color={colors.muted} style={{ fontSize: 13, marginTop: 2 }}>
                {daysSinceMeasure == null
                  ? tx('İlk ölçümünü gir, ilerlemen buradan başlasın.', 'Log your first measurement to start tracking.')
                  : tx(`Son ölçümün ${daysSinceMeasure} gün önce. 2 haftada bir ölçmek eğilimi netleştirir.`, `Last measured ${daysSinceMeasure} days ago. Measuring every 2 weeks keeps the trend clear.`)}
              </Body>
            </View>
            <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 20 }}>→</Text>
          </Row>
        </Card>
      ) : null}
      {restDay ? (
        <Card tone="outline" style={{ marginBottom: 10 }}>
          <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17 }}>{tx('Bugün dinlenme günü 🌙', 'Rest day today 🌙')}</Text>
          <Body color={colors.muted} style={{ fontSize: 13, marginTop: 4 }}>
            {tx('Kaslar dinlenirken büyür. Hafif yürüyüş, esneme ve iyi uyku yeter.', 'Muscles grow while you rest. A light walk, stretching and good sleep are enough.')}
          </Body>
        </Card>
      ) : null}
      {program && nextDay ? (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <View style={{ padding: 20, backgroundColor: program.color }}>
            <Label color={colors.limeInk}>{program.name}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.limeInk, letterSpacing: -1, marginTop: 4, textTransform: 'uppercase' }}>
              {nextDay.name}
            </Text>
            <Text style={{ fontFamily: fonts.bodyMed, color: colors.limeInk, marginTop: 4 }}>
              {nextDay.exercises.length} {tx('hareket', 'exercises')} · {nextDay.exercises.reduce((a, e) => a + e.sets, 0)} {tx('set', 'sets')}
            </Text>
          </View>
          <View style={{ padding: 16, gap: 6 }}>
            {nextDay.exercises.slice(0, 4).map((e, i) => {
              const ex = exerciseById(e.exerciseId);
              return (
                <Row key={i} style={{ justifyContent: 'space-between' }}>
                  <Body numberOfLines={1} style={{ flex: 1 }}>
                    {ex ? loc(ex).name : e.exerciseId}
                  </Body>
                  <Body color={colors.muted}>
                    {e.sets} × {e.reps}
                  </Body>
                </Row>
              );
            })}
            {nextDay.exercises.length > 4 ? (
              <Body color={colors.muted}>+{nextDay.exercises.length - 4} {tx('daha', 'more')}</Body>
            ) : null}
            <Button title={activeWorkout ? tx('Antrenmana dön', 'Resume workout') : tx('Antrenmanı başlat', 'Start workout')} onPress={beginNext} style={{ marginTop: 10 }} />
          </View>
        </Card>
      ) : (
        <Card tone="outline" style={{ borderStyle: 'dashed', alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 18 }}>{tx('İlk programını oluştur', 'Create your first program')}</Text>
          <Body color={colors.muted} style={{ marginTop: 4, textAlign: 'center' }}>
            {tx('Hedefine göre otomatik hazırlayalım ya da kendin kur', "We'll build one for your goal, or make your own")}
          </Body>
          <Row gap={8} style={{ marginTop: 14, alignSelf: 'stretch' }}>
            <Button style={{ flex: 1 }} small title={tx('Bana program yap', 'Build for me')} onPress={() => router.push('/generator')} />
            <Button style={{ flex: 1 }} small variant="ghost" title={tx('Kendim kurayım', 'Do it myself')} onPress={() => router.push('/program/new')} />
          </Row>
        </Card>
      )}

      {show('water') ? (
        <>
      {/* Water */}
      <SectionTitle title={tx('Su', 'Water')} />
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <Num>
              {(water / 1000).toFixed(2)}
              <Text style={{ fontSize: 16, color: colors.muted }}> / {(targets.water / 1000).toFixed(1)} L</Text>
            </Num>
          </View>
          <Row gap={8}>
            <Pressable
              onPress={() => (tap(), addWater(todayKey(), -250))}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: colors.text, fontSize: 22 }}>−</Text>
            </Pressable>
            <Pressable
              onPress={() => (tap(), addWater(todayKey(), 250))}
              style={{ height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: colors.sky, flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <IconPlus color={colors.limeInk} size={16} />
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>250 ml</Text>
            </Pressable>
          </Row>
        </Row>
        <Row gap={4} style={{ marginTop: 14 }}>
          {Array.from({ length: Math.ceil(targets.water / 250) }).map((_, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center' }}>
              <IconDrop size={18} color={i < water / 250 ? colors.sky : colors.surface3} filled={i < water / 250} />
            </View>
          ))}
        </Row>
      </Card>
        </>
      ) : null}

      {show('steps') ? <StepsCard /> : null}

      {/* Weekly challenges */}
      {show('challenges') ? (
        <>
          <SectionTitle title={tx('Haftalık görevler', 'Weekly challenges')} />
          <ChallengesCard />
        </>
      ) : null}

      {/* Habits */}
      {show('habits') ? (
        <>
          <SectionTitle title={tx('Alışkanlıklar', 'Habits')} />
          <HabitsCard />
        </>
      ) : null}

      {/* Quick actions */}
      <SectionTitle title={tx('Hızlı ekle', 'Quick add')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {[
          { l: tx('Öğün', 'Meal'), c: colors.amber, to: '/food-add' },
          { l: tx('Ölçüm', 'Measure'), c: colors.violet, to: '/measure' },
          { l: tx('Aktivite', 'Activity'), c: colors.coral, to: '/activity' },
          { l: tx('Hareketler', 'Exercises'), c: colors.sky, to: '/library' },
        ].map((a) => (
          <Pressable
            key={a.l}
            onPress={() => (tap(), router.push(a.to as any))}
            style={({ pressed }) => ({
              width: '48%',
              flexGrow: 1,
              height: 84,
              borderRadius: 24,
              backgroundColor: a.c,
              padding: 14,
              justifyContent: 'space-between',
              transform: [{ scale: pressed ? 0.96 : 1 }],
            })}
          >
            <IconPlus color={colors.limeInk} size={20} />
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.limeInk, fontSize: 15 }}>{a.l}</Text>
          </Pressable>
        ))}
      </View>

      <Card style={{ marginTop: 10 }} onPress={() => router.push('/fasting')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Label>{tx('Aralıklı oruç', 'Fasting')}</Label>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17, marginTop: 4 }}>
              {activeFast
                ? tx(`${Math.floor((Date.now() - activeFast.start) / 3600000)} saattir oruçtasın`, `Fasting for ${Math.floor((Date.now() - activeFast.start) / 3600000)}h`)
                : tx('Oruç zamanlayıcısı', 'Fasting timer')}
            </Text>
          </View>
          <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 22 }}>→</Text>
        </Row>
      </Card>

      {/* Tip */}
      {show('tip') ? (
        <>
          <SectionTitle title={tx('Günün ipucu', 'Tip of the day')} action={tx('Rehber', 'Guide')} onAction={() => router.push('/guide')} />
          <Card tone="outline">
            <Body style={{ fontSize: 16, lineHeight: 23 }}>{tipOfDay()}</Body>
          </Card>
        </>
      ) : null}

      <Pressable onPress={() => router.push('/profile')} style={{ alignSelf: 'center', marginTop: 20, padding: 8 }}>
        <Text style={{ fontFamily: fonts.bodyBold, color: colors.faint, fontSize: 12 }}>⚙ {tx('Bu ekranı özelleştir', 'Customize this screen')}</Text>
      </Pressable>
    </Screen>
  );
}
