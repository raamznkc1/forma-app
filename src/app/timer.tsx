import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Button, Label, Row, Screen, Stepper, tap } from '../components/ui';
import { tx } from '../i18n';
import { colors, fonts } from '../theme';

type Phase = 'ready' | 'work' | 'rest' | 'done';

const PRESETS = [
  { id: 'tabata', l: () => 'Tabata', work: 20, rest: 10, rounds: 8 },
  { id: 'emom', l: () => 'EMOM', work: 45, rest: 15, rounds: 10 },
  { id: 'hiit', l: () => 'HIIT 40/20', work: 40, rest: 20, rounds: 12 },
  { id: 'circuit', l: () => tx('Devre', 'Circuit'), work: 60, rest: 30, rounds: 6 },
];

const buzz = (kind: 'start' | 'tick' | 'end') => {
  if (Platform.OS === 'web') return;
  if (kind === 'tick') Haptics.selectionAsync().catch(() => {});
  else Haptics.notificationAsync(kind === 'end' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
};

export default function IntervalTimer() {
  const [work, setWork] = useState(20);
  const [rest, setRest] = useState(10);
  const [rounds, setRounds] = useState(8);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('ready');
  const [round, setRound] = useState(1);
  const [left, setLeft] = useState(5);
  const state = useRef({ phase, round, left });
  useEffect(() => {
    state.current = { phase, round, left };
  }, [phase, round, left]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = state.current;
      if (s.left > 1) {
        if (s.left <= 4) buzz('tick');
        setLeft(s.left - 1);
        return;
      }
      // faz geçişi
      if (s.phase === 'ready' || s.phase === 'rest') {
        buzz('start');
        setPhase('work');
        setLeft(work);
        if (s.phase === 'rest') setRound(s.round + 1);
      } else if (s.phase === 'work') {
        if (s.round >= rounds) {
          buzz('end');
          setPhase('done');
          setRunning(false);
          setLeft(0);
        } else if (rest > 0) {
          buzz('start');
          setPhase('rest');
          setLeft(rest);
        } else {
          buzz('start');
          setRound(s.round + 1);
          setLeft(work);
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [running, work, rest, rounds]);

  const reset = () => {
    setRunning(false);
    setPhase('ready');
    setRound(1);
    setLeft(5);
  };

  const bg = phase === 'work' ? colors.lime : phase === 'rest' ? colors.sky : phase === 'done' ? colors.violet : colors.surface;
  const ink = phase === 'ready' ? colors.text : colors.limeInk;
  const total = rounds * work + (rounds - 1) * rest;
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const configurable = phase === 'ready' && !running;

  return (
    <Screen header={<TopBar title={tx('Interval zamanlayıcı', 'Interval timer')} />}>
      <View style={{ backgroundColor: bg, borderRadius: 32, paddingVertical: 36, alignItems: 'center', marginTop: 8 }}>
        <Text style={{ fontFamily: fonts.bodyBold, color: ink, letterSpacing: 3, fontSize: 13 }}>
          {phase === 'ready'
            ? running
              ? tx('HAZIRLAN', 'GET READY')
              : tx('HAZIR', 'READY')
            : phase === 'work'
              ? tx('ÇALIŞ', 'WORK')
              : phase === 'rest'
                ? tx('DİNLEN', 'REST')
                : tx('BİTTİ!', 'DONE!')}
        </Text>
        <Text style={{ fontFamily: fonts.display, color: ink, fontSize: 110, letterSpacing: -6, lineHeight: 120 }}>{phase === 'done' ? '✓' : left}</Text>
        <Text style={{ fontFamily: fonts.displayAlt, color: ink, fontSize: 16, opacity: 0.8 }}>
          {tx('Tur', 'Round')} {Math.min(round, rounds)} / {rounds}
        </Text>
        <Row gap={4} style={{ marginTop: 16, flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: 20 }}>
          {Array.from({ length: rounds }, (_, i) => (
            <View
              key={i}
              style={{
                width: 18,
                height: 6,
                borderRadius: 3,
                backgroundColor: ink,
                opacity: i + 1 < round || phase === 'done' ? 0.9 : i + 1 === round && phase !== 'ready' ? 0.5 : 0.15,
              }}
            />
          ))}
        </Row>
      </View>

      <Row gap={10} style={{ marginTop: 16 }}>
        {phase === 'done' ? (
          <Button style={{ flex: 1 }} title={tx('Tekrar', 'Again')} onPress={reset} />
        ) : (
          <>
            <Button
              style={{ flex: 1 }}
              title={running ? tx('Duraklat', 'Pause') : phase === 'ready' ? tx('Başlat', 'Start') : tx('Devam', 'Resume')}
              variant={running ? 'dark' : 'primary'}
              onPress={() => (tap(), setRunning((r) => !r))}
            />
            {!configurable ? <Button style={{ width: 110 }} variant="ghost" title={tx('Sıfırla', 'Reset')} onPress={reset} /> : null}
          </>
        )}
      </Row>

      {configurable ? (
        <>
          <Row gap={8} style={{ marginTop: 24, flexWrap: 'wrap' }}>
            {PRESETS.map((p) => {
              const on = p.work === work && p.rest === rest && p.rounds === rounds;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => {
                    tap();
                    setWork(p.work);
                    setRest(p.rest);
                    setRounds(p.rounds);
                  }}
                  style={{ paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: on ? colors.text : colors.surface }}
                >
                  <Text style={{ fontFamily: fonts.bodyBold, color: on ? colors.bg : colors.text, fontSize: 13 }}>{p.l()}</Text>
                </Pressable>
              );
            })}
          </Row>
          <View style={{ marginTop: 16, gap: 12 }}>
            {[
              [tx('Çalışma (sn)', 'Work (s)'), work, setWork, 5],
              [tx('Dinlenme (sn)', 'Rest (s)'), rest, setRest, 5],
              [tx('Tur', 'Rounds'), rounds, setRounds, 1],
            ].map(([l, v, set, step]) => (
              <Row key={l as string} style={{ justifyContent: 'space-between', backgroundColor: colors.surface, borderRadius: 18, padding: 12, paddingLeft: 16 }}>
                <Label>{l as string}</Label>
                <Stepper value={v as number} step={step as number} min={l === tx('Dinlenme (sn)', 'Rest (s)') ? 0 : 1} onChange={set as (n: number) => void} />
              </Row>
            ))}
          </View>
          <Text style={{ fontFamily: fonts.bodyMed, color: colors.muted, textAlign: 'center', marginTop: 14 }}>
            {tx('Toplam süre', 'Total time')}: {mm(total)}
          </Text>
        </>
      ) : null}
    </Screen>
  );
}
