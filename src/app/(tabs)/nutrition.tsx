import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { IconBack, IconChevron, IconPlus } from '../../components/icons';
import { Body, Button, Card, Display, Label, Ring, Row, Screen, SectionTitle, tap } from '../../components/ui';
import { macrosFor } from '../../data/foods';
import { foodName } from '../../data/foods.en';
import { fmtDate, tx } from '../../i18n';
import { useDayTotals, useFoodById, useTargets } from '../../lib/hooks';
import { MEALS } from '../../data/meals';
import { todayKey, useStore, type FoodEntry } from '../../store/useStore';
import { colors, fonts } from '../../theme';



/** Sabit boş dizi: seçici her çağrıda yeni referans döndürmesin */
const NO_ENTRIES: FoodEntry[] = [];

export default function Nutrition() {
  const [date, setDate] = useState(new Date());
  const key = todayKey(date);
  const entries = useStore((s) => s.foodLog[key] ?? NO_ENTRIES);
  const removeFood = useStore((s) => s.removeFood);
  const water = useStore((s) => s.water[key] ?? 0);
  const targets = useTargets();
  const totals = useDayTotals(key);
  const getFood = useFoodById();
  const isToday = key === todayKey();

  const shift = (d: number) => {
    const n = new Date(date);
    n.setDate(n.getDate() + d);
    setDate(n);
  };

  const burned = useStore((s) => s.activities.filter((a) => a.date === key).reduce((a, x) => a + x.kcal, 0));
  const remaining = Math.round(targets.macros.kcal + burned - totals.kcal);
  const saveMeal = useStore((s) => s.saveMeal);
  const shopCount = useStore((s) => s.shopping.filter((x) => !x.done).length);
  const addFoods = useStore((s) => s.addFoods);
  const prevKey = (() => {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    return todayKey(d);
  })();
  const prevEntries = useStore((s) => s.foodLog[prevKey] ?? NO_ENTRIES);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const copyPrev = () => {
    tap();
    for (const m of MEALS) {
      const items = prevEntries.filter((e) => e.meal === m.id).map((e) => ({ foodId: e.foodId, grams: e.grams }));
      if (items.length) addFoods(key, m.id, items);
    }
  };

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginTop: 12, alignItems: 'flex-end' }}>
        <Display>{tx('Besin', 'Food')}</Display>
        <Row gap={6}>
          <Pressable onPress={() => (tap(), shift(-1))} style={navBtn()}>
            <IconBack color={colors.text} size={18} />
          </Pressable>
          <Pressable onPress={() => (tap(), setDate(new Date()))} style={{ paddingHorizontal: 12, height: 40, borderRadius: 20, backgroundColor: colors.surface, justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 13 }}>
              {isToday ? tx('Bugün', 'Today') : fmtDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}
            </Text>
          </Pressable>
          <Pressable onPress={() => (tap(), shift(1))} style={[navBtn(), { opacity: isToday ? 0.35 : 1 }]} disabled={isToday}>
            <IconChevron color={colors.text} size={18} />
          </Pressable>
        </Row>
      </Row>

      {/* Summary */}
      <Card style={{ marginTop: 20, padding: 20 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <Label>{tx('Alınan', 'Eaten')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.text }}>{Math.round(totals.kcal)}</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Label>{targets.cycle.kind === 'train' ? tx('Hedef ▲', 'Goal ▲') : targets.cycle.kind === 'rest' ? tx('Hedef ▼', 'Goal ▼') : tx('Hedef', 'Goal')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.muted }}>{targets.macros.kcal}</Text>
          </View>
          <Pressable
            style={{ alignItems: 'center' }}
            onPress={() => (tap(), router.push({ pathname: '/activity', params: { date: key } }))}
            accessibilityRole="button"
            accessibilityLabel={tx('Aktivite ekle', 'Log activity')}
          >
            <Label>{tx('Egzersiz', 'Exercise')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 26, color: burned ? colors.coral : colors.faint }}>{burned ? `+${burned}` : '+'}</Text>
          </Pressable>
          <View style={{ alignItems: 'flex-end' }}>
            <Label>{remaining >= 0 ? tx('Kalan', 'Left') : tx('Fazla', 'Over')}</Label>
            <Text style={{ fontFamily: fonts.display, fontSize: 26, color: remaining >= 0 ? colors.accentText : colors.coral }}>{Math.abs(remaining)}</Text>
          </View>
        </Row>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.surface3, marginTop: 14, overflow: 'hidden', flexDirection: 'row' }}>
          {[
            [totals.protein * 4, colors.protein],
            [totals.carbs * 4, colors.carbs],
            [totals.fat * 9, colors.fat],
          ].map(([v, c], i) => (
            <View key={i} style={{ width: `${Math.min(100, ((v as number) / targets.macros.kcal) * 100)}%`, backgroundColor: c as string }} />
          ))}
        </View>
        <Row style={{ justifyContent: 'space-around', marginTop: 20 }}>
          {[
            { l: 'Protein', v: totals.protein, t: targets.macros.protein, c: colors.protein },
            { l: tx('Karb', 'Carbs'), v: totals.carbs, t: targets.macros.carbs, c: colors.carbs },
            { l: tx('Yağ', 'Fat'), v: totals.fat, t: targets.macros.fat, c: colors.fat },
          ].map((m) => (
            <View key={m.l} style={{ alignItems: 'center' }}>
              <Ring size={84} stroke={9} progress={m.v / m.t} color={m.c}>
                <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 18 }}>{Math.round(m.v)}</Text>
                <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 10 }}>/{m.t}g</Text>
              </Ring>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 12, marginTop: 6 }}>{m.l}</Text>
            </View>
          ))}
        </Row>
      </Card>

      {entries.length === 0 && prevEntries.length > 0 ? (
        <Button
          variant="dark"
          icon="↻"
          title={tx(`Önceki günü kopyala (${prevEntries.length} besin)`, `Copy previous day (${prevEntries.length} items)`)}
          onPress={copyPrev}
          style={{ marginTop: 12 }}
        />
      ) : null}
      {savedMsg ? (
        <Body color={colors.accentText} style={{ textAlign: 'center', marginTop: 10 }}>
          {savedMsg}
        </Body>
      ) : null}

      {/* Meals */}
      {MEALS.map((meal) => {
        const list = entries.filter((e) => e.meal === meal.id);
        const kcal = list.reduce((a, e) => {
          const f = getFood(e.foodId);
          return a + (f ? macrosFor(f, e.grams).kcal : 0);
        }, 0);
        return (
          <View key={meal.id}>
            <SectionTitle
              title={`${meal.emoji}  ${meal.label()} · ${Math.round(kcal)} kcal`}
              action={list.length > 1 ? tx('Kaydet', 'Save') : undefined}
              onAction={() => {
                const names = list.map((e) => getFood(e.foodId)).filter(Boolean).map((f) => foodName(f!));
                const name = `${meal.label()}: ${names.slice(0, 2).join(', ')}${names.length > 2 ? ' +' + (names.length - 2) : ''}`;
                saveMeal(name, list.map((e) => ({ foodId: e.foodId, grams: e.grams })));
                setSavedMsg(tx(`Kaydedildi: ${name}`, `Saved: ${name}`));
                setTimeout(() => setSavedMsg(null), 2500);
              }}
            />
            <Card style={{ padding: 6 }}>
              {list.map((e) => {
                const f = getFood(e.foodId);
                if (!f) return null;
                const m = macrosFor(f, e.grams);
                return (
                  <Pressable
                    key={e.id}
                    onLongPress={() => removeFood(key, e.id)}
                    style={{ flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10, borderBottomWidth: 1, borderColor: colors.line }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 14 }} numberOfLines={1}>
                        {foodName(f)}
                      </Text>
                      <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginTop: 2 }}>
                        {e.grams} g · P {Math.round(m.protein)} · {tx('K', 'C')} {Math.round(m.carbs)} · {tx('Y', 'F')} {Math.round(m.fat)}
                      </Text>
                    </View>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{Math.round(m.kcal)}</Text>
                    <Pressable hitSlop={8} onPress={() => (tap(), removeFood(key, e.id))}>
                      <Text style={{ color: colors.faint, fontSize: 18, paddingHorizontal: 4 }}>×</Text>
                    </Pressable>
                  </Pressable>
                );
              })}
              <Pressable
                onPress={() => (tap(), router.push({ pathname: '/food-add', params: { meal: meal.id, date: key } }))}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 }}
              >
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
                  <IconPlus color={colors.limeInk} size={14} />
                </View>
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{tx('Besin ekle', 'Add food')}</Text>
              </Pressable>
            </Card>
          </View>
        );
      })}

      <SectionTitle title={tx('Su', 'Water')} />
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Body>
            {(water / 1000).toFixed(2)} / {(targets.water / 1000).toFixed(1)} L
          </Body>
          <Body color={colors.muted}>{Math.round((water / targets.water) * 100)}%</Body>
        </Row>
      </Card>

      <Card tone="lime" style={{ marginTop: 12 }} onPress={() => router.push('/meal-plan')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.limeInk, fontSize: 16 }}>{tx('Bugün ne yesem?', 'What should I eat?')}</Text>
            <Text style={{ fontFamily: fonts.body, color: colors.limeInk, fontSize: 12, marginTop: 2 }}>
              {tx('Hedeflerine uygun günlük plan oluştur', 'Generate a day that fits your targets')}
            </Text>
          </View>
          <Text style={{ fontFamily: fonts.display, color: colors.limeInk, fontSize: 20 }}>→</Text>
        </Row>
      </Card>

      <Card style={{ marginTop: 12 }} onPress={() => router.push('/shopping')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>🛒 {tx('Alışveriş listesi', 'Shopping list')}</Text>
            <Body color={colors.muted} style={{ fontSize: 12 }}>
              {shopCount ? tx(`${shopCount} ürün alınacak`, `${shopCount} items to buy`) : tx('Öğünlerinden liste oluştur', 'Build a list from your meals')}
            </Body>
          </View>
          <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 20 }}>→</Text>
        </Row>
      </Card>
    </Screen>
  );
}

const navBtn = () => ({
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: colors.surface,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
});
