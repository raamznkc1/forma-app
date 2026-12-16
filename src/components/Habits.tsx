import { useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { tx } from '../i18n';
import { todayKey, useStore } from '../store/useStore';
import { colors, fonts } from '../theme';
import { IconCheck } from './icons';
import { Card, Row, tap } from './ui';

const SUGGESTED = [
  { e: '💊', n: () => tx('Kreatin', 'Creatine') },
  { e: '🧘', n: () => tx('10 dk esneme', '10 min stretch') },
  { e: '🚶', n: () => tx('10.000 adım', '10,000 steps') },
  { e: '😴', n: () => tx('8 saat uyku', '8h sleep') },
  { e: '🥦', n: () => tx('Sebze ye', 'Eat veggies') },
  { e: '🚭', n: () => tx('Şekersiz gün', 'No sugar') },
];

/** Bir alışkanlığın bugünden geriye kesintisiz gün sayısı */
function streakOf(log: Record<string, string[]>, id: string) {
  let n = 0;
  const d = new Date();
  // bugün henüz yapılmadıysa dünden saymaya başla
  if (!(log[todayKey(d)] ?? []).includes(id)) d.setDate(d.getDate() - 1);
  while ((log[todayKey(d)] ?? []).includes(id)) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function HabitsCard() {
  const habits = useStore((s) => s.habits);
  const log = useStore((s) => s.habitLog);
  const toggle = useStore((s) => s.toggleHabit);
  const add = useStore((s) => s.addHabit);
  const remove = useStore((s) => s.removeHabit);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const key = todayKey();
  const done = log[key] ?? [];

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return todayKey(d);
  });

  if (!habits.length && !editing) {
    return (
      <Card tone="outline" onPress={() => setEditing(true)}>
        <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 16 }}>{tx('Alışkanlık ekle', 'Add habits')}</Text>
        <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 13, marginTop: 4 }}>
          {tx('Kreatin, esneme, adım… her gün işaretle, seriyi bozma.', 'Creatine, stretching, steps… tick daily, keep the streak.')}
        </Text>
      </Card>
    );
  }

  return (
    <Card>
      <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
        <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 12, letterSpacing: 1.2 }}>
          {done.filter((id) => habits.some((h) => h.id === id)).length}/{habits.length} {tx('TAMAMLANDI', 'DONE')}
        </Text>
        <Pressable hitSlop={10} onPress={() => (tap(), setEditing((e) => !e))}>
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.accentText, fontSize: 13 }}>{editing ? tx('Bitti', 'Done') : tx('Düzenle', 'Edit')}</Text>
        </Pressable>
      </Row>

      <View style={{ gap: 8 }}>
        {habits.map((h) => {
          const on = done.includes(h.id);
          const streak = streakOf(log, h.id);
          return (
            <Row key={h.id} gap={10}>
              <Pressable
                onPress={() => (tap(), editing ? remove(h.id) : toggle(key, h.id))}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 11,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: editing ? colors.dangerBg : on ? colors.lime : colors.surface2,
                }}
              >
                {editing ? <Text style={{ color: colors.danger, fontFamily: fonts.bodyBold }}>−</Text> : on ? <IconCheck color={colors.limeInk} size={16} /> : <Text>{h.emoji}</Text>}
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 14, textDecorationLine: on && !editing ? 'line-through' : 'none' }}>{h.name}</Text>
                <Row gap={3} style={{ marginTop: 4 }}>
                  {last7.map((d) => (
                    <View key={d} style={{ width: 14, height: 4, borderRadius: 2, backgroundColor: (log[d] ?? []).includes(h.id) ? colors.lime : colors.surface3 }} />
                  ))}
                </Row>
              </View>
              {streak > 1 ? <Text style={{ fontFamily: fonts.bodyBold, color: colors.coral, fontSize: 13 }}>🔥 {streak}</Text> : null}
            </Row>
          );
        })}
      </View>

      {editing ? (
        <View style={{ marginTop: 14 }}>
          <Row gap={8}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={tx('Yeni alışkanlık', 'New habit')}
              placeholderTextColor={colors.faint}
              onSubmitEditing={() => {
                if (name.trim()) add(name.trim(), '✦');
                setName('');
              }}
              style={[
                { flex: 1, height: 40, borderRadius: 12, backgroundColor: colors.surface2, color: colors.text, paddingHorizontal: 12, fontFamily: fonts.body },
                Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
              ]}
            />
            <Pressable
              onPress={() => {
                tap();
                if (name.trim()) add(name.trim(), '✦');
                setName('');
              }}
              style={{ height: 40, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.lime, justifyContent: 'center' }}
            >
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>+</Text>
            </Pressable>
          </Row>
          <Row gap={6} style={{ flexWrap: 'wrap', marginTop: 10 }}>
            {SUGGESTED.filter((s) => !habits.some((h) => h.name === s.n())).map((s) => (
              <Pressable
                key={s.e}
                onPress={() => (tap(), add(s.n(), s.e))}
                style={{ paddingHorizontal: 10, height: 32, borderRadius: 16, backgroundColor: colors.surface2, justifyContent: 'center' }}
              >
                <Text style={{ fontFamily: fonts.bodyMed, color: colors.text, fontSize: 12 }}>
                  {s.e} {s.n()}
                </Text>
              </Pressable>
            ))}
          </Row>
        </View>
      ) : null}
    </Card>
  );
}
