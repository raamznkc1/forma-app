import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Field, Label, Row, Screen, SectionTitle, Stepper, tap } from '../components/ui';
import { tx } from '../i18n';
import { todayKey, useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

/** MET değerleri (Compendium of Physical Activities, yaklaşık) */
export const ACTIVITY_TYPES = [
  { id: 'walk', e: '🚶', l: () => tx('Yürüyüş', 'Walking'), met: 3.5, dist: true },
  { id: 'brisk', e: '🚶‍♂️', l: () => tx('Tempolu yürüyüş', 'Brisk walk'), met: 4.8, dist: true },
  { id: 'run', e: '🏃', l: () => tx('Koşu', 'Running'), met: 9.8, dist: true },
  { id: 'bike', e: '🚴', l: () => tx('Bisiklet', 'Cycling'), met: 7.5, dist: true },
  { id: 'swim', e: '🏊', l: () => tx('Yüzme', 'Swimming'), met: 7, dist: true },
  { id: 'rope', e: '🪢', l: () => tx('İp atlama', 'Jump rope'), met: 11, dist: false },
  { id: 'football', e: '⚽', l: () => tx('Futbol', 'Football'), met: 7, dist: false },
  { id: 'basketball', e: '🏀', l: () => tx('Basketbol', 'Basketball'), met: 6.5, dist: false },
  { id: 'tennis', e: '🎾', l: () => tx('Tenis', 'Tennis'), met: 7.3, dist: false },
  { id: 'hike', e: '🥾', l: () => tx('Doğa yürüyüşü', 'Hiking'), met: 6, dist: true },
  { id: 'yoga', e: '🧘', l: () => tx('Yoga / pilates', 'Yoga / pilates'), met: 3, dist: false },
  { id: 'dance', e: '💃', l: () => tx('Dans', 'Dancing'), met: 5.5, dist: false },
];

export const activityType = (id: string) => ACTIVITY_TYPES.find((a) => a.id === id);

export default function ActivityScreen() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const day = date ?? todayKey();
  const weight = useStore((s) => s.profile.weightKg);
  const activities = useStore((s) => s.activities);
  const list = useMemo(() => activities.filter((a) => a.date === day), [activities, day]);
  const add = useStore((s) => s.addActivity);
  const remove = useStore((s) => s.removeActivity);
  const [type, setType] = useState('walk');
  const [minutes, setMinutes] = useState(30);
  const [dist, setDist] = useState('');

  const t = activityType(type)!;
  // kcal = MET × kg × saat
  const kcal = Math.round(t.met * weight * (minutes / 60));
  const total = list.reduce((a, x) => a + x.kcal, 0);

  return (
    <Screen header={<TopBar title={tx('Aktivite ekle', 'Log activity')} />}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
        {ACTIVITY_TYPES.map((a) => (
          <Pressable
            key={a.id}
            onPress={() => (tap(), setType(a.id))}
            style={{
              width: '31.5%',
              flexGrow: 1,
              paddingVertical: 14,
              borderRadius: 18,
              alignItems: 'center',
              backgroundColor: type === a.id ? colors.lime : colors.surface,
            }}
          >
            <Text style={{ fontSize: 22 }}>{a.e}</Text>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, marginTop: 4, color: type === a.id ? colors.limeInk : colors.text }} numberOfLines={1}>
              {a.l()}
            </Text>
          </Pressable>
        ))}
      </View>

      <Card style={{ marginTop: 16 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Label>{tx('Süre (dk)', 'Duration (min)')}</Label>
          <Stepper value={minutes} step={5} min={5} onChange={setMinutes} />
        </Row>
        {t.dist ? (
          <Field
            label={tx('Mesafe (km, opsiyonel)', 'Distance (km, optional)')}
            keyboardType="decimal-pad"
            value={dist}
            onChangeText={setDist}
            placeholder="0"
            style={{ marginTop: 14 }}
          />
        ) : null}
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16 }}>
          <View>
            <Label>{tx('Tahmini yakılan', 'Estimated burn')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 36, color: colors.text, letterSpacing: -1 }}>
              {kcal}
              <Text style={{ fontSize: 14, color: colors.muted }}> kcal</Text>
            </Text>
          </View>
          {t.dist && parseFloat(dist) > 0 ? (
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted }}>
              {(minutes / parseFloat(dist.replace(',', '.'))).toFixed(1)} {tx('dk/km', 'min/km')}
            </Text>
          ) : null}
        </Row>
      </Card>

      <Button
        title={tx('Ekle', 'Add')}
        style={{ marginTop: 14 }}
        onPress={() => {
          tap();
          const d = parseFloat(dist.replace(',', '.'));
          add({ date: day, type, minutes, kcal, distanceKm: d > 0 ? d : undefined });
          setDist('');
        }}
      />

      {list.length ? (
        <>
          <SectionTitle title={`${tx('Bugün', 'Today')} · ${total} kcal`} />
          <View style={{ gap: 8 }}>
            {list.map((a) => {
              const at = activityType(a.type);
              return (
                <Row key={a.id} gap={12} style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 12 }}>
                  <Text style={{ fontSize: 22 }}>{at?.e}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{at?.l() ?? a.type}</Text>
                    <Body color={colors.muted} style={{ fontSize: 12 }}>
                      {a.minutes} {tx('dk', 'min')}
                      {a.distanceKm ? ` · ${a.distanceKm} km` : ''}
                    </Body>
                  </View>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.coral }}>−{a.kcal}</Text>
                  <Pressable hitSlop={8} onPress={() => remove(a.id)}>
                    <Text style={{ color: colors.faint, fontSize: 16 }}>×</Text>
                  </Pressable>
                </Row>
              );
            })}
          </View>
        </>
      ) : null}

      <Body color={colors.faint} style={{ fontSize: 11, marginTop: 20, textAlign: 'center' }}>
        {tx('Yakılan kalori MET × kilo × süre ile tahmin edilir; günlük kalori bütçene eklenir.', 'Burn is estimated as MET × weight × time and added to your daily calorie budget.')}
      </Body>
    </Screen>
  );
}
