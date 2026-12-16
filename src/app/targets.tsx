import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Field, Label, Row, Screen, SectionTitle } from '../components/ui';
import { tx } from '../i18n';
import { macroTargets, type TargetOverrides } from '../lib/calc';
import { cycleFactor, useTargets } from '../lib/hooks';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

const num = (v: string) => {
  const n = parseFloat(v.replace(',', '.'));
  return isNaN(n) ? undefined : n;
};

export default function Targets() {
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const t = useTargets();
  const cycling = useStore((s) => s.settings.calorieCycling);
  const trainingDays = useStore((s) => s.settings.trainingDays);
  const setSettings = useStore((s) => s.setSettings);
  const trainF = cycleFactor(trainingDays, trainingDays?.[0] ?? 0).factor;
  const restF = cycleFactor(trainingDays, [0, 1, 2, 3, 4, 5, 6].find((d) => !trainingDays?.includes(d)) ?? 0).factor;
  const auto = macroTargets(t.tdee, profile.weightKg, profile.goal);
  const o = profile.overrides ?? {};

  const [kcal, setKcal] = useState(o.kcal ? String(o.kcal) : '');
  const [ppk, setPpk] = useState(o.proteinPerKg ? String(o.proteinPerKg) : '');
  const [fat, setFat] = useState(o.fatPct ? String(Math.round(o.fatPct * 100)) : '');
  const [water, setWater] = useState(o.waterMl ? String(o.waterMl) : '');
  const [saved, setSaved] = useState(false);

  const draft: TargetOverrides = {
    kcal: num(kcal),
    proteinPerKg: num(ppk),
    fatPct: num(fat) != null ? num(fat)! / 100 : undefined,
    waterMl: num(water),
  };
  const preview = macroTargets(t.tdee, profile.weightKg, profile.goal, draft);
  const invalid = preview.carbs <= 0 || (draft.kcal != null && draft.kcal < 800);

  const save = () => {
    const clean = Object.fromEntries(Object.entries(draft).filter(([, v]) => v != null && v > 0)) as TargetOverrides;
    setProfile({ overrides: Object.keys(clean).length ? clean : undefined });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const reset = () => {
    setKcal('');
    setPpk('');
    setFat('');
    setWater('');
    setProfile({ overrides: undefined });
  };

  return (
    <Screen header={<TopBar title={tx('Hedefleri özelleştir', 'Custom targets')} />}>
      <Body color={colors.muted}>
        {tx(
          'Boş bıraktığın alanlar hedefine göre otomatik hesaplanır. Bir diyetisyenle çalışıyorsan onun verdiği değerleri buraya gir.',
          'Empty fields are calculated automatically from your goal. Working with a dietitian? Enter their numbers here.',
        )}
      </Body>

      <SectionTitle title={tx('Değerler', 'Values')} />
      <View style={{ gap: 12 }}>
        <Field label={tx('Günlük kalori (kcal)', 'Daily calories (kcal)')} keyboardType="number-pad" value={kcal} onChangeText={setKcal} placeholder={String(auto.kcal)} />
        <Row gap={10}>
          <Field
            style={{ flex: 1 }}
            label={tx('Protein (g/kg)', 'Protein (g/kg)')}
            keyboardType="decimal-pad"
            value={ppk}
            onChangeText={setPpk}
            placeholder={String(Math.round((auto.protein / profile.weightKg) * 10) / 10)}
          />
          <Field
            style={{ flex: 1 }}
            label={tx('Yağ (% kalori)', 'Fat (% of kcal)')}
            keyboardType="number-pad"
            value={fat}
            onChangeText={setFat}
            placeholder={String(Math.round(((auto.fat * 9) / auto.kcal) * 100))}
          />
        </Row>
        <Field label={tx('Su (ml)', 'Water (ml)')} keyboardType="number-pad" value={water} onChangeText={setWater} placeholder={String(t.water)} />
      </View>

      <Card tone={invalid ? 'coral' : 'lime'} style={{ marginTop: 20 }}>
        <Label color={colors.limeInk}>{tx('Sonuç', 'Result')}</Label>
        <Text style={{ fontFamily: fonts.display, fontSize: 40, color: colors.limeInk, letterSpacing: -2, marginTop: 4 }}>
          {preview.kcal}
          <Text style={{ fontSize: 16 }}> kcal</Text>
        </Text>
        <Row gap={16} style={{ marginTop: 4 }}>
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>P {preview.protein} g</Text>
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>
            {tx('K', 'C')} {preview.carbs} g
          </Text>
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>
            {tx('Y', 'F')} {preview.fat} g
          </Text>
        </Row>
        {invalid ? (
          <Body color={colors.limeInk} style={{ marginTop: 8, fontSize: 13 }}>
            {tx('Protein ve yağ kaloriyi aşıyor ya da kalori çok düşük. Değerleri kontrol et.', 'Protein and fat exceed calories, or calories are too low. Check the values.')}
          </Body>
        ) : null}
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{tx('Kalori döngüsü', 'Calorie cycling')}</Text>
            <Body color={colors.muted} style={{ fontSize: 12, marginTop: 2 }}>
              {trainingDays?.length
                ? tx(
                    `Antrenman günleri ${Math.round(trainF * t.baseMacros.kcal)} kcal, dinlenme günleri ${Math.round(restF * t.baseMacros.kcal)} kcal. Haftalık toplam aynı.`,
                    `Training days ${Math.round(trainF * t.baseMacros.kcal)} kcal, rest days ${Math.round(restF * t.baseMacros.kcal)} kcal. Same weekly total.`,
                  )
                : tx('Önce Bugün ekranındaki haftalık şeritten antrenman günlerini seç.', 'First pick your training days on the Today week strip.')}
            </Body>
          </View>
          <Switch
            value={!!cycling}
            disabled={!trainingDays?.length}
            onValueChange={(v) => setSettings({ calorieCycling: v })}
            trackColor={{ true: colors.lime, false: colors.surface3 }}
            thumbColor={colors.text}
          />
        </Row>
      </Card>

      <Button title={saved ? tx('Kaydedildi ✓', 'Saved ✓') : tx('Kaydet', 'Save')} style={{ marginTop: 20 }} onPress={save} disabled={invalid} />
      <Button variant="ghost" title={tx('Otomatiğe dön', 'Reset to automatic')} style={{ marginTop: 10 }} onPress={reset} />
    </Screen>
  );
}
