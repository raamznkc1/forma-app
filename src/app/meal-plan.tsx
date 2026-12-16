import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Label, Row, Screen, tap } from '../components/ui';
import { macrosFor } from '../data/foods';
import { foodName } from '../data/foods.en';
import { MEALS } from '../data/meals';
import { tx } from '../i18n';
import { useTargets } from '../lib/hooks';
import { generateMealPlan, planTotals } from '../lib/mealplan';
import { todayKey, useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

export default function MealPlan() {
  const t = useTargets();
  const addFoods = useStore((s) => s.addFoods);
  const addShopping = useStore((s) => s.addShopping);
  const [seed, setSeed] = useState(() => Math.floor(Date.now() / 864e5));
  const [msg, setMsg] = useState('');
  const plan = useMemo(() => generateMealPlan(t.macros, seed), [t.macros, seed]);
  const tot = planTotals(plan);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 2200);
  };

  const stat = (l: string, v: number, goal: number, unit: string, c: string) => (
    <View style={{ flex: 1 }}>
      <Label style={{ fontSize: 9 }}>{l}</Label>
      <Text style={{ fontFamily: fonts.display, fontSize: 18, color: c, marginTop: 2 }}>
        {Math.round(v)}
        <Text style={{ fontSize: 11, color: colors.muted }}>
          /{goal}
          {unit}
        </Text>
      </Text>
    </View>
  );

  return (
    <Screen header={<TopBar title={tx('Günlük plan', 'Meal plan')} />}>
      <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.text, letterSpacing: -1, marginTop: 8 }}>{tx('Bugün ne yesem?', 'What should I eat?')}</Text>
      <Body color={colors.muted} style={{ marginTop: 4 }}>
        {tx('Hedeflerine göre otomatik hazırlanan örnek bir gün. Beğenmediysen yenisini üret.', 'A sample day built from your targets. Not feeling it? Generate another.')}
      </Body>

      <Card style={{ marginTop: 16 }}>
        <Row gap={8}>
          {stat('kcal', tot.kcal, t.macros.kcal, '', colors.text)}
          {stat('P', tot.protein, t.macros.protein, 'g', colors.protein)}
          {stat(tx('K', 'C'), tot.carbs, t.macros.carbs, 'g', colors.carbs)}
          {stat(tx('Y', 'F'), tot.fat, t.macros.fat, 'g', colors.fat)}
        </Row>
      </Card>

      <View style={{ gap: 12, marginTop: 12 }}>
        {plan.map((m) => {
          const info = MEALS.find((x) => x.id === m.meal)!;
          const kcal = m.items.reduce((a, i) => a + macrosFor(i.food, i.grams).kcal, 0);
          return (
            <Card key={m.meal}>
              <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
                <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17 }}>
                  {info.emoji} {info.label()}
                </Text>
                <Row gap={10}>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 12 }}>{Math.round(kcal)} kcal</Text>
                  <Pressable
                    onPress={() => {
                      tap();
                      addFoods(todayKey(), m.meal, m.items.map((i) => ({ foodId: i.food.id, grams: i.grams })));
                      flash(tx(`${info.label()} bugüne eklendi`, `${info.label()} added to today`));
                    }}
                    accessibilityLabel={tx('Bu öğünü bugüne ekle', 'Log this meal today')}
                    style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Text style={{ fontFamily: fonts.display, color: colors.limeInk }}>+</Text>
                  </Pressable>
                </Row>
              </Row>
              {m.items.map((i) => (
                <Row key={i.food.id} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                  <Body style={{ flex: 1 }}>{foodName(i.food)}</Body>
                  <Body color={colors.muted}>{i.grams} g</Body>
                </Row>
              ))}
            </Card>
          );
        })}
      </View>

      {msg ? (
        <Body color={colors.accentText} style={{ textAlign: 'center', marginTop: 12 }}>
          {msg}
        </Body>
      ) : null}

      <Button title={tx('↻ Yeni plan üret', '↻ Generate another')} style={{ marginTop: 16 }} onPress={() => (tap(), setSeed((s) => s + 1))} />
      <Row gap={10} style={{ marginTop: 10 }}>
        <Button
          variant="dark"
          style={{ flex: 1 }}
          title={tx('Tümünü bugüne ekle', 'Log all today')}
          onPress={() => {
            tap();
            for (const m of plan) addFoods(todayKey(), m.meal, m.items.map((i) => ({ foodId: i.food.id, grams: i.grams })));
            router.push('/nutrition');
          }}
        />
        <Button
          variant="ghost"
          style={{ flex: 1 }}
          title={tx('🛒 Listeye ekle', '🛒 Add to list')}
          onPress={() => {
            tap();
            addShopping(plan.flatMap((m) => m.items.map((i) => ({ name: foodName(i.food), foodId: i.food.id, grams: i.grams }))));
            flash(tx('Malzemeler alışveriş listesine eklendi', 'Ingredients added to your shopping list'));
          }}
        />
      </Row>
      <Body color={colors.faint} style={{ fontSize: 11, marginTop: 16, textAlign: 'center' }}>
        {tx('Gramajlar pişmiş/hazır ağırlıktır. Genel öneri niteliğindedir.', 'Weights are cooked/ready-to-eat. General guidance only.')}
      </Body>
    </Screen>
  );
}
