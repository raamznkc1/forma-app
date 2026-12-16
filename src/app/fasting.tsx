import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Label, Ring, Row, Screen, SectionTitle, tap } from '../components/ui';
import { fmtDate, tx } from '../i18n';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

const PLANS = [
  { h: 12, l: '12:12', d: () => tx('Başlangıç', 'Beginner') },
  { h: 14, l: '14:10', d: () => tx('Kolay', 'Easy') },
  { h: 16, l: '16:8', d: () => tx('En popüler', 'Most popular') },
  { h: 18, l: '18:6', d: () => tx('Orta', 'Intermediate') },
  { h: 20, l: '20:4', d: () => tx('Savaşçı', 'Warrior') },
  { h: 23, l: 'OMAD', d: () => tx('Günde tek öğün', 'One meal a day') },
];

/** Oruç süresine göre vücuttaki yaklaşık süreç */
const STAGES = [
  { h: 0, t: () => tx('Sindirim', 'Digesting'), d: () => tx('Kan şekeri yükseliyor, vücut son öğünü sindiriyor.', 'Blood sugar rises as you digest your last meal.') },
  { h: 4, t: () => tx('Kan şekeri düşüyor', 'Blood sugar falling'), d: () => tx('İnsülin düşüyor, vücut depolanan enerjiye geçmeye hazırlanıyor.', 'Insulin drops; the body prepares to use stored energy.') },
  { h: 12, t: () => tx('Yağ yakımı', 'Fat burning'), d: () => tx('Glikojen azalıyor, yağ yakımı belirgin şekilde artıyor.', 'Glycogen runs low and fat burning ramps up.') },
  { h: 16, t: () => tx('Ketozis başlangıcı', 'Early ketosis'), d: () => tx('Vücut enerji için keton üretmeye başlıyor.', 'The body starts producing ketones for energy.') },
  { h: 18, t: () => tx('Derin yağ yakımı', 'Deep fat burn'), d: () => tx('Keton seviyeleri artıyor, zihinsel berraklık hissedilebilir.', 'Ketones climb; many feel mental clarity.') },
  { h: 24, t: () => tx('Otofaji', 'Autophagy'), d: () => tx('Hücresel yenilenme süreçlerinin arttığı düşünülüyor.', 'Cellular clean-up processes are thought to increase.') },
];

const hm = (ms: number) => {
  const m = Math.max(0, Math.floor(ms / 60000));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};

