import { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Empty, Label, Row, Screen, SectionTitle, tap } from '../components/ui';
import { foodName } from '../data/foods.en';
import { tx } from '../i18n';
import { useFoodById } from '../lib/hooks';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

const fmtGrams = (g: number) => (g >= 1000 ? `${Math.round(g / 100) / 10} kg` : `${Math.round(g)} g`);

export default function Shopping() {
  const items = useStore((s) => s.shopping);
  const meals = useStore((s) => s.savedMeals);
  const add = useStore((s) => s.addShopping);
  const toggle = useStore((s) => s.toggleShopping);
  const remove = useStore((s) => s.removeShopping);
  const clear = useStore((s) => s.clearShopping);
  const getFood = useFoodById();
  const [text, setText] = useState('');
  const [times, setTimes] = useState(1);

  const open = items.filter((x) => !x.done);
  const done = items.filter((x) => x.done);
  const label = (x: (typeof items)[number]) => {
    const f = x.foodId ? getFood(x.foodId) : undefined;
    return f ? foodName(f) : x.name;
  };

  const submit = () => {
    const name = text.trim();
    if (!name) return;
    tap();
    add([{ name }]);
    setText('');
  };

  const share = () => {
    const body = open.map((x) => `☐ ${label(x)}${x.grams ? ` · ${fmtGrams(x.grams)}` : ''}`).join('\n');
    Share.share({ message: `${tx('Alışveriş listesi', 'Shopping list')}\n\n${body}` }).catch(() => {});
  };

  const Item = ({ x }: { x: (typeof items)[number] }) => (
    <Row gap={12} style={{ backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12 }}>
      <Pressable
        onPress={() => (tap(), toggle(x.id))}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: x.done }}
        style={{
          width: 26,
          height: 26,
          borderRadius: 8,
          borderWidth: 2,
          borderColor: x.done ? colors.lime : colors.faint,
          backgroundColor: x.done ? colors.lime : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {x.done ? <Text style={{ color: colors.limeInk, fontFamily: fonts.bodyBold }}>✓</Text> : null}
      </Pressable>
      <Text
        style={{
          flex: 1,
          fontFamily: fonts.bodyMed,
          color: x.done ? colors.faint : colors.text,
          textDecorationLine: x.done ? 'line-through' : 'none',
        }}
      >
        {label(x)}
      </Text>
      {x.grams ? <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, fontSize: 13 }}>{fmtGrams(x.grams)}</Text> : null}
      <Pressable hitSlop={8} onPress={() => remove(x.id)} accessibilityLabel={tx('Sil', 'Delete')}>
        <Text style={{ color: colors.faint, fontSize: 16 }}>×</Text>
      </Pressable>
    </Row>
  );

  return (
    <Screen header={<TopBar title={tx('Alışveriş listesi', 'Shopping list')} />}>
      <Row gap={8} style={{ marginTop: 4 }}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          returnKeyType="done"
          placeholder={tx('Ürün ekle… (ör. yulaf)', 'Add item… (e.g. oats)')}
          placeholderTextColor={colors.faint}
          style={{ flex: 1, height: 50, borderRadius: 16, backgroundColor: colors.surface, paddingHorizontal: 16, color: colors.text, fontFamily: fonts.bodyMed }}
        />
        <Pressable onPress={submit} style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, color: colors.limeInk }}>+</Text>
        </Pressable>
      </Row>

      {meals.length ? (
        <>
          <SectionTitle title={tx('Öğünlerden ekle', 'Add from meals')} />
          <Row gap={8} style={{ marginBottom: 10 }}>
            <Label>{tx('Kaç kez?', 'How many times?')}</Label>
            {[1, 3, 5, 7].map((n) => (
              <Pressable
                key={n}
                onPress={() => (tap(), setTimes(n))}
                style={{ paddingHorizontal: 12, height: 30, borderRadius: 10, justifyContent: 'center', backgroundColor: times === n ? colors.text : colors.surface }}
              >
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: times === n ? colors.bg : colors.muted }}>×{n}</Text>
              </Pressable>
            ))}
          </Row>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {meals.map((m) => (
              <Pressable
                key={m.id}
                onPress={() => {
                  tap();
                  add(
                    m.items.map((it) => {
                      const f = getFood(it.foodId);
                      return { name: f ? foodName(f) : it.foodId, foodId: it.foodId, grams: it.grams * times };
                    }),
                  );
                }}
                style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.surface2 }}
              >
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 13 }}>+ {m.name}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      <SectionTitle
        title={`${tx('Alınacaklar', 'To buy')} · ${open.length}`}
        action={open.length ? tx('Paylaş', 'Share') : undefined}
        onAction={share}
      />
      {items.length === 0 ? (
        <Empty
          title={tx('Liste boş', 'List is empty')}
          sub={tx('Ürün yaz ya da kayıtlı öğünlerinin malzemelerini tek dokunuşla ekle.', 'Type an item or add the ingredients of your saved meals in one tap.')}
        />
      ) : (
        <View style={{ gap: 8 }}>
          {open.map((x) => (
            <Item key={x.id} x={x} />
          ))}
        </View>
      )}

      {done.length ? (
        <>
          <SectionTitle title={`${tx('Alındı', 'Got it')} · ${done.length}`} action={tx('Temizle', 'Clear')} onAction={() => clear(true)} />
          <View style={{ gap: 8 }}>
            {done.map((x) => (
              <Item key={x.id} x={x} />
            ))}
          </View>
        </>
      ) : null}

      {items.length ? (
        <Button variant="ghost" title={tx('Listeyi sıfırla', 'Reset list')} style={{ marginTop: 20 }} onPress={() => clear(false)} />
      ) : null}
      <Body color={colors.faint} style={{ fontSize: 11, marginTop: 12, textAlign: 'center' }}>
        {tx('Gramajlar çiğ/porsiyon ağırlığıdır; aynı ürün birleştirilir.', 'Weights are per logged amount; matching items are merged.')}
      </Body>
    </Screen>
  );
}
