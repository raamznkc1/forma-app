import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarcodeScanner } from '../components/BarcodeScanner';
import { IconSearch, IconStar } from '../components/icons';
import { TopBar } from '../components/TopBar';
import { Body, Button, Chip, Field, Label, Row, Segmented, tap } from '../components/ui';
import { FOOD_CATEGORIES, macrosFor, type Food, type FoodCategory } from '../data/foods';
import { categoryName, foodName, servingLabel } from '../data/foods.en';
import { MEALS, mealForNow } from '../data/meals';
import { tx } from '../i18n';
import { useAllFoods } from '../lib/hooks';
import { searchOff } from '../lib/off';
import { todayKey, useStore, type Meal } from '../store/useStore';
import { colors, fonts } from '../theme';

const norm = (s: string) =>
  s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function FoodAdd() {
  const params = useLocalSearchParams<{ meal?: Meal; date?: string }>();
  const insets = useSafeAreaInsets();
  const date = params.date ?? todayKey();
  const [meal, setMeal] = useState<Meal>(params.meal ?? mealForNow());
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'all' | 'fav' | 'recent' | 'meals' | 'new'>('all');
  const [cat, setCat] = useState<FoodCategory | undefined>();
  const [sel, setSel] = useState<Food | null>(null);
  const [grams, setGrams] = useState('100');

  const foods = useAllFoods();
  const favs = useStore((s) => s.favoriteFoods);
  const foodLog = useStore((s) => s.foodLog);
  const addFood = useStore((s) => s.addFood);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const addCustomFood = useStore((s) => s.addCustomFood);
  const savedMeals = useStore((s) => s.savedMeals);
  const addFoods = useStore((s) => s.addFoods);
  const deleteSavedMeal = useStore((s) => s.deleteSavedMeal);

  const recentIds = useMemo(() => {
    const keys = Object.keys(foodLog).sort().reverse();
    const ids: string[] = [];
    for (const k of keys) for (const e of [...foodLog[k]].reverse()) if (!ids.includes(e.foodId)) ids.push(e.foodId);
    return ids.slice(0, 30);
  }, [foodLog]);

  const list = useMemo(() => {
    const nq = norm(q.trim());
    let base = foods;
    if (tab === 'fav') base = foods.filter((f) => favs.includes(f.id));
    if (tab === 'recent') base = recentIds.map((id) => foods.find((f) => f.id === id)).filter(Boolean) as Food[];
    return base.filter((f) => (!cat || f.category === cat) && (!nq || norm(f.name).includes(nq) || norm(foodName(f)).includes(nq)));
  }, [foods, q, tab, cat, favs, recentIds]);

  // Custom food form
  const [cf, setCf] = useState({ name: '', kcal: '', protein: '', carbs: '', fat: '', serving: '100' });
  const n = (v: string) => parseFloat(v.replace(',', '.')) || 0;

  const g = n(grams);
  const preview = sel ? macrosFor(sel, g) : null;

  // Online search (Open Food Facts)
  const saveFood = useStore((s) => s.saveFood);
  const [online, setOnline] = useState<Food[] | null>(null);
  const [onlineQ, setOnlineQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [onlineErr, setOnlineErr] = useState(false);
  const [scan, setScan] = useState(false);

  const searchOnline = async () => {
    const term = q.trim();
    if (term.length < 2) return;
    setLoading(true);
    setOnlineErr(false);
    setOnlineQ(term);
    try {
      setOnline(await searchOff(term));
    } catch {
      setOnlineErr(true);
      setOnline([]);
    } finally {
      setLoading(false);
    }
  };

  const pickFood = (f: Food) => {
    tap();
    setSel(f);
    setGrams(String(f.serving.grams));
  };

  const add = () => {
    if (!sel || g <= 0) return;
    if (sel.id.startsWith('off-')) saveFood(sel);
    addFood(date, { foodId: sel.id, meal, grams: g });
    tap();
    setSel(null);
    goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: Platform.OS === 'ios' ? 8 : insets.top }}>
      <TopBar close title={tx('Besin ekle', 'Add food')} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: sel ? 360 : 80, maxWidth: 760, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginBottom: 14 }}>
          {MEALS.map((m) => (
            <Chip key={m.id} label={`${m.emoji} ${m.label()}`} active={meal === m.id} onPress={() => setMeal(m.id)} />
          ))}
        </ScrollView>

        <Segmented
          options={[
            { id: 'all', label: tx('Tümü', 'All') },
            { id: 'recent', label: tx('Son', 'Recent') },
            { id: 'fav', label: tx('Favori', 'Favs') },
            { id: 'meals', label: tx('Öğün', 'Meals') },
            { id: 'new', label: tx('+ Özel', '+ Custom') },
          ]}
          value={tab}
          onChange={setTab}
        />

        {tab === 'meals' ? (
          <View style={{ marginTop: 16, gap: 8 }}>
            {savedMeals.length === 0 ? (
              <Body color={colors.muted} style={{ textAlign: 'center', marginTop: 24 }}>
                {tx(
                  'Kayıtlı öğün yok. Beslenme ekranında bir öğünün yanındaki "Kaydet"e dokun.',
                  'No saved meals. Tap "Save" next to a meal on the Food screen.',
                )}
              </Body>
            ) : null}
            {savedMeals.map((sm) => {
              const kcal = sm.items.reduce((a, i) => {
                const fd = foods.find((x) => x.id === i.foodId);
                return a + (fd ? macrosFor(fd, i.grams).kcal : 0);
              }, 0);
              return (
                <Pressable
                  key={sm.id}
                  onPress={() => {
                    tap();
                    addFoods(date, meal, sm.items);
                    goBack();
                  }}
                  style={{ padding: 14, borderRadius: 18, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 12 }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }} numberOfLines={1}>
                      {sm.name}
                    </Text>
                    <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginTop: 2 }}>
                      {sm.items.length} {tx('besin', 'items')} · {Math.round(kcal)} kcal
                    </Text>
                  </View>
                  <Pressable hitSlop={10} onPress={() => (tap(), deleteSavedMeal(sm.id))}>
                    <Text style={{ color: colors.faint, fontSize: 18 }}>×</Text>
                  </Pressable>
                </Pressable>
              );
            })}
          </View>
        ) : tab === 'new' ? (
          <View style={{ marginTop: 20, gap: 12 }}>
            <Pressable
              onPress={() => (tap(), router.push('/recipe'))}
              style={{ padding: 16, borderRadius: 18, backgroundColor: colors.lime, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.displayAlt, color: colors.limeInk, fontSize: 16 }}>{tx('Tarif oluştur', 'Create a recipe')}</Text>
                <Text style={{ fontFamily: fonts.body, color: colors.limeInk, fontSize: 12, marginTop: 2 }}>
                  {tx('Malzemelerden porsiyon makrosu hesapla', 'Per-serving macros from ingredients')}
                </Text>
              </View>
              <Text style={{ fontFamily: fonts.display, color: colors.limeInk, fontSize: 20 }}>→</Text>
            </Pressable>
            <Body color={colors.muted}>
              {tx('Ya da etiketteki 100 g değerlerini gir:', 'Or enter the per-100 g values from the label:')}
            </Body>
            <Field label={tx('Besin adı', 'Food name')} value={cf.name} onChangeText={(v) => setCf({ ...cf, name: v })} />
            <Row gap={10}>
              <Field style={{ flex: 1 }} label="kcal" keyboardType="decimal-pad" value={cf.kcal} onChangeText={(v) => setCf({ ...cf, kcal: v })} />
              <Field style={{ flex: 1 }} label={tx('Porsiyon', 'Serving')} keyboardType="decimal-pad" value={cf.serving} onChangeText={(v) => setCf({ ...cf, serving: v })} suffix="g" />
            </Row>
            <Row gap={10}>
              <Field style={{ flex: 1 }} label="Protein" keyboardType="decimal-pad" value={cf.protein} onChangeText={(v) => setCf({ ...cf, protein: v })} suffix="g" />
              <Field style={{ flex: 1 }} label={tx('Karb', 'Carbs')} keyboardType="decimal-pad" value={cf.carbs} onChangeText={(v) => setCf({ ...cf, carbs: v })} suffix="g" />
              <Field style={{ flex: 1 }} label={tx('Yağ', 'Fat')} keyboardType="decimal-pad" value={cf.fat} onChangeText={(v) => setCf({ ...cf, fat: v })} suffix="g" />
            </Row>
            {n(cf.protein) * 4 + n(cf.carbs) * 4 + n(cf.fat) * 9 > 0 && !cf.kcal ? (
              <Body color={colors.muted}>
                {tx('Hesaplanan', 'Calculated')}: {Math.round(n(cf.protein) * 4 + n(cf.carbs) * 4 + n(cf.fat) * 9)} kcal
              </Body>
            ) : null}
            <Button
              title={tx('Kaydet ve seç', 'Save and select')}
              disabled={!cf.name.trim()}
              onPress={() => {
                const kcal = n(cf.kcal) || Math.round(n(cf.protein) * 4 + n(cf.carbs) * 4 + n(cf.fat) * 9);
                const food = {
                  name: cf.name.trim(),
                  category: 'yemek' as FoodCategory,
                  kcal,
                  protein: n(cf.protein),
                  carbs: n(cf.carbs),
                  fat: n(cf.fat),
                  serving: { label: tx('1 porsiyon', '1 serving'), grams: n(cf.serving) || 100 },
                };
                const id = addCustomFood(food);
                setSel({ ...food, id, custom: true });
                setGrams(String(food.serving.grams));
                setTab('all');
                setCf({ name: '', kcal: '', protein: '', carbs: '', fat: '', serving: '100' });
              }}
            />
          </View>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 14, height: 50, gap: 10, marginTop: 14 }}>
              <IconSearch color={colors.muted} />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder={tx('Besin ara (ör. tavuk, yulaf)', 'Search food (e.g. chicken, oats)')}
                placeholderTextColor={colors.faint}
                onSubmitEditing={searchOnline}
                returnKeyType="search"
                style={[{ flex: 1, color: colors.text, fontFamily: fonts.bodyMed, fontSize: 15, height: '100%' }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as any)]}
              />
              {Platform.OS !== 'web' ? (
                <Pressable
                  onPress={() => (tap(), setScan(true))}
                  hitSlop={8}
                  style={{ height: 34, paddingHorizontal: 10, borderRadius: 10, backgroundColor: colors.lime, justifyContent: 'center' }}
                >
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.limeInk, fontSize: 12 }}>▥ {tx('Barkod', 'Scan')}</Text>
                </Pressable>
              ) : null}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ gap: 8 }}>
              <Chip label={tx('Tümü', 'All')} active={!cat} onPress={() => setCat(undefined)} color={colors.text} />
              {FOOD_CATEGORIES.map((c) => (
                <Chip key={c.id} label={categoryName(c.id, c.label)} active={cat === c.id} onPress={() => setCat(c.id)} color={colors.text} />
              ))}
            </ScrollView>

            <View style={{ marginTop: 16, gap: 6 }}>
              {list.length === 0 ? (
                <Body color={colors.muted} style={{ textAlign: 'center', marginTop: 24 }}>
                  {tab === 'fav'
                    ? tx('Henüz favori yok. Yıldıza dokunarak ekle.', 'No favorites yet. Tap the star to add.')
                    : tx('Sonuç yok. "+ Özel" ile kendin ekle.', 'No results. Add your own with "+ Custom".')}
                </Body>
              ) : null}
              {list.map((f) => {
                const isSel = sel?.id === f.id;
                const fav = favs.includes(f.id);
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => {
                      tap();
                      setSel(f);
                      setGrams(String(f.serving.grams));
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: 14,
                      borderRadius: 18,
                      backgroundColor: isSel ? colors.surface2 : colors.surface,
                      borderWidth: 1,
                      borderColor: isSel ? colors.lime : 'transparent',
                      gap: 12,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }} numberOfLines={1}>
                        {foodName(f)}
                        {f.custom ? <Text style={{ color: colors.accentText, fontSize: 11 }}>  ● {tx('özel', 'custom')}</Text> : null}
                      </Text>
                      <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginTop: 2 }}>
                        {f.kcal} kcal · P {f.protein} · {tx('K', 'C')} {f.carbs} · {tx('Y', 'F')} {f.fat} <Text style={{ color: colors.faint }}>/100g</Text>
                      </Text>
                    </View>
                    <Pressable hitSlop={10} onPress={() => (tap(), toggleFavorite(f.id))}>
                      <IconStar color={fav ? colors.amber : colors.faint} filled={fav} />
                    </Pressable>
                  </Pressable>
                );
              })}
            </View>

            {/* Online search */}
            {tab === 'all' && q.trim().length >= 2 ? (
              <View style={{ marginTop: 20 }}>
                {onlineQ !== q.trim() || !online ? (
                  <Button
                    variant="dark"
                    title={loading ? tx('Aranıyor…', 'Searching…') : tx(`"${q.trim()}" için internette ara`, `Search online for "${q.trim()}"`)}
                    icon="🌐"
                    onPress={searchOnline}
                    disabled={loading}
                  />
                ) : (
                  <>
                    <Label style={{ marginBottom: 10 }}>
                      🌐 Open Food Facts · {online.length} {tx('sonuç', 'results')}
                    </Label>
                    {onlineErr ? (
                      <Body color={colors.coral}>{tx('Bağlantı hatası. İnternetini kontrol et.', 'Connection error. Check your internet.')}</Body>
                    ) : online.length === 0 ? (
                      <Body color={colors.muted}>{tx('Sonuç bulunamadı.', 'Nothing found.')}</Body>
                    ) : null}
                    <View style={{ gap: 6 }}>
                      {online.map((f) => (
                        <Pressable
                          key={f.id}
                          onPress={() => pickFood(f)}
                          style={{
                            padding: 14,
                            borderRadius: 18,
                            backgroundColor: sel?.id === f.id ? colors.surface2 : colors.surface,
                            borderWidth: 1,
                            borderColor: sel?.id === f.id ? colors.lime : 'transparent',
                          }}
                        >
                          <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }} numberOfLines={1}>
                            {f.name}
                          </Text>
                          <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 12, marginTop: 2 }}>
                            {f.kcal} kcal · P {f.protein} · {tx('K', 'C')} {f.carbs} · {tx('Y', 'F')} {f.fat} <Text style={{ color: colors.faint }}>/100g</Text>
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </>
                )}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      {Platform.OS !== 'web' ? <BarcodeScanner visible={scan} onClose={() => setScan(false)} onFound={pickFood} /> : null}

      {sel && preview ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.surface,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 20,
            paddingBottom: insets.bottom + 20,
            borderTopWidth: 1,
            borderColor: colors.line,
          }}
        >
          <View style={{ maxWidth: 720, width: '100%', alignSelf: 'center' }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 18, flex: 1 }} numberOfLines={1}>
                {foodName(sel)}
              </Text>
              <Pressable onPress={() => setSel(null)} hitSlop={10}>
                <Text style={{ color: colors.muted, fontSize: 22 }}>×</Text>
              </Pressable>
            </Row>
            <Row gap={10} style={{ marginTop: 14 }}>
              <Field style={{ width: 130 }} keyboardType="decimal-pad" value={grams} onChangeText={setGrams} suffix="g" selectTextOnFocus />
              <ScrollView horizontal style={{ flex: 1 }} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
                {[
                  { l: servingLabel(sel.serving.label), g: sel.serving.grams },
                  { l: `2 × ${servingLabel(sel.serving.label)}`, g: sel.serving.grams * 2 },
                  { l: '50 g', g: 50 },
                  { l: '100 g', g: 100 },
                  { l: '200 g', g: 200 },
                ].map((o) => (
                  <Chip key={o.l} label={o.l} active={g === o.g} onPress={() => setGrams(String(o.g))} />
                ))}
              </ScrollView>
            </Row>
            <Row style={{ justifyContent: 'space-between', marginTop: 16 }}>
              {[
                ['kcal', preview.kcal, colors.text],
                ['Protein', preview.protein, colors.protein],
                [tx('Karb', 'Carbs'), preview.carbs, colors.carbs],
                [tx('Yağ', 'Fat'), preview.fat, colors.fat],
              ].map(([l, v, c]) => (
                <View key={l as string}>
                  <Text style={{ fontFamily: fonts.display, fontSize: 22, color: c as string }}>{Math.round(v as number)}</Text>
                  <Label style={{ fontSize: 9 }}>{l as string}</Label>
                </View>
              ))}
            </Row>
            <Button title={tx('Ekle', 'Add') + ` · ${MEALS.find((m) => m.id === meal)?.label()}`} style={{ marginTop: 16 }} onPress={add} disabled={g <= 0} />
          </View>
        </View>
      ) : null}
    </View>
  );
}
