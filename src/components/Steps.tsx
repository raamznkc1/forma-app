import { Pedometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { fmtNum, tx } from '../i18n';
import { todayKey, useStore } from '../store/useStore';
import { colors, fonts } from '../theme';
import { Bar, Body, Card, Label, Row, tap } from './ui';

/**
 * Telefonun adım sayarını okur.
 * iOS: günün başından itibaren toplamı sorgular.
 * Android: uygulama açıkken gelen adımları ekler.
 * Web: sensör yok; manuel giriş kullanılır.
 */
function usePedometer() {
  const setSteps = useStore((s) => s.setSteps);
  const [available, setAvailable] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let sub: { remove: () => void } | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;

    (async () => {
      try {
        if (!(await Pedometer.isAvailableAsync())) return;
        const perm = await Pedometer.requestPermissionsAsync();
        if (!perm.granted || cancelled) return;
        setAvailable(true);
        if (Platform.OS === 'ios') {
          const poll = async () => {
            const start = new Date();
            start.setHours(0, 0, 0, 0);
            const r = await Pedometer.getStepCountAsync(start, new Date());
            setSteps(todayKey(), r.steps, 'max');
          };
          await poll();
          timer = setInterval(poll, 60_000);
        } else {
          sub = Pedometer.watchStepCount((r) => {
            const delta = r.steps - last.current;
            last.current = r.steps;
            if (delta > 0) setSteps(todayKey(), delta, 'add');
          });
        }
      } catch {
        // sensör yoksa sessizce manuel moda düş
      }
    })();

    return () => {
      cancelled = true;
      sub?.remove();
      if (timer) clearInterval(timer);
    };
  }, [setSteps]);

  return available;
}

export function StepsCard() {
  const auto = usePedometer();
  const key = todayKey();
  const steps = useStore((s) => s.steps[key] ?? 0);
  const goal = useStore((s) => s.settings.stepGoal ?? 8000);
  const setSettings = useStore((s) => s.setSettings);
  const setSteps = useStore((s) => s.setSteps);
  const profile = useStore((s) => s.profile);
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState('');

  // Adım uzunluğu ≈ boy × 0,415; kalori ≈ adım × kg × 0,00057
  const km = (steps * profile.heightCm * 0.415) / 100000;
  const kcal = Math.round(steps * profile.weightKg * 0.00057);
  const hit = steps >= goal;

  return (
    <Card style={{ marginTop: 12 }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View>
          <Label>
            {tx('Adımlar', 'Steps')}
            {auto ? ` · ${tx('otomatik', 'auto')}` : ''}
          </Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, color: colors.text, letterSpacing: -1, marginTop: 4 }}>
            {fmtNum(steps)}
            <Text style={{ fontSize: 14, color: colors.muted }}> / {fmtNum(goal)}</Text>
          </Text>
        </View>
        <Pressable
          onPress={() => {
            tap();
            const opts = [6000, 8000, 10000, 12000, 15000];
            setSettings({ stepGoal: opts[(opts.indexOf(goal) + 1) % opts.length] });
          }}
          accessibilityLabel={tx('Adım hedefini değiştir', 'Change step goal')}
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: hit ? colors.lime : colors.surface2 }}
        >
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: hit ? colors.limeInk : colors.muted }}>
            {hit ? tx('Hedef ✓', 'Goal ✓') : `${tx('Hedef', 'Goal')} ↻`}
          </Text>
        </Pressable>
      </Row>
      <View style={{ marginTop: 12 }}>
        <Bar progress={Math.min(1, steps / goal)} color={hit ? colors.lime : colors.sky} height={8} />
      </View>
      <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
        <Body color={colors.muted} style={{ fontSize: 12 }}>
          ≈ {km.toFixed(1)} km · {kcal} kcal
        </Body>
        {editing ? (
          <Row gap={6}>
            <TextInput
              autoFocus
              value={val}
              onChangeText={setVal}
              keyboardType="number-pad"
              placeholder={tx('adım', 'steps')}
              placeholderTextColor={colors.faint}
              style={{ width: 90, height: 32, borderRadius: 10, backgroundColor: colors.surface2, paddingHorizontal: 10, color: colors.text, fontFamily: fonts.bodyBold }}
            />
            <Pressable
              onPress={() => {
                const n = parseInt(val, 10);
                if (n >= 0) setSteps(key, n, 'set');
                setEditing(false);
                setVal('');
              }}
              style={{ height: 32, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.lime, justifyContent: 'center' }}
            >
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 12 }}>OK</Text>
            </Pressable>
          </Row>
        ) : (
          <Pressable onPress={() => (tap(), setEditing(true))} hitSlop={8}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.accentText, fontSize: 12 }}>{tx('Elle gir', 'Enter manually')}</Text>
          </Pressable>
        )}
      </Row>
    </Card>
  );
}
