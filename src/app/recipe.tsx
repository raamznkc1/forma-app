import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Field, Label, Row, Screen, SectionTitle, Stepper, tap } from '../components/ui';
import { macrosFor, type Food } from '../data/foods';
import { foodName } from '../data/foods.en';
import { tx } from '../i18n';
import { useAllFoods } from '../lib/hooks';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const goBack = () => (router.canGoBack() ? router.back() : router.replace('/nutrition'));

export default function Recipe() {
  const foods = useAllFoods();
  const addCustomFood = useStore((s) => s.addCustomFood);
  const [name, setName] = useState('');
  const [servings, setServings] = useState(4);
  const [items, setItems] = useState<{ food: Food; grams: number }[]>([]);
  const [q, setQ] = useState('');

  const results = useMemo(() => {
    if (q.trim().length < 2) return [];
    const n = norm(q);
    return foods.filter((f) => norm(foodName(f)).includes(n) || norm(f.name).includes(n)).slice(0, 8);
  }, [q, foods]);

  const total = items.reduce(
    (a, i) => {
      const m = macrosFor(i.food, i.grams);
      return { grams: a.grams + i.grams, kcal: a.kcal + m.kcal, protein: a.protein + m.protein, carbs: a.carbs + m.carbs, fat: a.fat + m.fat };
    },
    { grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const per = (v: number) => Math.round((v / servings) * 10) / 10;
  const per100 = (v: number) => (total.grams ? Math.round((v / total.grams) * 1000) / 10 : 0);

  const save = () => {
    if (!items.length) return;
    addCustomFood({
      name: name.trim() || tx('Tarifim', 'My recipe'),
      category: 'yemek',
      kcal: Math.round(per100(total.kcal)),
      protein: per100(total.protein),
      carbs: per100(total.carbs),
      fat: per100(total.fat),
      serving: { label: tx('1 porsiyon', '1 serving'), grams: Math.round(total.grams / servings) },
    });
    goBack();
  };

  return (
    <Screen header={<TopBar title={tx('Tarif oluştur', 'Create recipe')} />}>
      <Body color={colors.muted}>
        {tx('Malzemeleri gramajıyla ekle; porsiyon başına kalori ve makroları hesaplayıp besinlerine kaydedelim.', "Add ingredients with their weights; we'll work out per-serving calories and macros and save it to your foods.")}
      </Body>

      <Field label={tx('Tarif adı', 'Recipe name')} value={name} onChangeText={setName} placeholder={tx('ör. Yulaflı protein pankek', 'e.g. Oat protein pancakes')} style={{ marginTop: 16 }} />

      <Row style={{ justifyContent: 'space-between', marginTop: 16 }}>
        <Label>{tx('Kaç porsiyon?', 'Servings')}</Label>
        <Stepper value={servings} min={1} onChange={setServings} />
      </Row>

      <SectionTitle title={`${tx('Malzemeler', 'Ingredients')} · ${items.length}`} />
      <View style={{ gap: 8 }}>
        {items.map((it, i) => (
          <Row key={i} gap={10} style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 10, paddingLeft: 14 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }} numberOfLines={1}>
                {foodName(it.food)}
              </Text>
              <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12 }}>{Math.round(macrosFor(it.food, it.grams).kcal)} kcal</Text>
            </View>
            <TextInput
              keyboardType="number-pad"
              value={String(it.grams)}
              selectTextOnFocus
              onChangeText={(v) => setItems((o) => o.map((x, j) => (j === i ? { ...x, grams: parseInt(v) || 0 } : x)))}
              style={[
                { width: 64, height: 36, borderRadius: 10, backgroundColor: colors.surface2, color: colors.text, textAlign: 'center', fontFamily: fonts.bodyBold },
                Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
              ]}
            />
            <Text style={{ fontFamily: fonts.bodyMed, color: colors.muted }}>g</Text>
            <Pressable hitSlop={8} onPress={() => (tap(), setItems((o) => o.filter((_, j) => j !== i)))}>
              <Text style={{ color: colors.faint, fontSize: 18 }}>×</Text>
            </Pressable>
          </Row>
        ))}
      </View>

      <Field value={q} onChangeText={setQ} placeholder={tx('Malzeme ara…', 'Search ingredient…')} style={{ marginTop: 10 }} />
      {results.length ? (
        <Card style={{ marginTop: 6, padding: 6 }}>
          {results.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => {
                tap();
                setItems((o) => [...o, { food: f, grams: f.serving.grams }]);
                setQ('');
              }}
              style={{ paddingVertical: 10, paddingHorizontal: 10, flexDirection: 'row', justifyContent: 'space-between' }}
            >
              <Text style={{ fontFamily: fonts.bodyMed, color: colors.text, flex: 1 }} numberOfLines={1}>
                {foodName(f)}
              </Text>
              <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12 }}>{f.kcal} kcal / 100 g</Text>
            </Pressable>
          ))}
        </Card>
      ) : null}

      {items.length ? (
        <Card tone="lime" style={{ marginTop: 20 }}>
          <Label color={colors.limeInk}>{tx('Porsiyon başına', 'Per serving')}</Label>
          <Text style={{ fontFamily: fonts.display, fontSize: 40, color: colors.limeInk, letterSpacing: -2, marginTop: 4 }}>
            {Math.round(total.kcal / servings)}
            <Text style={{ fontSize: 16 }}> kcal</Text>
          </Text>
          <Row gap={16} style={{ marginTop: 6 }}>
            {[
              ['P', per(total.protein)],
              [tx('K', 'C'), per(total.carbs)],
              [tx('Y', 'F'), per(total.fat)],
              ['g', Math.round(total.grams / servings)],
            ].map(([l, v]) => (
              <Text key={String(l)} style={{ fontFamily: fonts.bodyBold, color: colors.limeInk }}>
                {l === 'g' ? `${v} g` : `${l} ${v} g`}
              </Text>
            ))}
          </Row>
        </Card>
      ) : null}

      <Button title={tx('Tarifi kaydet', 'Save recipe')} style={{ marginTop: 20 }} onPress={save} disabled={!items.length} />
    </Screen>
  );
}
