import { router, useLocalSearchParams } from 'expo-router';
import { ExerciseBrowser } from '../components/ExerciseBrowser';
import { TopBar } from '../components/TopBar';
import { Screen } from '../components/ui';
import type { Region } from '../data/exercises';
import { tx } from '../i18n';

export default function Library() {
  const { region } = useLocalSearchParams<{ region?: Region }>();
  return (
    <Screen header={<TopBar title={tx('Hareket Kütüphanesi', 'Exercise Library')} />}>
      <ExerciseBrowser
        initialRegion={region}
        onSelect={(e) => router.push({ pathname: '/exercise/[id]', params: { id: e.id } })}
      />
    </Screen>
  );
}
