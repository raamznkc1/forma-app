import { Redirect, router, Tabs } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconBody, IconFood, IconMe, IconToday, IconTrain } from '../../components/icons';
import { tap } from '../../components/ui';
import { tx } from '../../i18n';
import { useStore } from '../../store/useStore';
import { colors, fonts } from '../../theme';

const TABS = [
  { name: 'index', label: () => tx('Bugün', 'Today'), Icon: IconToday },
  { name: 'train', label: () => tx('Antrenman', 'Train'), Icon: IconTrain },
  { name: 'nutrition', label: () => tx('Beslenme', 'Food'), Icon: IconFood },
  { name: 'body', label: () => tx('Vücut', 'Body'), Icon: IconBody },
  { name: 'profile', label: () => tx('Profil', 'Me'), Icon: IconMe },
];

function TabBar({ state }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={[styles.bar, { backgroundColor: colors.tabBar, borderColor: colors.line }]}>
        {state.routes.map((route: any, i: number) => {
          const t = TABS.find((x) => x.name === route.name);
          if (!t) return null;
          const focused = state.index === i;
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                tap();
                if (!focused) router.navigate((route.name === 'index' ? '/' : '/' + route.name) as any);
              }}
              style={styles.item}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={t.label()}
            >
              <View style={[styles.pill, focused && { backgroundColor: colors.lime }]}>
                <t.Icon size={22} color={focused ? colors.limeInk : colors.muted} filled={focused} />
              </View>
              <Text style={[styles.label, { color: focused ? colors.text : colors.muted }]} numberOfLines={1}>
                {t.label()}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const onboarded = useStore((s) => s.profile.onboarded);
  if (!onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      tabBar={(p) => <TabBar {...p} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } } as any}
    >
      {TABS.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 14 },
  bar: {
    flexDirection: 'row',
    borderRadius: 28,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    width: '100%',
    maxWidth: 456,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as any) : {}),
  },
  item: { flex: 1, alignItems: 'center', gap: 4 },
  pill: { width: 52, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 0.4 },
});