export default function Fasting() {
  const fasts = useStore((s) => s.fasts);
  const startFast = useStore((s) => s.startFast);
  const endFast = useStore((s) => s.endFast);
  const deleteFast = useStore((s) => s.deleteFast);
  const [goal, setGoal] = useState(16);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  const active = fasts.find((f) => !f.end);
  const elapsed = active ? now - active.start : 0;
  const hours = elapsed / 3600000;
  const target = active?.goalHours ?? goal;
  const stage = [...STAGES].reverse().find((s) => hours >= s.h) ?? STAGES[0];
  const done = fasts.filter((f) => f.end);
  const completed = done.filter((f) => (f.end! - f.start) / 3600000 >= f.goalHours).length;
  const longest = Math.max(0, ...done.map((f) => f.end! - f.start));

  return (
    <Screen header={<TopBar title={tx('Aralıklı oruç', 'Intermittent fasting')} />}>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Ring size={240} stroke={18} progress={active ? hours / target : 0} color={hours >= target ? colors.sky : colors.lime}>
          <Label>{active ? (hours >= target ? tx('Hedef tamam!', 'Goal reached!') : tx('Oruçtasın', 'Fasting')) : tx('Hazır', 'Ready')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 52, color: colors.text, letterSpacing: -2 }}>{active ? hm(elapsed) : `${goal}h`}</Text>
          {active ? (
            <Text style={{ fontFamily: fonts.bodyMed, color: colors.muted, fontSize: 13 }}>
              {hours < target ? tx(`${hm(target * 3600000 - elapsed)} kaldı`, `${hm(target * 3600000 - elapsed)} left`) : tx(`+${hm(elapsed - target * 3600000)} fazladan`, `+${hm(elapsed - target * 3600000)} extra`)}
            </Text>
          ) : (
            <Text style={{ fontFamily: fonts.bodyMed, color: colors.muted, fontSize: 13 }}>{tx('oruç hedefi', 'fasting goal')}</Text>
          )}
        </Ring>
      </View>

      {active ? (
        <>
          <Row style={{ justifyContent: 'space-around', marginTop: 16 }}>
            <View style={{ alignItems: 'center' }}>
              <Label>{tx('Başlangıç', 'Started')}</Label>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, marginTop: 4 }}>
                {fmtDate(new Date(active.start), { weekday: 'short', hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Label>{tx('Hedef bitiş', 'Goal end')}</Label>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, marginTop: 4 }}>
                {fmtDate(new Date(active.start + active.goalHours * 3600000), { weekday: 'short', hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </Row>
          <Card style={{ marginTop: 16 }} tone="outline">
            <Label color={colors.accentText}>{stage.t()}</Label>
            <Body style={{ marginTop: 6 }}>{stage.d()}</Body>
          </Card>
          <Button title={tx('Orucu bitir', 'End fast')} variant={hours >= target ? 'primary' : 'dark'} style={{ marginTop: 16 }} onPress={() => (tap(), endFast())} />
        </>
      ) : (
        <>
          <SectionTitle title={tx('Plan seç', 'Choose a plan')} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PLANS.map((p) => (
              <Pressable
                key={p.h}
                onPress={() => (tap(), setGoal(p.h))}
                style={{
                  width: '31.5%',
                  flexGrow: 1,
                  padding: 14,
                  borderRadius: 18,
                  backgroundColor: goal === p.h ? colors.lime : colors.surface,
                }}
              >
                <Text style={{ fontFamily: fonts.display, fontSize: 20, color: goal === p.h ? colors.limeInk : colors.text }}>{p.l}</Text>
                <Text style={{ fontFamily: fonts.bodyMed, fontSize: 11, color: goal === p.h ? colors.limeInk : colors.muted, marginTop: 2 }}>{p.d()}</Text>
              </Pressable>
            ))}
          </View>
          <Button title={tx('Orucu başlat', 'Start fasting')} style={{ marginTop: 16 }} onPress={() => (tap(), startFast(goal))} />
        </>
      )}

      <SectionTitle title={tx('İstatistik', 'Stats')} />
      <Row gap={10}>
        {[
          [tx('Toplam', 'Total'), String(done.length)],
          [tx('Hedefe ulaşılan', 'Goals hit'), String(completed)],
          [tx('En uzun', 'Longest'), done.length ? hm(longest) : '—'],
        ].map(([l, v]) => (
          <Card key={l} style={{ flex: 1, paddingVertical: 14 }}>
            <Label style={{ fontSize: 9 }}>{l}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.text, marginTop: 4 }}>{v}</Text>
          </Card>
        ))}
      </Row>

      {done.length ? (
        <>
          <SectionTitle title={tx('Geçmiş', 'History')} />
          <View style={{ gap: 6 }}>
            {done.slice(0, 14).map((f) => {
              const dur = f.end! - f.start;
              const ok = dur / 3600000 >= f.goalHours;
              return (
                <Row key={f.id} style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 12, justifyContent: 'space-between' }}>
                  <Row gap={10}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: ok ? colors.lime : colors.coral }} />
                    <Text style={{ fontFamily: fonts.bodyMed, color: colors.text }}>{fmtDate(new Date(f.start), { weekday: 'short', day: 'numeric', month: 'short' })}</Text>
                  </Row>
                  <Row gap={12}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>
                      {hm(dur)} <Text style={{ color: colors.muted }}>/ {f.goalHours}h</Text>
                    </Text>
                    <Pressable hitSlop={8} onPress={() => deleteFast(f.id)}>
                      <Text style={{ color: colors.faint, fontSize: 16 }}>×</Text>
                    </Pressable>
                  </Row>
                </Row>
              );
            })}
          </View>
        </>
      ) : null}

      <Body color={colors.faint} style={{ fontSize: 11, marginTop: 24, textAlign: 'center' }}>
        {tx(
          'Bilgilendirme amaçlıdır. Sağlık sorunun, hamileliğin ya da yeme bozukluğu geçmişin varsa oruca başlamadan önce doktoruna danış.',
          'For information only. If you have a health condition, are pregnant or have a history of eating disorders, consult a doctor before fasting.',
        )}
      </Body>
    </Screen>
  );
}
