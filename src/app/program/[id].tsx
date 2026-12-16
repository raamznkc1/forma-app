import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExerciseBrowser } from '../../components/ExerciseBrowser';
import { IconClose, IconPlus, IconTrash } from '../../components/icons';
import { TopBar } from '../../components/TopBar';
import { shareProgram } from '../../lib/share';
import { Body, Button, Card, Field, Label, Row, Screen, Stepper, tap } from '../../components/ui';
import { exerciseById } from '../../data/exercises';
import { loc } from '../../data/exercises.en';
import { PROGRAM_COLORS } from '../../data/templates';
import { tx } from '../../i18n';
import { uid, useStore, type Program, type ProgramDay } from '../../store/useStore';
import { colors, fonts } from '../../theme';

const confirm = (title: string, msg: string, onYes: () => void) => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${msg}`)) onYes();
    return;
  }
  Alert.alert(title, msg, [
    { text: tx('Vazgeç', 'Cancel'), style: 'cancel' },
    { text: tx('Sil', 'Delete'), style: 'destructive', onPress: onYes },
  ]);
};

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function ProgramEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const existing = useStore((s) => s.programs.find((p) => p.id === id));
  const saveProgram = useStore((s) => s.saveProgram);
  const deleteProgram = useStore((s) => s.deleteProgram);
  const startWorkout = useStore((s) => s.startWorkout);
  const activeWorkout = useStore((s) => s.activeWorkout);

  const [p, setP] = useState<Program>(
    () =>
      existing ?? {
        id: uid(),
        name: '',
        color: PROGRAM_COLORS[0],
        createdAt: new Date().toISOString(),
        days: [{ id: uid(), name: tx('Gün 1', 'Day 1'), exercises: [] }],
      },
  );
  const [pickerDay, setPickerDay] = useState<string | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(p.days[0]?.id ?? null);

  const updateDay = (dayId: string, fn: (d: ProgramDay) => ProgramDay) =>
    setP((o) => ({ ...o, days: o.days.map((d) => (d.id === dayId ? fn(d) : d)) }));

  const save = () => {
    const prog = { ...p, name: p.name.trim() || tx('Programım', 'My Program') };
    saveProgram(prog);
    goBack();
  };

  const startDay = (d: ProgramDay) => {
    saveProgram({ ...p, name: p.name.trim() || tx('Programım', 'My Program') });
    if (!activeWorkout) {
      startWorkout({
        title: `${p.name || tx('Programım', 'My Program')} · ${d.name}`,
        programId: p.id,
        dayId: d.id,
        entries: d.exercises.map((e) => ({
          exerciseId: e.exerciseId,
          sets: Array.from({ length: e.sets }).map(() => ({ reps: parseInt(e.reps) || 10, weight: 0, done: false })),
        })),
      });
    }
    router.push('/workout');
  };

  const pickerDayObj = p.days.find((d) => d.id === pickerDay);

  return (
    <Screen
      header={
        <TopBar
          title={existing ? tx('Programı düzenle', 'Edit program') : tx('Yeni program', 'New program')}
          right={
            existing ? (
              <Pressable
                hitSlop={10}
                onPress={() =>
                  confirm(tx('Programı sil', 'Delete program'), tx('Bu işlem geri alınamaz.', 'This cannot be undone.'), () => {
                    deleteProgram(p.id);
                    goBack();
                  })
                }
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
              >
                <IconTrash color={colors.danger} />
              </Pressable>
            ) : undefined
          }
        />
      }
    >
      <Field
        label={tx('Program adı', 'Program name')}
        value={p.name}
        onChangeText={(v) => setP({ ...p, name: v })}
        placeholder={tx('Örn. Yaz Formu', 'e.g. Summer Shred')}
        style={{ marginTop: 8 }}
      />
      <Label style={{ marginTop: 18, marginBottom: 8, fontSize: 10 }}>{tx('Renk', 'Color')}</Label>
      <Row gap={10}>
        {PROGRAM_COLORS.map((c) => (
          <Pressable
            key={c}
            onPress={() => (tap(), setP({ ...p, color: c }))}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: c,
              borderWidth: p.color === c ? 3 : 0,
              borderColor: colors.text,
            }}
          />
        ))}
      </Row>

      <Label style={{ marginTop: 28, marginBottom: 10 }}>
        {tx('Antrenman günleri', 'Training days')} · {p.days.length}
      </Label>

      <View style={{ gap: 12 }}>
        {p.days.map((d, di) => {
          const open = expanded === d.id;
          return (
            <Card key={d.id} style={{ padding: 0, overflow: 'hidden' }}>
              <Pressable onPress={() => (tap(), setExpanded(open ? null : d.id))} style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: p.color, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.display, color: colors.limeInk }}>{di + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <TextInput
                    value={d.name}
                    onChangeText={(v) => updateDay(d.id, (x) => ({ ...x, name: v }))}
                    style={[
                      { fontFamily: fonts.displayAlt, fontSize: 17, color: colors.text, padding: 0 },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                    ]}
                  />
                  <Body color={colors.muted} style={{ fontSize: 12 }}>
                    {d.exercises.length} {tx('hareket', 'exercises')}
                  </Body>
                </View>
                <Text style={{ color: colors.muted, fontSize: 18 }}>{open ? '−' : '+'}</Text>
              </Pressable>

              {open ? (
                <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>
                  {d.exercises.map((e, ei) => {
                    const ex = exerciseById(e.exerciseId);
                    return (
                      <View key={ei} style={{ backgroundColor: colors.surface2, borderRadius: 16, padding: 12 }}>
                        <Row style={{ justifyContent: 'space-between' }}>
                          <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15, flex: 1 }} numberOfLines={1}>
                            {ex ? loc(ex).name : e.exerciseId}
                          </Text>
                          <Row gap={4}>
                            <Pressable
                              hitSlop={6}
                              disabled={ei === 0}
                              onPress={() =>
                                updateDay(d.id, (x) => {
                                  const arr = [...x.exercises];
                                  [arr[ei - 1], arr[ei]] = [arr[ei], arr[ei - 1]];
                                  return { ...x, exercises: arr };
                                })
                              }
                              style={{ padding: 6, opacity: ei === 0 ? 0.3 : 1 }}
                            >
                              <Text style={{ color: colors.muted, fontSize: 14 }}>▲</Text>
                            </Pressable>
                            <Pressable
                              hitSlop={6}
                              onPress={() => updateDay(d.id, (x) => ({ ...x, exercises: x.exercises.filter((_, i) => i !== ei) }))}
                              style={{ padding: 6 }}
                            >
                              <IconClose color={colors.muted} size={16} />
                            </Pressable>
                          </Row>
                        </Row>
                        <Row gap={8} style={{ marginTop: 10, flexWrap: 'wrap' }}>
                          <View>
                            <Label style={{ fontSize: 9, marginBottom: 4 }}>Set</Label>
                            <Stepper
                              value={e.sets}
                              min={1}
                              onChange={(v) =>
                                updateDay(d.id, (x) => ({ ...x, exercises: x.exercises.map((y, i) => (i === ei ? { ...y, sets: v } : y)) }))
                              }
                            />
                          </View>
                          <View>
                            <Label style={{ fontSize: 9, marginBottom: 4 }}>{tx('Tekrar', 'Reps')}</Label>
                            <TextInput
                              value={e.reps}
                              onChangeText={(v) =>
                                updateDay(d.id, (x) => ({ ...x, exercises: x.exercises.map((y, i) => (i === ei ? { ...y, reps: v } : y)) }))
                              }
                              style={[
                                {
                                  height: 44,
                                  width: 76,
                                  borderRadius: 22,
                                  backgroundColor: colors.surface3,
                                  color: colors.text,
                                  textAlign: 'center',
                                  fontFamily: fonts.bodyBold,
                                  fontSize: 15,
                                },
                                Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                              ]}
                            />
                          </View>
                          <View>
                            <Label style={{ fontSize: 9, marginBottom: 4 }}>{tx('Dinlenme', 'Rest')}</Label>
                            <Stepper
                              value={e.restSec}
                              step={15}
                              suffix="sn"
                              onChange={(v) =>
                                updateDay(d.id, (x) => ({ ...x, exercises: x.exercises.map((y, i) => (i === ei ? { ...y, restSec: v } : y)) }))
                              }
                            />
                          </View>
                        </Row>
                      </View>
                    );
                  })}

                  <Pressable
                    onPress={() => (tap(), setPickerDay(d.id))}
                    style={{
                      height: 48,
                      borderRadius: 16,
                      borderWidth: 1.5,
                      borderStyle: 'dashed',
                      borderColor: colors.line,
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'row',
                      gap: 6,
                    }}
                  >
                    <IconPlus color={colors.accentText} size={16} />
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.accentText }}>{tx('Hareket ekle', 'Add exercise')}</Text>
                  </Pressable>

                  <Row gap={8}>
                    {d.exercises.length > 0 ? (
                      <Button small title={tx('Bu günü başlat', 'Start this day')} onPress={() => startDay(d)} style={{ flex: 1 }} />
                    ) : null}
                    {p.days.length > 1 ? (
                      <Button
                        small
                        variant="danger"
                        title={tx('Günü sil', 'Delete day')}
                        onPress={() => setP((o) => ({ ...o, days: o.days.filter((x) => x.id !== d.id) }))}
                      />
                    ) : null}
                  </Row>
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>

      <Button
        variant="ghost"
        title={tx('Gün ekle', 'Add day')}
        icon="+"
        style={{ marginTop: 12 }}
        onPress={() => {
          const nd = { id: uid(), name: tx(`Gün ${p.days.length + 1}`, `Day ${p.days.length + 1}`), exercises: [] };
          setP((o) => ({ ...o, days: [...o.days, nd] }));
          setExpanded(nd.id);
        }}
      />

      <Button title={tx('Kaydet', 'Save')} style={{ marginTop: 24 }} onPress={save} />
      {existing && p.days.some((d) => d.exercises.length) ? (
        <Button
          variant="ghost"
          icon="↗"
          title={shareMsg ?? tx('Programı paylaş', 'Share program')}
          style={{ marginTop: 10 }}
          onPress={async () => {
            const r = await shareProgram(p);
            if (r === 'copied') {
              setShareMsg(tx('Bağlantı kopyalandı ✓', 'Link copied ✓'));
              setTimeout(() => setShareMsg(null), 2500);
            }
          }}
        />
      ) : null}

      <Modal visible={!!pickerDay} animationType="slide" onRequestClose={() => setPickerDay(null)} presentationStyle="pageSheet">
        <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: Platform.OS === 'ios' ? 12 : insets.top }}>
          <Row style={{ justifyContent: 'space-between', paddingHorizontal: 20, height: 56 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 18 }}>
              {pickerDayObj?.name} · {pickerDayObj?.exercises.length ?? 0}
            </Text>
            <Button small title={tx('Tamam', 'Done')} onPress={() => setPickerDay(null)} />
          </Row>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
            <ExerciseBrowser
              mode="pick"
              selectedIds={pickerDayObj?.exercises.map((e) => e.exerciseId)}
              onSelect={(ex) => {
                if (!pickerDay) return;
                updateDay(pickerDay, (x) =>
                  x.exercises.some((y) => y.exerciseId === ex.id)
                    ? { ...x, exercises: x.exercises.filter((y) => y.exerciseId !== ex.id) }
                    : {
                        ...x,
                        exercises: [
                          ...x.exercises,
                          {
                            exerciseId: ex.id,
                            sets: parseInt(ex.scheme) || 3,
                            reps: (ex.scheme.split('×')[1] ?? '10').trim().split(' ')[0],
                            restSec: ex.region === 'kardiyo' || ex.region === 'karin' ? 45 : 90,
                          },
                        ],
                      },
                );
              }}
            />
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}
