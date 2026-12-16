import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExerciseBrowser } from '../components/ExerciseBrowser';
import { IconCheck, IconClose, IconTimer } from '../components/icons';
import { Body, Button, Card, Label, Row, tap } from '../components/ui';
import { RATINGS } from '../lib/ratings';
import { exerciseById } from '../data/exercises';
import { loc } from '../data/exercises.en';
import { tx, fmtNum } from '../i18n';
import { oneRepMax, round } from '../lib/calc';
import { cancelScheduled, scheduleRestDone } from '../lib/reminders';
import { workoutVolume } from '../lib/hooks';
import { todayKey, useStore, type WorkoutEntry, type WorkoutLog } from '../store/useStore';
import { readinessScore } from '../components/Readiness';
import { colors, fonts } from '../theme';

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const ss = s % 60;
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}:${String(m % 60).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${m}:${String(ss).padStart(2, '0')}`;
};

const ask = (title: string, msg: string, yes: string, onYes: () => void) => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${msg}`)) onYes();
    return;
  }
  Alert.alert(title, msg, [
    { text: tx('Vazgeç', 'Cancel'), style: 'cancel' },
    { text: yes, style: 'destructive', onPress: onYes },
  ]);
};

async function shareSummary(log: WorkoutLog, prs: string[]) {
  const vol = Math.round(workoutVolume(log.entries));
  const lines = [
    `💪 ${log.title}`,
    `⏱ ${Math.round(log.durationSec / 60)} ${tx('dk', 'min')} · 🏋️ ${fmtNum(vol)} kg · ${log.entries.reduce((a, e) => a + e.sets.length, 0)} ${tx("set", "sets")}`,
    '',
    ...log.entries.map((e) => {
      const ex = exerciseById(e.exerciseId);
      const best = e.sets.reduce((a, s) => (s.weight * s.reps > a.weight * a.reps ? s : a), e.sets[0]);
      return `• ${ex ? loc(ex).name : e.exerciseId}: ${e.sets.length}×${best ? (best.weight ? `${best.weight} kg × ${best.reps}` : best.reps) : ''}`;
    }),
    ...(prs.length ? ['', `🏆 ${tx('Yeni rekorlar', 'New records')}:`, ...prs.map((p) => `  ${p}`)] : []),
    '',
    tx('FORMA ile kaydedildi', 'Logged with FORMA'),
  ];
  const message = lines.join('\n');
  if (Platform.OS === 'web') {
    const nav = navigator as Navigator & { share?: (d: { text: string }) => Promise<void> };
    if (nav.share) await nav.share({ text: message }).catch(() => {});
    else await navigator.clipboard?.writeText(message);
    return;
  }
  await Share.share({ message });
}

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));


