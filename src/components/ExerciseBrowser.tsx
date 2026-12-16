import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { EXERCISES, LEVEL_LABEL, REGIONS, type Exercise, type Place, type Region } from '../data/exercises';
import { levelLabel, loc } from '../data/exercises.en';
import { pick, tx } from '../i18n';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';
import { IconCheck, IconPlus, IconSearch } from './icons';
import { Chip, Row, Segmented, tap } from './ui';

const norm = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');

export function ExerciseBrowser({
  initialRegion,
  initialPlace = 'all',
  onSelect,
  selectedIds,
  mode = 'browse',
}: {
  initialRegion?: Region;
  initialPlace?: Place | 'all';
  onSelect: (ex: Exercise) => void;
  selectedIds?: string[];
  mode?: 'browse' | 'pick';
}) {
  const [q, setQ] = useState('');
  const [region, setRegion] = useState<Region | undefined>(initialRegion);
  const [place, setPlace] = useState<Place | 'all'>(initialPlace);
  const favs = useStore((s) => s.favoriteExercises);
  const [onlyFav, setOnlyFav] = useState(false);

  const list = useMemo(() => {
    const nq = norm(q.trim());
    return EXERCISES.map(loc).filter(
      (e) =>
        (!onlyFav || favs.includes(e.id)) &&
        (!region || e.region === region) &&
        (place === 'all' || e.places.includes(place)) &&
        (!nq || norm(e.name).includes(nq) || norm(e.muscles).includes(nq) || norm(e.equipment).includes(nq)),
    );
  }, [q, region, place, onlyFav, favs]);

  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surface,
          borderRadius: 16,
          paddingHorizontal: 14,
          height: 50,
          gap: 10,
        }}
      >
        <IconSearch color={colors.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={tx('Hareket, kas ya da ekipman ara', 'Search exercise, muscle or equipment')}
          placeholderTextColor={colors.faint}
          style={[
            { flex: 1, color: colors.text, fontFamily: fonts.bodyMed, fontSize: 15, height: '100%' },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
          ]}
        />
      </View>

      <View style={{ marginTop: 12 }}>
        <Segmented
          options={[
            { id: 'all', label: tx('Tümü', 'All') },
            { id: 'home', label: tx('Evde', 'Home') },
            { id: 'gym', label: tx('Salonda', 'Gym') },
          ]}
          value={place}
          onChange={setPlace}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: 12, marginHorizontal: -20 }}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {favs.length ? <Chip label={`★ ${tx('Favoriler', 'Favorites')}`} active={onlyFav} onPress={() => setOnlyFav((v) => !v)} /> : null}
        <Chip label={tx('Tüm bölgeler', 'All regions')} active={!region} onPress={() => setRegion(undefined)} />
        {REGIONS.map((r) => (
          <Chip key={r.id} label={pick(r)} active={region === r.id} onPress={() => setRegion(r.id)} />
        ))}
      </ScrollView>

      <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 11, letterSpacing: 1.4, marginTop: 20, marginBottom: 10 }}>
        {list.length} {tx('HAREKET', 'EXERCISES')}
      </Text>

      <View style={{ gap: 8 }}>
        {list.map((e) => {
          const sel = selectedIds?.includes(e.id);
          const reg = REGIONS.find((r) => r.id === e.region)!;
          return (
            <Pressable
              key={e.id}
              onPress={() => {
                tap();
                onSelect(e);
              }}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                padding: 14,
                borderRadius: 20,
                backgroundColor: sel ? colors.surface2 : colors.surface,
                borderWidth: 1,
                borderColor: sel ? colors.lime : 'transparent',
                transform: [{ scale: pressed ? 0.985 : 1 }],
              })}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: colors.surface3,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 22, color: colors.accentText }}>{reg.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }} numberOfLines={1}>
                  {favs.includes(e.id) ? <Text style={{ color: colors.amber }}>★ </Text> : null}
                  {e.name}
                </Text>
                <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                  {e.muscles}
                </Text>
                <Row gap={6} style={{ marginTop: 6 }}>
                  {e.places.map((p) => (
                    <Text
                      key={p}
                      style={{
                        fontFamily: fonts.bodyBold,
                        fontSize: 9,
                        letterSpacing: 0.8,
                        color: p === 'home' ? colors.amber : colors.sky,
                      }}
                    >
                      {p === 'home' ? tx('EV', 'HOME') : tx('SALON', 'GYM')}
                    </Text>
                  ))}
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 0.8, color: colors.faint }}>
                    {levelLabel(e.level, LEVEL_LABEL[e.level]).toLocaleUpperCase()}
                  </Text>
                </Row>
              </View>
              {mode === 'pick' ? (
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: sel ? colors.lime : colors.surface3,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {sel ? <IconCheck color={colors.limeInk} size={16} /> : <IconPlus color={colors.text} size={16} />}
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
