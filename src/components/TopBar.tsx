import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { tx } from '../i18n';
import { colors, fonts } from '../theme';
import { IconBack, IconClose } from './icons';
import { tap } from './ui';

export function TopBar({
  title,
  right,
  close,
  onBack,
}: {
  title?: string;
  right?: ReactNode;
  close?: boolean;
  onBack?: () => void;
}) {
  const back = () => {
    tap();
    if (onBack) return onBack();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        height: 56,
        gap: 8,
        maxWidth: 800,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <Pressable
        onPress={back}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={close ? tx('Kapat', 'Close') : tx('Geri', 'Back')}
        style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
      >
        {close ? <IconClose color={colors.text} size={20} /> : <IconBack color={colors.text} size={20} />}
      </Pressable>
      <Text
        numberOfLines={1}
        accessibilityRole="header"
        style={{ flex: 1, color: colors.text, fontFamily: fonts.bodyBold, fontSize: 16, textAlign: 'center', marginRight: right ? 0 : 48 }}
      >
        {title}
      </Text>
      {right}
    </View>
  );
}
