import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Body, Button, Card, Chip, Display, Field, Label, Row, Screen, SectionTitle, Segmented, Stepper, tap } from '../../components/ui';
import { pick, tx } from '../../i18n';
import { ACTIVITIES, EXPERIENCES, GOALS } from '../../lib/calc';
import { useTargets, workoutVolume } from '../../lib/hooks';
import { exportBackup, importBackup } from '../../lib/backup';
import { exportCsv } from '../../lib/csv';
import { useAchievements } from '../../lib/useAchievements';
import { useStore, TODAY_CARDS, type TodayCard } from '../../store/useStore';
import { ACCENTS, colors, fonts, type Accent } from '../../theme';

export default function ProfileTab() {
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const workouts = useStore((s) => s.workouts);
  const measurements = useStore((s) => s.measurements);
  const foodLog = useStore((s) => s.foodLog);
  const resetAll = useStore((s) => s.resetAll);
  const t = useTargets();
  const [edit, setEdit] = useState(false);
  const ach = useAchievements();

  const totalVolume = workouts.reduce((a, w) => a + workoutVolume(w.entries), 0);
  const totalMinutes = workouts.reduce((a, w) => a + w.durationSec, 0) / 60;
  const daysLogged = Object.values(foodLog).filter((x) => x.length > 0).length;

  const num = (v: string) => parseFloat(v.replace(',', '.')) || 0;

  const reset = () => {
    const go = () => {
      resetAll();
      router.replace('/onboarding');
    };
    if (Platform.OS === 'web') {
      if (window.confirm(tx('Tüm veriler silinecek. Emin misin?', 'All data will be deleted. Are you sure?'))) go();
    } else
      Alert.alert(tx('Verileri sıfırla', 'Reset data'), tx('Tüm veriler silinecek. Emin misin?', 'All data will be deleted. Are you sure?'), [
        { text: tx('Vazgeç', 'Cancel'), style: 'cancel' },
        { text: tx('Sıfırla', 'Reset'), style: 'destructive', onPress: go },
      ]);
  };

  const [importMsg, setImportMsg] = useState<string | null>(null);
  const doImport = async () => {
    const go = async () => {
      const r = await importBackup();
      if (r.ok) setImportMsg(tx(`Yüklendi: ${r.workouts} antrenman, ${r.days} günlük beslenme`, `Imported: ${r.workouts} workouts, ${r.days} food days`));
      else if (r.reason === 'invalid') setImportMsg(tx('Bu dosya geçerli bir FORMA yedeği değil.', 'This file is not a valid FORMA backup.'));
    };
    const msg = tx('Yedek yüklenince mevcut verilerin yerine geçer. Devam edilsin mi?', 'Importing replaces your current data. Continue?');
    if (Platform.OS === 'web') {
      if (window.confirm(msg)) go();
    } else
      Alert.alert(tx('Yedeği yükle', 'Import backup'), msg, [
        { text: tx('Vazgeç', 'Cancel'), style: 'cancel' },
        { text: tx('Yükle', 'Import'), onPress: go },
      ]);
  };

  return (
    <Screen>
      <Display style={{ marginTop: 12 }}>{tx('Profil', 'Profile')}</Display>

      {/* Identity */}
      <Card style={{ marginTop: 20, padding: 0, overflow: 'hidden' }}>
        <View style={{ padding: 20, backgroundColor: colors.surface2 }}>
          <Row gap={14}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.limeInk }}>{(profile.name || 'F')[0].toLocaleUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.text, textTransform: 'uppercase' }}>{profile.name || tx('Sporcu', 'Athlete')}</Text>
              <Body color={colors.muted} style={{ fontSize: 13 }}>
                {profile.age} {tx('yaş', 'yrs')} · {profile.heightCm} cm · {profile.weightKg} kg
              </Body>
            </View>
            <Button small variant="ghost" title={edit ? tx('Bitti', 'Done') : tx('Düzenle', 'Edit')} onPress={() => setEdit(!edit)} />
          </Row>
        </View>
        {edit ? (
          <View style={{ padding: 16, gap: 10 }}>
            <Field label={tx('Ad', 'Name')} value={profile.name} onChangeText={(v) => setProfile({ name: v })} />
            <Row gap={10}>
              <Field style={{ flex: 1 }} label={tx('Yaş', 'Age')} keyboardType="number-pad" value={String(profile.age || '')} onChangeText={(v) => setProfile({ age: num(v) })} />
              <Field style={{ flex: 1 }} label={tx('Boy', 'Height')} keyboardType="decimal-pad" value={String(profile.heightCm || '')} onChangeText={(v) => setProfile({ heightCm: num(v) })} suffix="cm" />
            </Row>
            <Row gap={10}>
              <Field style={{ flex: 1 }} label={tx('Kilo', 'Weight')} keyboardType="decimal-pad" value={String(profile.weightKg || '')} onChangeText={(v) => setProfile({ weightKg: num(v) })} suffix="kg" />
              <Field
                style={{ flex: 1 }}
                label={tx('Hedef kilo', 'Target')}
                keyboardType="decimal-pad"
                value={profile.targetWeightKg ? String(profile.targetWeightKg) : ''}
                onChangeText={(v) => setProfile({ targetWeightKg: num(v) || undefined })}
                suffix="kg"
              />
            </Row>
            <Segmented
              options={[
                { id: 'male', label: tx('Erkek', 'Male') },
                { id: 'female', label: tx('Kadın', 'Female') },
              ]}
              value={profile.sex}
              onChange={(v) => setProfile({ sex: v })}
            />
          </View>
        ) : null}
      </Card>

      {/* Stats */}
      <Row gap={10} style={{ marginTop: 10 }}>
        {[
          [tx('Antrenman', 'Workouts'), String(workouts.length)],
          [tx('Toplam hacim', 'Total volume'), `${(totalVolume / 1000).toFixed(1)}t`],
          [tx('Saat', 'Hours'), (totalMinutes / 60).toFixed(1)],
        ].map(([l, v]) => (
          <Card key={l} style={{ flex: 1, paddingVertical: 14 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.text }}>{v}</Text>
            <Label style={{ fontSize: 9, marginTop: 2 }}>{l}</Label>
          </Card>
        ))}
      </Row>
      <Row gap={10} style={{ marginTop: 10 }}>
        {[
          [tx('Ölçüm', 'Measurements'), String(measurements.length)],
          [tx('Besin günü', 'Food days'), String(daysLogged)],
          [tx('Kalori hedefi', 'Calorie goal'), String(t.macros.kcal)],
        ].map(([l, v]) => (
          <Card key={l} style={{ flex: 1, paddingVertical: 14 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.text }}>{v}</Text>
            <Label style={{ fontSize: 9, marginTop: 2 }}>{l}</Label>
          </Card>
        ))}
      </Row>

      {/* Badges */}
      <Card style={{ marginTop: 10 }} tone="lime" onPress={() => router.push('/achievements')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Label color={colors.limeInk}>{tx('Rozetler', 'Badges')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.limeInk, marginTop: 2 }}>
              {ach.unlocked}/{ach.list.length}
            </Text>
          </View>
          <Row gap={4}>
            {ach.list
              .filter((a) => a.progress >= 1)
              .slice(0, 5)
              .map((a) => (
                <View key={a.id} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.limeInk, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: colors.lime, fontSize: 15 }}>{a.icon}</Text>
                </View>
              ))}
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.limeInk, marginLeft: 6 }}>→</Text>
          </Row>
        </Row>
      </Card>

      {/* Goal */}
      <SectionTitle title={tx('Hedef', 'Goal')} action={profile.overrides ? tx('Özel hedefler ✓', 'Custom targets ✓') : tx('Özelleştir', 'Customize')} onAction={() => router.push('/targets')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GOALS.map((g) => (
          <Chip key={g.id} label={pick(g)} active={profile.goal === g.id} onPress={() => setProfile({ goal: g.id })} />
        ))}
      </View>

      <SectionTitle title={tx('Deneyim', 'Experience')} />
      <Segmented options={EXPERIENCES.map((e) => ({ id: e.id, label: pick(e).split(' ')[0] }))} value={profile.experience} onChange={(v) => setProfile({ experience: v })} />

      <SectionTitle title={tx('Antrenman yeri', 'Training place')} />
      <Segmented
        options={[
          { id: 'gym', label: tx('Spor Salonu', 'Gym') },
          { id: 'home', label: tx('Ev', 'Home') },
        ]}
        value={profile.place}
        onChange={(v) => setProfile({ place: v })}
      />

      <SectionTitle title={tx('Günlük aktivite', 'Daily activity')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {ACTIVITIES.map((a) => (
          <Chip key={a.id} label={pick(a)} active={profile.activity === a.id} onPress={() => setProfile({ activity: a.id })} />
        ))}
      </ScrollView>

      {/* Settings */}
      <SectionTitle title={tx('Görünüm', 'Appearance')} />
      <Card style={{ gap: 16 }}>
        <View>
          <Label style={{ marginBottom: 8, fontSize: 10 }}>{tx('Tema', 'Theme')}</Label>
          <Segmented
            options={[
              { id: 'system', label: tx('Sistem', 'System') },
              { id: 'dark', label: tx('Koyu', 'Dark') },
              { id: 'light', label: tx('Açık', 'Light') },
            ]}
            value={settings.theme}
            onChange={(v) => setSettings({ theme: v })}
          />
        </View>
        <View>
          <Label style={{ marginBottom: 8, fontSize: 10 }}>{tx('Vurgu rengi', 'Accent color')}</Label>
          <Row gap={10}>
            {(Object.keys(ACCENTS) as Accent[]).map((k) => {
              const on = (settings.accent ?? 'lime') === k;
              return (
                <Pressable
                  key={k}
                  onPress={() => (tap(), setSettings({ accent: k }))}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={k}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: ACCENTS[k][0],
                    borderWidth: on ? 3 : 0,
                    borderColor: colors.text,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {on ? <Text style={{ color: colors.limeInk, fontFamily: fonts.bodyBold }}>✓</Text> : null}
                </Pressable>
              );
            })}
          </Row>
        </View>
        <View>
          <Label style={{ marginBottom: 8, fontSize: 10 }}>{tx('Bugün ekranı kartları', 'Today screen cards')}</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {TODAY_CARDS.map((k) => {
              const on = !settings.hiddenCards?.includes(k);
              const names: Record<TodayCard, string> = {
                readiness: tx('Hazırlık', 'Readiness'),
                water: tx('Su', 'Water'),
                steps: tx('Adımlar', 'Steps'),
                challenges: tx('Görevler', 'Challenges'),
                habits: tx('Alışkanlıklar', 'Habits'),
                tip: tx('İpucu', 'Tip'),
              };
              return (
                <Chip
                  key={k}
                  label={(on ? '✓ ' : '') + names[k]}
                  active={on}
                  onPress={() => {
                    tap();
                    const cur = settings.hiddenCards ?? [];
                    setSettings({ hiddenCards: on ? [...cur, k] : cur.filter((x) => x !== k) });
                  }}
                />
              );
            })}
          </View>
        </View>
        <View>
          <Label style={{ marginBottom: 8, fontSize: 10 }}>{tx('Dil', 'Language')}</Label>
          <Segmented
            options={[
              { id: 'tr', label: 'Türkçe' },
              { id: 'en', label: 'English' },
            ]}
            value={settings.lang}
            onChange={(v) => setSettings({ lang: v })}
          />
        </View>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{tx('Varsayılan dinlenme', 'Default rest')}</Text>
            <Body color={colors.muted} style={{ fontSize: 12 }}>
              {tx('Serbest antrenmanlarda kullanılır', 'Used in quick workouts')}
            </Body>
          </View>
          <Stepper value={settings.restTimerSec} step={15} min={15} suffix={tx('sn', 's')} onChange={(v) => setSettings({ restTimerSec: v })} />
        </Row>
      </Card>

      <SectionTitle title={tx('Öğren', 'Learn')} />
      <Card onPress={() => router.push('/guide')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{tx('Rehber', 'Guide')}</Text>
            <Body color={colors.muted} style={{ fontSize: 12 }}>
              {tx('Yağ yakımı, kas kazanımı, protein, uyku…', 'Fat loss, muscle gain, protein, sleep…')}
            </Body>
          </View>
          <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 20 }}>→</Text>
        </Row>
      </Card>

      <SectionTitle title={tx('Bildirimler', 'Notifications')} />
      <Card onPress={() => router.push('/reminders')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{tx('Hatırlatıcılar', 'Reminders')}</Text>
            <Body color={colors.muted} style={{ fontSize: 12 }}>
              {tx('Antrenman, su ve haftalık ölçüm', 'Workout, water and weekly check-in')}
            </Body>
          </View>
          <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 20 }}>→</Text>
        </Row>
      </Card>

      <SectionTitle title={tx('Veri', 'Data')} />
      <View style={{ gap: 10 }}>
        <Button variant="dark" title={tx('Verilerimi dışa aktar (JSON)', 'Export my data (JSON)')} onPress={exportBackup} />
        <Row gap={8}>
          {(
            [
              ['workouts', tx('Antrenman', 'Workouts')],
              ['measurements', tx('Ölçüler', 'Body')],
              ['nutrition', tx('Beslenme', 'Food')],
            ] as const
          ).map(([k, l]) => (
            <Button key={k} variant="ghost" small title={`CSV · ${l}`} style={{ flex: 1 }} onPress={() => exportCsv(k)} />
          ))}
        </Row>
        <Button variant="ghost" title={tx('Yedekten geri yükle', 'Restore from backup')} onPress={doImport} />
        {importMsg ? (
          <Body color={colors.accentText} style={{ textAlign: 'center' }}>
            {importMsg}
          </Body>
        ) : null}
        <Button variant="danger" title={tx('Tüm verileri sıfırla', 'Reset all data')} onPress={reset} />
      </View>

      <Pressable style={{ alignItems: 'center', marginTop: 32 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.surface3, letterSpacing: -1 }}>FORMA.</Text>
        <Body color={colors.faint} style={{ fontSize: 12 }}>
          v1.0 · {tx('Veriler yalnızca bu cihazda saklanır', 'Data is stored only on this device')}
        </Body>
      </Pressable>
    </Screen>
  );
}
