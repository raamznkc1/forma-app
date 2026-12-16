import { useEffect, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Label, Row, Screen, Stepper, tap } from '../components/ui';
import { tx, WEEKDAYS_SHORT } from '../i18n';
import { applyReminders, remindersSupported, type ReminderSettings } from '../lib/reminders';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Switch
      value={value}
      onValueChange={(v) => (tap(), onChange(v))}
      trackColor={{ true: colors.lime, false: colors.surface3 }}
      thumbColor={value ? colors.limeInk : colors.muted}
      ios_backgroundColor={colors.surface3}
    />
  );
}

export default function Reminders() {
  const saved = useStore((s) => s.settings.reminders);
  const setSettings = useStore((s) => s.setSettings);
  const [r, setR] = useState<ReminderSettings>(saved);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => setR(saved), [saved]);

  const up = <K extends keyof ReminderSettings>(k: K, v: Partial<ReminderSettings[K]>) => setR((o) => ({ ...o, [k]: { ...o[k], ...v } }));

  const save = async () => {
    setSettings({ reminders: r });
    try {
      await applyReminders(r);
      setStatus(tx('Hatırlatıcılar kaydedildi ✓', 'Reminders saved ✓'));
    } catch {
      setStatus(tx('Bildirim izni verilmedi.', 'Notification permission denied.'));
    }
  };

  const days = WEEKDAYS_SHORT();
  const hh = (h: number, m = 0) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  if (!remindersSupported) {
    return (
      <Screen header={<TopBar title={tx('Hatırlatıcılar', 'Reminders')} />}>
        <Card tone="outline">
          <Body>{tx('Hatırlatıcılar Android ve iOS uygulamasında çalışır.', 'Reminders work in the Android and iOS app.')}</Body>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen header={<TopBar title={tx('Hatırlatıcılar', 'Reminders')} />}>
      {/* Workout */}
      <Card style={{ marginTop: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17 }}>{tx('Antrenman', 'Workout')}</Text>
            <Body color={colors.muted} style={{ fontSize: 13 }}>
              {tx('Seçtiğin günlerde hatırlat', 'Remind me on chosen days')}
            </Body>
          </View>
          <Toggle value={r.workout.enabled} onChange={(v) => up('workout', { enabled: v })} />
        </Row>
        {r.workout.enabled ? (
          <>
            <Row gap={6} style={{ marginTop: 14 }}>
              {days.map((d, i) => {
                const on = r.workout.days.includes(i);
                return (
                  <Pressable
                    key={i}
                    onPress={() => (tap(), up('workout', { days: on ? r.workout.days.filter((x) => x !== i) : [...r.workout.days, i].sort() }))}
                    style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.lime : colors.surface2 }}
                  >
                    <Text style={{ fontFamily: fonts.bodyBold, color: on ? colors.limeInk : colors.muted }}>{d}</Text>
                  </Pressable>
                );
              })}
            </Row>
            <Row style={{ justifyContent: 'space-between', marginTop: 14 }}>
              <Label>{tx('Saat', 'Time')} · {hh(r.workout.hour, r.workout.minute)}</Label>
              <Row gap={8}>
                <Stepper value={r.workout.hour} min={5} onChange={(v) => up('workout', { hour: Math.min(23, v) })} />
                <Stepper value={r.workout.minute} step={15} onChange={(v) => up('workout', { minute: v >= 60 ? 0 : v })} />
              </Row>
            </Row>
          </>
        ) : null}
      </Card>

      {/* Water */}
      <Card style={{ marginTop: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17 }}>{tx('Su', 'Water')}</Text>
            <Body color={colors.muted} style={{ fontSize: 13 }}>
              {tx(`${hh(r.water.fromHour)}–${hh(r.water.toHour)} arası, ${r.water.everyHours} saatte bir`, `Every ${r.water.everyHours}h, ${hh(r.water.fromHour)}–${hh(r.water.toHour)}`)}
            </Body>
          </View>
          <Toggle value={r.water.enabled} onChange={(v) => up('water', { enabled: v })} />
        </Row>
        {r.water.enabled ? (
          <Row style={{ justifyContent: 'space-between', marginTop: 14 }}>
            <Label>{tx('Aralık (saat)', 'Interval (h)')}</Label>
            <Stepper value={r.water.everyHours} min={1} onChange={(v) => up('water', { everyHours: Math.min(6, v) })} />
          </Row>
        ) : null}
      </Card>

      {/* Weigh-in */}
      <Card style={{ marginTop: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17 }}>{tx('Haftalık ölçüm', 'Weekly check-in')}</Text>
            <Body color={colors.muted} style={{ fontSize: 13 }}>
              {days[r.weighIn.day]} · {hh(r.weighIn.hour)}
            </Body>
          </View>
          <Toggle value={r.weighIn.enabled} onChange={(v) => up('weighIn', { enabled: v })} />
        </Row>
        {r.weighIn.enabled ? (
          <Row gap={6} style={{ marginTop: 14 }}>
            {days.map((d, i) => (
              <Pressable
                key={i}
                onPress={() => (tap(), up('weighIn', { day: i }))}
                style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: r.weighIn.day === i ? colors.lime : colors.surface2 }}
              >
                <Text style={{ fontFamily: fonts.bodyBold, color: r.weighIn.day === i ? colors.limeInk : colors.muted }}>{d}</Text>
              </Pressable>
            ))}
          </Row>
        ) : null}
      </Card>

      <Button title={tx('Kaydet', 'Save')} style={{ marginTop: 20 }} onPress={save} />
      {status ? (
        <Body color={colors.accentText} style={{ textAlign: 'center', marginTop: 12 }}>
          {status}
        </Body>
      ) : null}
    </Screen>
  );
}
