import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Body, Button, Card, Empty, Label, Row, Screen } from '../components/ui';
import { exerciseById } from '../data/exercises';
import { loc } from '../data/exercises.en';
import { tx } from '../i18n';
import { decodeProgram } from '../lib/share';
import { useStore } from '../store/useStore';
import { colors, fonts } from '../theme';

export default function ImportProgram() {
  const { p } = useLocalSearchParams<{ p?: string }>();
  const program = useMemo(() => (p ? decodeProgram(p) : null), [p]);
  const saveProgram = useStore((s) => s.saveProgram);
  const setActiveProgram = useStore((s) => s.setActiveProgram);
  const onboarded = useStore((s) => s.profile.onboarded);

  if (!program) {
    return (
      <Screen header={<TopBar title={tx('Program içe aktar', 'Import program')} />}>
        <Empty title={tx('Bağlantı geçersiz', 'Invalid link')} sub={tx('Bu paylaşım bağlantısı okunamadı.', 'This share link could not be read.')} />
      </Screen>
    );
  }

  const save = (activate: boolean) => {
    saveProgram(program);
    if (activate) setActiveProgram(program.id);
    router.replace(onboarded ? '/train' : '/onboarding');
  };

  return (
    <Screen header={<TopBar title={tx('Program içe aktar', 'Import program')} />}>
      <Card tone="lime" style={{ marginTop: 8 }}>
        <Label color={colors.limeInk}>{tx('Seninle bir program paylaşıldı', 'A program was shared with you')}</Label>
        <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.limeInk, marginTop: 6, letterSpacing: -1 }}>{program.name}</Text>
        <Body color={colors.limeInk} style={{ marginTop: 4 }}>
          {program.days.length} {tx('gün', 'days')} · {program.days.reduce((a, d) => a + d.exercises.length, 0)} {tx('hareket', 'exercises')}
        </Body>
      </Card>

      <View style={{ gap: 10, marginTop: 12 }}>
        {program.days.map((d) => (
          <Card key={d.id}>
            <Text style={{ fontFamily: fonts.displayAlt, fontSize: 16, color: colors.text, marginBottom: 8 }}>{d.name}</Text>
            {d.exercises.map((e, i) => {
              const ex = exerciseById(e.exerciseId);
              return (
                <Row key={i} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                  <Text style={{ fontFamily: fonts.bodyMed, color: colors.text, flex: 1 }} numberOfLines={1}>
                    {ex ? loc(ex).name : e.exerciseId}
                  </Text>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted }}>
                    {e.sets}×{e.reps}
                  </Text>
                </Row>
              );
            })}
          </Card>
        ))}
      </View>

      <Button title={tx('Kaydet ve aktif yap', 'Save & make active')} style={{ marginTop: 20 }} onPress={() => save(true)} />
      <Button variant="ghost" title={tx('Sadece kaydet', 'Just save')} style={{ marginTop: 10 }} onPress={() => save(false)} />
    </Screen>
  );
}
