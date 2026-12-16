import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Body, Button, Card, Display, Field, H2, Label, Row, Segmented, tap } from '../components/ui';
import { pick, tx } from '../i18n';
import { ACTIVITIES, EXPERIENCES, GOALS, bmr, macroTargets, round, tdee, weeklyFrequency } from '../lib/calc';
import { useStore, type Profile } from '../store/useStore';
import { colors, fonts } from '../theme';

const STEPS = 6;

function OptionCard({ active, title, sub, onPress }: { active: boolean; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={{
        borderRadius: 20,
        padding: 16,
        borderWidth: 1.5,
        borderColor: active ? colors.lime : colors.line,
        backgroundColor: active ? colors.lime : colors.surface,
        marginBottom: 10,
      }}
    >
      <Text style={{ fontFamily: fonts.displayAlt, fontSize: 18, color: active ? colors.limeInk : colors.text }}>{title}</Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 13, color: active ? colors.limeInk : colors.muted, marginTop: 2 }}>{sub}</Text>
    </Pressable>
  );
}

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const stored = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(stored);
  const up = (x: Partial<Profile>) => setP((o) => ({ ...o, ...x }));

  const num = (v: string) => {
    const n = parseFloat(v.replace(',', '.'));
    return isNaN(n) ? 0 : n;
  };

  const canNext =
    step === 1 ? p.name.trim().length > 0 : step === 2 ? p.age > 10 && p.heightCm > 100 && p.weightKg > 30 : true;

  const hasPrograms = useStore((s) => s.programs.length > 0);
  const finish = (toBuilder = false) => {
    setProfile({ ...p, onboarded: true });
    router.replace(toBuilder ? '/generator' : '/');
  };
  const lastStep = step === STEPS - 1;
  const offerBuilder = lastStep && !hasPrograms;

  const t = tdee(bmr(p.sex, p.weightKg, p.heightCm, p.age), p.activity);
  const m = macroTargets(t, p.weightKg, p.goal);
  const fq = weeklyFrequency(p.goal, p.experience);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      {/* progress */}
      {step > 0 ? (
        <Row gap={6} style={{ paddingHorizontal: 20, paddingTop: 12, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          {Array.from({ length: STEPS - 1 }).map((_, i) => (
            <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step ? colors.lime : colors.surface3 }} />
          ))}
        </Row>
      ) : null}

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 140, maxWidth: 560, width: '100%', alignSelf: 'center', flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        {step === 0 && (
          <View style={{ flex: 1, justifyContent: 'center', minHeight: 560 }}>
            <Row style={{ justifyContent: 'flex-end', marginBottom: 24 }}>
              <View style={{ width: 140 }}>
              <Segmented
                options={[
                  { id: 'tr', label: 'TR' },
                  { id: 'en', label: 'EN' },
                ]}
                value={settings.lang}
                onChange={(l) => setSettings({ lang: l })}
              />
              </View>
            </Row>
            <Label color={colors.accentText}>{tx('Kişisel fitness koçun', 'Your personal fitness coach')}</Label>
            <Text
              style={{ fontFamily: fonts.display, fontSize: 96, lineHeight: 92, color: colors.text, letterSpacing: -4, marginTop: 12 }}
            >
              FOR{'\n'}MA<Text style={{ color: colors.lime }}>.</Text>
            </Text>
            <Body color={colors.muted} style={{ fontSize: 17, lineHeight: 25, marginTop: 20, maxWidth: 380 }}>
              {tx(
                'Antrenmanını kendin kur, ölçülerini takip et, makrolarını say. Hepsi tek yerde, tamamen senin.',
                'Build your own training, track your measurements, count your macros. All in one place, all yours.',
              )}
            </Body>
            <View style={{ marginTop: 32, gap: 10 }}>
              {[
                tx('◆ 60+ hareket · ev ve salon', '◆ 60+ exercises · home and gym'),
                tx('◆ Yağ oranı, BMI, kalori hesabı', '◆ Body fat, BMI, calorie math'),
                tx('◆ Besin ve makro takibi', '◆ Food and macro tracking'),
              ].map((x) => (
                <Text key={x} style={{ fontFamily: fonts.bodyMed, color: colors.text, fontSize: 15 }}>
                  {x}
                </Text>
              ))}
            </View>
          </View>
        )}

        {step === 1 && (
          <View>
            <Display style={{ marginTop: 24 }}>{tx('Seni\ntanıyalım', "Let's meet")}</Display>
            <Body color={colors.muted} style={{ marginTop: 8, marginBottom: 28 }}>
              {tx('Sana özel hesaplamalar için birkaç bilgi lazım.', 'A few details for calculations tailored to you.')}
            </Body>
            <Field label={tx('Adın', 'Your name')} value={p.name} onChangeText={(v) => up({ name: v })} placeholder={tx('Örn. Deniz', 'e.g. Alex')} autoFocus />
            <Label style={{ marginTop: 24, marginBottom: 8, fontSize: 10 }}>{tx('Cinsiyet', 'Sex')}</Label>
            <Segmented
              options={[
                { id: 'male', label: tx('Erkek', 'Male') },
                { id: 'female', label: tx('Kadın', 'Female') },
              ]}
              value={p.sex}
              onChange={(v) => up({ sex: v })}
            />
          </View>
        )}

        {step === 2 && (
          <View>
            <Display style={{ marginTop: 24 }}>{tx('Ölçüler', 'Your stats')}</Display>
            <Body color={colors.muted} style={{ marginTop: 8, marginBottom: 28 }}>
              {tx('Sonradan Vücut sekmesinden güncelleyebilirsin.', 'You can update these later in the Body tab.')}
            </Body>
            <View style={{ gap: 14 }}>
              <Field label={tx('Yaş', 'Age')} keyboardType="number-pad" value={p.age ? String(p.age) : ''} onChangeText={(v) => up({ age: num(v) })} suffix={tx('yaş', 'yrs')} />
              <Field label={tx('Boy', 'Height')} keyboardType="decimal-pad" value={p.heightCm ? String(p.heightCm) : ''} onChangeText={(v) => up({ heightCm: num(v) })} suffix="cm" />
              <Field label={tx('Kilo', 'Weight')} keyboardType="decimal-pad" value={p.weightKg ? String(p.weightKg) : ''} onChangeText={(v) => up({ weightKg: num(v) })} suffix="kg" />
              <Field
                label={tx('Hedef kilo (opsiyonel)', 'Target weight (optional)')}
                keyboardType="decimal-pad"
                value={p.targetWeightKg ? String(p.targetWeightKg) : ''}
                onChangeText={(v) => up({ targetWeightKg: num(v) || undefined })}
                suffix="kg"
              />
            </View>
          </View>
        )}

        {step === 3 && (
          <View>
            <Display style={{ marginTop: 24 }}>{tx('Hedefin\nne?', "What's\nyour goal?")}</Display>
            <View style={{ height: 20 }} />
            {GOALS.map((g) => (
              <OptionCard key={g.id} active={p.goal === g.id} title={pick(g)} sub={tx(g.sub, g.subEn)} onPress={() => up({ goal: g.id })} />
            ))}
          </View>
        )}

        {step === 4 && (
          <View>
            <Display style={{ marginTop: 24 }}>{tx('Deneyim', 'Experience')}</Display>
            <View style={{ height: 20 }} />
            {EXPERIENCES.map((g) => (
              <OptionCard key={g.id} active={p.experience === g.id} title={pick(g)} sub={tx(g.sub, g.subEn)} onPress={() => up({ experience: g.id })} />
            ))}
            <Label style={{ marginTop: 20, marginBottom: 8, fontSize: 10 }}>{tx('Nerede çalışıyorsun?', 'Where do you train?')}</Label>
            <Segmented
              options={[
                { id: 'gym', label: tx('Spor Salonu', 'Gym') },
                { id: 'home', label: tx('Ev', 'Home') },
              ]}
              value={p.place}
              onChange={(v) => up({ place: v })}
            />
            <Label style={{ marginTop: 24, marginBottom: 8, fontSize: 10 }}>{tx('Günlük aktivite', 'Daily activity')}</Label>
            {ACTIVITIES.map((g) => (
              <OptionCard key={g.id} active={p.activity === g.id} title={pick(g)} sub={tx(g.sub, g.subEn)} onPress={() => up({ activity: g.id })} />
            ))}
          </View>
        )}

        {step === 5 && (
          <View>
            <Label color={colors.accentText} style={{ marginTop: 24 }}>{tx('Planın hazır', 'Your plan is ready')}</Label>
            <Display style={{ marginTop: 8 }}>{p.name || tx('Sporcu', 'Athlete')},{'\n'}{tx('başlıyoruz', "let's go")}</Display>
            <Card tone="lime" style={{ marginTop: 24 }}>
              <Label color={colors.limeInk}>{tx('Günlük kalori hedefi', 'Daily calorie target')}</Label>
              <Text style={{ fontFamily: fonts.display, fontSize: 56, color: colors.limeInk, letterSpacing: -2 }}>
                {m.kcal}
                <Text style={{ fontSize: 20 }}> kcal</Text>
              </Text>
              <Row gap={16} style={{ marginTop: 4 }}>
                {[
                  [tx('Protein', 'Protein'), m.protein],
                  [tx('Karb', 'Carbs'), m.carbs],
                  [tx('Yağ', 'Fat'), m.fat],
                ].map(([l, v]) => (
                  <View key={l as string}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 20 }}>{v}g</Text>
                    <Text style={{ fontFamily: fonts.body, color: colors.limeInk, fontSize: 12 }}>{l}</Text>
                  </View>
                ))}
              </Row>
            </Card>
            <Card style={{ marginTop: 12 }}>
              <Label>{tx('Haftalık plan', 'Weekly plan')}</Label>
              <H2 style={{ marginTop: 6 }}>
                {tx(`Haftada ${fq.days} gün`, `${fq.days} days a week`)} · {fq.split}
              </H2>
              <Body color={colors.muted} style={{ marginTop: 6 }}>
                {tx('Kardiyo', 'Cardio')}: {fq.cardio}
              </Body>
              <Body color={colors.muted} style={{ marginTop: 4 }}>
                {fq.note}
              </Body>
            </Card>
            <Card style={{ marginTop: 12 }}>
              <Label>{tx('Günlük harcama (TDEE)', 'Daily burn (TDEE)')}</Label>
              <H2 style={{ marginTop: 6 }}>{round(t)} kcal</H2>
            </Card>
          </View>
        )}
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: 20,
          paddingBottom: Math.max(insets.bottom, 20),
          alignItems: 'center',
        }}
      >
        <View style={{ flexDirection: 'row', gap: 10, maxWidth: 520, width: '100%' }}>
        {step > 0 ? <Button title={tx('Geri', 'Back')} variant="ghost" onPress={() => setStep(step - 1)} /> : null}
        <Button
          style={{ flex: 1 }}
          disabled={!canNext}
          title={
            step === 0
              ? tx('Başla', 'Get started')
              : offerBuilder
                ? tx('Programımı oluştur', 'Build my program')
                : lastStep
                  ? tx("FORMA'ya gir", 'Enter FORMA')
                  : tx('Devam', 'Continue')
          }
          onPress={() => (lastStep ? finish(offerBuilder) : setStep(step + 1))}
        />
        </View>
        {offerBuilder ? (
          <Pressable onPress={() => finish(false)} hitSlop={10} style={{ marginTop: 12 }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 13 }}>{tx('Şimdilik geç, uygulamaya gir', 'Skip for now')}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
