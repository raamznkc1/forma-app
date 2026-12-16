import { Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Bar, Body, Label, Screen } from '../components/ui';
import { tx } from '../i18n';
import { useAchievements } from '../lib/useAchievements';
import { colors, fonts } from '../theme';

export default function Achievements() {
  const { list, unlocked } = useAchievements();
  const sorted = [...list].sort((a, b) => (b.progress >= 1 ? 1 : 0) - (a.progress >= 1 ? 1 : 0) || b.progress - a.progress);

  return (
    <Screen header={<TopBar title={tx('Rozetler', 'Badges')} />}>
      <View style={{ alignItems: 'center', marginTop: 8, marginBottom: 24 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 72, color: colors.text, letterSpacing: -3 }}>
          {unlocked}
          <Text style={{ color: colors.faint, fontSize: 36 }}>/{list.length}</Text>
        </Text>
        <Label>{tx('Kazanılan rozet', 'Badges earned')}</Label>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {sorted.map((a) => {
          const done = a.progress >= 1;
          return (
            <View
              key={a.id}
              style={{
                width: '48%',
                flexGrow: 1,
                borderRadius: 22,
                padding: 16,
                backgroundColor: done ? colors.lime : colors.surface,
                minHeight: 150,
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: done ? colors.limeInk : colors.surface3,
                }}
              >
                <Text style={{ fontSize: 22, color: done ? colors.lime : colors.faint, opacity: done ? 1 : 0.6 }}>{a.icon}</Text>
              </View>
              <View style={{ marginTop: 12 }}>
                <Text style={{ fontFamily: fonts.displayAlt, fontSize: 15, color: done ? colors.limeInk : colors.text }}>{a.title}</Text>
                <Body color={done ? colors.limeInk : colors.muted} style={{ fontSize: 12, lineHeight: 16, marginTop: 2 }}>
                  {a.desc}
                </Body>
                {!done ? (
                  <View style={{ marginTop: 10, gap: 4 }}>
                    <Bar progress={a.progress} height={5} />
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: colors.muted }}>{a.value}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