export default function Workout() {
  const insets = useSafeAreaInsets();
  const active = useStore((s) => s.activeWorkout);
  const workouts = useStore((s) => s.workouts);
  const programs = useStore((s) => s.programs);
  const update = useStore((s) => s.updateActiveWorkout);
  const [lightened, setLightened] = useState(false);
  const todayCheckin = useStore((s) => s.checkins[todayKey()]);
  const trainedYesterday = useStore((s) => {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return s.workouts.some((w) => todayKey(new Date(w.date)) === todayKey(y));
  });
  const readiness = todayCheckin ? readinessScore(todayCheckin, trainedYesterday) : null;
  const lowReadiness = readiness != null && readiness < 50;
  const finish = useStore((s) => s.finishWorkout);
  const rateWorkout = useStore((s) => s.rateWorkout);
  const cancel = useStore((s) => s.cancelWorkout);
  const defaultRest = useStore((s) => s.settings.restTimerSec);

  const [now, setNow] = useState(Date.now());
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [restTotal, setRestTotal] = useState(90);
  /** 'add' = yeni hareket, sayı = o sıradaki hareketi değiştir */
  const [picker, setPicker] = useState<false | 'add' | number>(false);
  const [noteOpen, setNoteOpen] = useState<Record<number, boolean>>({});
  const [summary, setSummary] = useState<{ log: WorkoutLog; prs: string[] } | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Dinlenme bitişi için yerel bildirim; süre değişince yeniden planlanır
  useEffect(() => {
    if (!restEnd) return;
    let id: string | null = null;
    let cancelled = false;
    scheduleRestDone((restEnd - Date.now()) / 1000).then((x) => {
      if (cancelled) cancelScheduled(x);
      else id = x;
    });
    return () => {
      cancelled = true;
      cancelScheduled(id);
    };
  }, [restEnd]);

  const restLeft = restEnd ? Math.max(0, Math.round((restEnd - now) / 1000)) : 0;
  useEffect(() => {
    if (restEnd && restLeft === 0) {
      setRestEnd(null);
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [restLeft, restEnd]);

  const restFor = (exerciseId: string) => {
    const day = programs.find((p) => p.id === active?.programId)?.days.find((d) => d.id === active?.dayId);
    return day?.exercises.find((e) => e.exerciseId === exerciseId)?.restSec ?? defaultRest;
  };

  /** her hareket için son seanstaki setler */
  const previous = useMemo(() => {
    const map: Record<string, { reps: number; weight: number }[]> = {};
    for (const w of workouts) for (const e of w.entries) if (!map[e.exerciseId]) map[e.exerciseId] = e.sets;
    return map;
  }, [workouts]);

  const lastNote = useMemo(() => {
    const map: Record<string, string> = {};
    for (const w of workouts) for (const e of w.entries) if (e.note && !map[e.exerciseId]) map[e.exerciseId] = e.note;
    return map;
  }, [workouts]);

  /** Aşamalı yüklenme: geçen seansta hedef tekrarların hepsi yapıldıysa ağırlık artışı öner */
  const overload = (exerciseId: string) => {
    const prev = previous[exerciseId];
    if (!prev?.length) return null;
    const top = Math.max(...prev.map((s) => s.weight));
    if (top <= 0) return null;
    const day = programs.find((p) => p.id === active?.programId)?.days.find((d) => d.id === active?.dayId);
    const target = day?.exercises.find((e) => e.exerciseId === exerciseId)?.reps;
    const nums = (target ?? '').match(/\d+/g)?.map(Number) ?? [];
    const goal = nums.length ? Math.max(...nums) : 10;
    if (/\d\s*(s|sn|dk|min)\b/i.test(target ?? "") || goal > 30) return null;
    const topSets = prev.filter((s) => s.weight === top);
    if (!topSets.every((s) => s.reps >= goal)) return null;
    const ex = exerciseById(exerciseId);
    const step = ex && ['bacak', 'kalca'].includes(ex.region) && top >= 40 ? 5 : 2.5;
    return top + step;
  };

  /** Ağır ilk set için ısınma önerisi: %40×8, %60×5, %80×3 (2.5 kg'a yuvarlı) */
  const warmup = (e: WorkoutEntry) => {
    const top = Math.max(0, ...e.sets.map((s) => s.weight), ...(previous[e.exerciseId] ?? []).map((s) => s.weight));
    if (top < 40 || e.sets.some((s) => s.done)) return null;
    const r = (p: number) => Math.round((top * p) / 2.5) * 2.5;
    return `${r(0.4)}×8 · ${r(0.6)}×5 · ${r(0.8)}×3`;
  };

  const bestE1rm = useMemo(() => {
    const map: Record<string, number> = {};
    for (const w of workouts)
      for (const e of w.entries)
        for (const s of e.sets) map[e.exerciseId] = Math.max(map[e.exerciseId] ?? 0, oneRepMax(s.weight, s.reps));
    return map;
  }, [workouts]);

  if (summary) {
    const vol = workoutVolume(summary.log.entries);
    const sets = summary.log.entries.reduce((a, e) => a + e.sets.length, 0);
    return (
      <View style={{ flex: 1, backgroundColor: colors.lime, paddingTop: insets.top + 40, paddingHorizontal: 24 }}>
        <View style={{ maxWidth: 560, width: '100%', alignSelf: 'center', flex: 1 }}>
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, letterSpacing: 2, fontSize: 12 }}>
            {tx('ANTRENMAN TAMAMLANDI', 'WORKOUT COMPLETE')}
          </Text>
          <Text style={{ fontFamily: fonts.display, color: colors.limeInk, fontSize: 64, lineHeight: 62, letterSpacing: -3, marginTop: 12 }}>
            {tx('HARİKA\nİŞ!', 'GREAT\nWORK!')}
          </Text>
          <Row gap={10} style={{ marginTop: 32 }}>
            {[
              [tx('Süre', 'Time'), fmt(summary.log.durationSec)],
              [tx('Hacim', 'Volume'), `${fmtNum(Math.round(vol))} kg`],
              ['Set', String(sets)],
            ].map(([l, v]) => (
              <View key={l} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 18, padding: 14 }}>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 11, opacity: 0.7 }}>{l}</Text>
                <Text style={{ fontFamily: fonts.display, color: colors.limeInk, fontSize: 20, marginTop: 4 }}>{v}</Text>
              </View>
            ))}
          </Row>
          {summary.prs.length > 0 ? (
            <View style={{ marginTop: 20, backgroundColor: colors.limeInk, borderRadius: 22, padding: 18 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.lime, letterSpacing: 1.5, fontSize: 11 }}>
                🏆 {tx('YENİ REKORLAR', 'NEW RECORDS')}
              </Text>
              {summary.prs.map((p) => (
                <Text key={p} style={{ fontFamily: fonts.bodyBold, color: '#F3EFE6', fontSize: 15, marginTop: 8 }}>
                  {p}
                </Text>
              ))}
            </View>
          ) : null}
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, letterSpacing: 1.5, fontSize: 11, marginTop: 24 }}>
            {tx('NASIL GEÇTİ?', 'HOW DID IT FEEL?')}
          </Text>
          <Row gap={8} style={{ marginTop: 10 }}>
            {RATINGS.map((r, i) => {
              const on = summary.log.rating === i + 1;
              return (
                <Pressable
                  key={i}
                  onPress={() => {
                    tap();
                    rateWorkout(summary.log.id, i + 1);
                    setSummary({ ...summary, log: { ...summary.log, rating: i + 1 } });
                  }}
                  accessibilityLabel={r.l()}
                  style={{ flex: 1, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.limeInk : 'rgba(0,0,0,0.08)' }}
                >
                  <Text style={{ fontSize: 22 }}>{r.e}</Text>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 9, color: on ? colors.lime : colors.limeInk, marginTop: 2 }} numberOfLines={1}>
                    {r.l()}
                  </Text>
                </Pressable>
              );
            })}
          </Row>
          <View style={{ flex: 1 }} />
          <Pressable
            onPress={() => shareSummary(summary.log, summary.prs)}
            style={{ height: 52, borderRadius: 26, borderWidth: 2, borderColor: colors.limeInk, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}
          >
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 15 }}>↗ {tx('Paylaş', 'Share')}</Text>
          </Pressable>
          <Pressable
            onPress={() => goBack()}
            style={{ height: 56, borderRadius: 28, backgroundColor: colors.limeInk, alignItems: 'center', justifyContent: 'center', marginBottom: insets.bottom + 24 }}
          >
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.lime, fontSize: 16 }}>{tx('Kapat', 'Close')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!active) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Body color={colors.muted}>{tx('Aktif antrenman yok.', 'No active workout.')}</Body>
        <Button title={tx('Geri dön', 'Go back')} onPress={() => goBack()} style={{ marginTop: 16 }} />
      </View>
    );
  }

  const entries = active.entries;
  const set = (ei: number, si: number, patch: Partial<WorkoutEntry['sets'][0]>) =>
    update(entries.map((e, i) => (i === ei ? { ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, ...patch } : s)) } : e)));

  const elapsed = Math.round((now - active.startedAt) / 1000);
  const doneSets = entries.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
  const totalSets = entries.reduce((a, e) => a + e.sets.length, 0);

  const doFinish = () => {
    const prs: string[] = [];
    for (const e of entries) {
      const best = Math.max(0, ...e.sets.filter((s) => s.done && s.weight > 0).map((s) => oneRepMax(s.weight, s.reps)));
      if (best > 0 && best > (bestE1rm[e.exerciseId] ?? 0) && previous[e.exerciseId]) {
        const ex = exerciseById(e.exerciseId);
        prs.push(`${ex ? loc(ex).name : e.exerciseId} · ${round(best, 1)} kg 1RM`);
      }
    }
    const log = finish();
    if (log) setSummary({ log, prs });
    else goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 12, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pressable
            onPress={() => goBack()}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: colors.text, fontSize: 18 }}>⌄</Text>
          </Pressable>
          <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.text, letterSpacing: -1 }}>{fmt(elapsed)}</Text>
          <Button small title={tx('Bitir', 'Finish')} onPress={() => ask(tx('Antrenmanı bitir', 'Finish workout'), tx(`${doneSets}/${totalSets} set tamamlandı.`, `${doneSets}/${totalSets} sets completed.`), tx('Bitir', 'Finish'), doFinish)} />
        </Row>
        <Text style={{ fontFamily: fonts.displayAlt, color: colors.muted, fontSize: 14, marginTop: 10 }} numberOfLines={1}>
          {active.title}
        </Text>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: colors.surface3, marginTop: 10, overflow: 'hidden' }}>
          <View style={{ height: '100%', width: `${totalSets ? (doneSets / totalSets) * 100 : 0}%`, backgroundColor: colors.lime }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 200, maxWidth: 760, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        {entries.length === 0 ? (
          <Card tone="outline" style={{ alignItems: 'center', paddingVertical: 32, borderStyle: 'dashed' }}>
            <Body color={colors.muted}>{tx('Hareket ekleyerek başla', 'Add an exercise to begin')}</Body>
          </Card>
        ) : null}

        {entries.some((e) => e.sets.some((s) => !s.done && s.weight > 0)) ? (
          <Pressable
            onPress={() => {
              tap();
              // Yapılmamış setlerin ağırlığını %10 azalt, 2,5 kg'a yuvarla
              update(
                entries.map((e) => ({
                  ...e,
                  sets: e.sets.map((s) => (s.done || !s.weight ? s : { ...s, weight: Math.max(0, Math.round((s.weight * 0.9) / 2.5) * 2.5) })),
                })),
              );
              setLightened(true);
            }}
            disabled={lightened}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              padding: 12,
              borderRadius: 16,
              marginBottom: 16,
              backgroundColor: lowReadiness && !lightened ? colors.amber : colors.surface,
              opacity: lightened ? 0.6 : 1,
            }}
          >
            <Text style={{ fontSize: 18 }}>{lightened ? '✓' : '🪶'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: lowReadiness && !lightened ? colors.limeInk : colors.text, fontSize: 14 }}>
                {lightened ? tx('Hafif gün uygulandı (−%10)', 'Light day applied (−10%)') : tx('Hafif gün: yükleri %10 azalt', 'Light day: drop loads by 10%')}
              </Text>
              {lowReadiness && !lightened ? (
                <Text style={{ fontFamily: fonts.body, color: colors.limeInk, fontSize: 12, marginTop: 2 }}>
                  {tx(`Hazırlık puanın bugün ${readiness}. Hafif çalışmak toparlanmana yardım eder.`, `Your readiness is ${readiness} today. Going lighter helps you recover.`)}
                </Text>
              ) : null}
            </View>
          </Pressable>
        ) : null}

        {entries.map((e, ei) => {
          const ex = exerciseById(e.exerciseId);
          const prev = previous[e.exerciseId];
          return (
            <View
              key={ei}
              style={{
                marginBottom: e.supersetNext ? 8 : 22,
                ...(e.supersetNext || entries[ei - 1]?.supersetNext ? { borderLeftWidth: 3, borderColor: colors.lime, paddingLeft: 12, marginLeft: -15 } : null),
              }}
            >
              {entries[ei - 1]?.supersetNext ? null : e.supersetNext ? (
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.accentText, fontSize: 10, letterSpacing: 1.5, marginBottom: 6 }}>{tx('SÜPERSET', 'SUPERSET')}</Text>
              ) : null}
              <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
                <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: e.exerciseId } })}>
                  <Text style={{ fontFamily: fonts.displayAlt, fontSize: 19, color: colors.accentText }} numberOfLines={1}>
                    {ex ? loc(ex).name : e.exerciseId}
                  </Text>
                </Pressable>
                <Row gap={14}>
                  <Pressable hitSlop={8} onPress={() => (tap(), setNoteOpen((o) => ({ ...o, [ei]: !o[ei] })))}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: e.note ? colors.accentText : colors.faint, fontSize: 13 }}>✎</Text>
                  </Pressable>
                  <Pressable hitSlop={8} onPress={() => (tap(), setPicker(ei))}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.faint, fontSize: 15 }}>⇄</Text>
                  </Pressable>
                  <Pressable hitSlop={8} onPress={() => update(entries.filter((_, i) => i !== ei))}>
                    <IconClose color={colors.faint} size={18} />
                  </Pressable>
                </Row>
              </Row>

              {noteOpen[ei] || e.note ? (
                <TextInput
                  value={e.note ?? ''}
                  onChangeText={(v) => update(entries.map((x, i) => (i === ei ? { ...x, note: v } : x)))}
                  placeholder={tx('Not: koltuk ayarı, his, form…', 'Note: seat setting, feel, form…')}
                  placeholderTextColor={colors.faint}
                  multiline
                  style={[
                    { backgroundColor: colors.surface, borderRadius: 12, padding: 10, marginBottom: 8, color: colors.text, fontFamily: fonts.body, fontSize: 13, minHeight: 38 },
                    Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                  ]}
                />
              ) : null}
              {lastNote[e.exerciseId] && !e.note ? (
                <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginBottom: 8 }} numberOfLines={2}>
                  {tx('Geçen sefer', 'Last time')}: {lastNote[e.exerciseId]}
                </Text>
              ) : null}
              {(() => {
                const next = overload(e.exerciseId);
                if (!next || e.sets.some((s) => s.done || s.weight >= next)) return null;
                return (
                  <Pressable
                    onPress={() => {
                      tap();
                      update(entries.map((x, i) => (i === ei ? { ...x, sets: x.sets.map((s) => ({ ...s, weight: next })) } : x)));
                    }}
                    style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.lime, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, marginBottom: 8 }}
                  >
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 12 }}>
                      ↑ {tx(`Ağırlığı artır: ${next} kg`, `Go heavier: ${next} kg`)}
                    </Text>
                  </Pressable>
                );
              })()}
              {warmup(e) ? (
                <Text style={{ fontFamily: fonts.bodyMed, color: colors.muted, fontSize: 12, marginBottom: 8 }}>
                  {tx('Isınma', 'Warm-up')}: {warmup(e)}
                </Text>
              ) : null}

              <Row style={{ paddingHorizontal: 4, marginBottom: 6 }}>
                <Label style={{ width: 34, fontSize: 9 }}>Set</Label>
                <Label style={{ flex: 1, fontSize: 9 }}>{tx('Önceki', 'Previous')}</Label>
                <Label style={{ width: 76, fontSize: 9, textAlign: 'center' }}>kg</Label>
                <Label style={{ width: 64, fontSize: 9, textAlign: 'center' }}>{tx('Tekrar', 'Reps')}</Label>
                <View style={{ width: 44 }} />
              </Row>

              {e.sets.map((s, si) => {
                const p = prev?.[si];
                return (
                  <Row
                    key={si}
                    style={{
                      backgroundColor: s.done ? colors.doneBg : colors.surface,
                      borderRadius: 14,
                      paddingHorizontal: 4,
                      height: 50,
                      marginBottom: 6,
                    }}
                  >
                    <Text style={{ width: 34, textAlign: 'center', fontFamily: fonts.display, color: colors.text }}>{si + 1}</Text>
                    <Pressable style={{ flex: 1 }} onPress={() => p && set(ei, si, { weight: p.weight, reps: p.reps })}>
                      <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 13 }}>{p ? `${p.weight} × ${p.reps}` : '—'}</Text>
                    </Pressable>
                    <TextInput
                      keyboardType="decimal-pad"
                      selectTextOnFocus
                      value={s.weight ? String(s.weight) : ''}
                      placeholder={p ? String(p.weight) : '0'}
                      placeholderTextColor={colors.faint}
                      onChangeText={(v) => set(ei, si, { weight: parseFloat(v.replace(',', '.')) || 0 })}
                      style={[
                        { width: 68, marginHorizontal: 4, height: 36, borderRadius: 10, backgroundColor: colors.surface2, color: colors.text, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 15 },
                        Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                      ]}
                    />
                    <TextInput
                      keyboardType="number-pad"
                      selectTextOnFocus
                      value={s.reps ? String(s.reps) : ''}
                      placeholder={p ? String(p.reps) : '0'}
                      placeholderTextColor={colors.faint}
                      onChangeText={(v) => set(ei, si, { reps: parseInt(v) || 0 })}
                      style={[
                        { width: 56, marginHorizontal: 4, height: 36, borderRadius: 10, backgroundColor: colors.surface2, color: colors.text, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 15 },
                        Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                      ]}
                    />
                    <Pressable
                      onPress={() => {
                        tap();
                        const done = !s.done;
                        set(ei, si, { done });
                        // Süpersette ilk hareketten sonra dinlenme yok; çift tamamlanınca başlar
                        if (done && !e.supersetNext) {
                          const r = restFor(e.exerciseId);
                          if (r > 0) {
                            setRestTotal(r);
                            setRestEnd(Date.now() + r * 1000);
                          }
                        }
                      }}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        marginLeft: 4,
                        backgroundColor: s.done ? colors.lime : colors.surface3,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IconCheck color={s.done ? colors.limeInk : colors.muted} size={16} />
                    </Pressable>
                  </Row>
                );
              })}

              <Row gap={8} style={{ marginTop: 2 }}>
                <Pressable
                  onPress={() => {
                    tap();
                    const last = e.sets[e.sets.length - 1];
                    update(entries.map((x, i) => (i === ei ? { ...x, sets: [...x.sets, { reps: last?.reps ?? 10, weight: last?.weight ?? 0, done: false }] } : x)));
                  }}
                  style={{ flex: 1, height: 38, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 13 }}>+ {tx('Set ekle', 'Add set')}</Text>
                </Pressable>
                {e.sets.length > 1 ? (
                  <Pressable
                    onPress={() => update(entries.map((x, i) => (i === ei ? { ...x, sets: x.sets.slice(0, -1) } : x)))}
                    style={{ width: 60, height: 38, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 13 }}>−</Text>
                  </Pressable>
                ) : null}
                {ei < entries.length - 1 ? (
                  <Pressable
                    onPress={() => (tap(), update(entries.map((x, i) => (i === ei ? { ...x, supersetNext: !x.supersetNext } : x))))}
                    accessibilityLabel={tx('Sonraki hareketle süperset yap', 'Superset with next exercise')}
                    style={{ paddingHorizontal: 12, height: 38, borderRadius: 12, backgroundColor: e.supersetNext ? colors.lime : colors.surface, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Text style={{ fontFamily: fonts.bodyBold, color: e.supersetNext ? colors.limeInk : colors.muted, fontSize: 12 }}>⛓ {tx('Süperset', 'Superset')}</Text>
                  </Pressable>
                ) : null}
              </Row>
            </View>
          );
        })}

        <Button variant="ghost" title={tx('Hareket ekle', 'Add exercise')} icon="+" onPress={() => setPicker('add')} />
        <Button
          variant="danger"
          title={tx('Antrenmanı iptal et', 'Discard workout')}
          style={{ marginTop: 12 }}
          onPress={() =>
            ask(tx('İptal et', 'Discard'), tx('Bu antrenman kaydedilmeyecek.', 'This workout will not be saved.'), tx('İptal et', 'Discard'), () => {
              cancel();
              goBack();
            })
          }
        />
      </ScrollView>

      {/* Rest timer */}
      {restEnd ? (
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 16, alignItems: 'center' }}>
          <View
            style={{
              width: '100%',
              maxWidth: 520,
              backgroundColor: colors.text,
              borderRadius: 26,
              padding: 16,
              overflow: 'hidden',
            }}
          >
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(restLeft / restTotal) * 100}%`, backgroundColor: colors.lime, opacity: 0.9 }} />
            <Row style={{ justifyContent: 'space-between' }}>
              <Row gap={10}>
                <IconTimer color={colors.bg} size={22} />
                <View>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.bg, fontSize: 11, letterSpacing: 1.2 }}>{tx('DİNLENME', 'REST')}</Text>
                  <Text style={{ fontFamily: fonts.display, color: colors.bg, fontSize: 28 }}>{fmt(restLeft)}</Text>
                </View>
              </Row>
              <Row gap={6}>
                <Pressable onPress={() => setRestEnd((r) => (r ? r - 15000 : r))} style={{ paddingHorizontal: 12, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.12)', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.bg }}>−15</Text>
                </Pressable>
                <Pressable onPress={() => { setRestTotal((t) => t + 15); setRestEnd((r) => (r ? r + 15000 : r)); }} style={{ paddingHorizontal: 12, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.12)', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.bg }}>+15</Text>
                </Pressable>
                <Pressable onPress={() => setRestEnd(null)} style={{ paddingHorizontal: 12, height: 36, borderRadius: 18, backgroundColor: colors.bg, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{tx('Geç', 'Skip')}</Text>
                </Pressable>
              </Row>
            </Row>
          </View>
        </View>
      ) : null}

      <Modal visible={picker !== false} animationType="slide" onRequestClose={() => setPicker(false)} presentationStyle="pageSheet">
        <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: Platform.OS === 'ios' ? 12 : insets.top }}>
          <Row style={{ justifyContent: 'space-between', paddingHorizontal: 20, height: 56 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 18 }}>{typeof picker === 'number' ? tx('Hareketi değiştir', 'Swap exercise') : tx('Hareket ekle', 'Add exercise')}</Text>
            <Button small title={tx('Tamam', 'Done')} onPress={() => setPicker(false)} />
          </Row>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
            <ExerciseBrowser
              mode="pick"
              selectedIds={entries.map((e) => e.exerciseId)}
              onSelect={(ex) => {
                if (entries.some((e) => e.exerciseId === ex.id)) return;
                const prevSets = previous[ex.id];
                if (typeof picker === 'number') {
                  // aynı set sayısını koru, ağırlıkları sıfırla
                  update(
                    entries.map((x, i) =>
                      i === picker ? { exerciseId: ex.id, sets: x.sets.map((s, j) => ({ reps: prevSets?.[j]?.reps ?? s.reps, weight: prevSets?.[j]?.weight ?? 0, done: false })) } : x,
                    ),
                  );
                  setPicker(false);
                  return;
                }
                update([...entries, { exerciseId: ex.id, sets: [0, 1, 2].map((j) => ({ reps: prevSets?.[j]?.reps ?? 10, weight: prevSets?.[j]?.weight ?? 0, done: false })) }]);
              }}
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
