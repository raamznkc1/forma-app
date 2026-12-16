import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Card, Label, Row, Screen } from '../components/ui';
import { ARTICLES, articleById, type Article } from '../data/guide';
import { tx } from '../i18n';
import { colors, fonts } from '../theme';

const tone = (c: Article['color']) => colors[c];

export default function Guide() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const a = id ? articleById(id) : undefined;

  if (a) {
    const idx = ARTICLES.indexOf(a);
    const next = ARTICLES[(idx + 1) % ARTICLES.length];
    return (
      <Screen header={<TopBar title={tx('Rehber', 'Guide')} onBack={() => router.setParams({ id: undefined })} />}>
        <View style={{ backgroundColor: tone(a.color), borderRadius: 28, padding: 24, marginTop: 8 }}>
          <Text style={{ fontSize: 32, color: colors.limeInk }}>{a.icon}</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 34, color: colors.limeInk, letterSpacing: -1, marginTop: 10 }}>{a.title()}</Text>
          <Text style={{ fontFamily: fonts.bodyMed, color: colors.limeInk, opacity: 0.8, marginTop: 6 }}>
            {a.summary()} · {a.minutes} {tx('dk okuma', 'min read')}
          </Text>
        </View>
        <View style={{ marginTop: 8 }}>
          {a.sections().map((s, i) => (
            <View key={i} style={{ marginTop: 22 }}>
              <Row gap={10} style={{ marginBottom: 8 }}>
                <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 16 }}>{String(i + 1).padStart(2, '0')}</Text>
                <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 18, flex: 1 }}>{s.h}</Text>
              </Row>
              <Body style={{ fontSize: 15, lineHeight: 23 }}>{s.p}</Body>
            </View>
          ))}
        </View>
        <Card style={{ marginTop: 32 }} onPress={() => router.setParams({ id: next.id })}>
          <Label>{tx('Sıradaki', 'Up next')}</Label>
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 17, flex: 1 }}>{next.title()}</Text>
            <Text style={{ fontFamily: fonts.display, color: colors.accentText, fontSize: 20 }}>→</Text>
          </Row>
        </Card>
        <Body color={colors.faint} style={{ fontSize: 11, marginTop: 20, textAlign: 'center' }}>
          {tx('Genel bilgilendirme amaçlıdır, tıbbi tavsiye yerine geçmez.', 'General information only, not medical advice.')}
        </Body>
      </Screen>
    );
  }

  return (
    <Screen header={<TopBar title={tx('Rehber', 'Guide')} />}>
      <Text style={{ fontFamily: fonts.display, fontSize: 36, color: colors.text, letterSpacing: -1.5, marginTop: 8 }}>{tx('Bilerek çalış.', 'Train smart.')}</Text>
      <Body color={colors.muted} style={{ marginTop: 6 }}>
        {tx('Antrenman, beslenme ve toparlanma hakkında kısa, net yazılar.', 'Short, clear reads on training, nutrition and recovery.')}
      </Body>
      <View style={{ gap: 10, marginTop: 20 }}>
        {ARTICLES.map((x) => (
          <Pressable key={x.id} onPress={() => router.setParams({ id: x.id })}>
            <Card>
              <Row gap={14}>
                <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: tone(x.color), alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 22, color: colors.limeInk }}>{x.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.displayAlt, color: colors.text, fontSize: 16 }}>{x.title()}</Text>
                  <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 13, marginTop: 2 }}>
                    {x.summary()} · {x.minutes} {tx('dk', 'min')}
                  </Text>
                </View>
              </Row>
            </Card>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
