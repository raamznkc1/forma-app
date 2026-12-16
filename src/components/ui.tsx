import * as Haptics from 'expo-haptics';
import { type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { tx } from '../i18n';
import { colors, fonts, onPaletteChange, radius } from '../theme';

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

/* ───────── Typography ───────── */

type TP = { children?: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number; color?: string };

export const Display = ({ children, style, color, numberOfLines }: TP & { size?: number }) => (
  <Text numberOfLines={numberOfLines} style={[s.display, color ? { color } : null, style]}>
    {children}
  </Text>
);

export const H2 = ({ children, style, color }: TP) => (
  <Text style={[s.h2, color ? { color } : null, style]}>{children}</Text>
);

export const Label = ({ children, style, color }: TP) => (
  <Text style={[s.label, color ? { color } : null, style]}>{children}</Text>
);

export const Body = ({ children, style, color, numberOfLines }: TP) => (
  <Text numberOfLines={numberOfLines} style={[s.body, color ? { color } : null, style]}>
    {children}
  </Text>
);

export const Num = ({ children, style, color }: TP) => (
  <Text style={[s.num, color ? { color } : null, style]}>{children}</Text>
);

/* ───────── Layout ───────── */

export function Screen({
  children,
  scroll = true,
  padded = true,
  header,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  header?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const content = (
    <View style={[padded && { paddingHorizontal: 20 }, { paddingBottom: 120, maxWidth: 480, width: '100%', alignSelf: 'center' }]}>
      {children}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
      {header}
      {scroll ? (
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </View>
  );
}

export function Card({
  children,
  style,
  onPress,
  tone = 'surface',
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  tone?: 'surface' | 'lime' | 'coral' | 'outline';
}) {
  const bg =
    tone === 'lime' ? colors.lime : tone === 'coral' ? colors.coral : tone === 'outline' ? 'transparent' : colors.surface;
  const base = [
    s.card,
    { backgroundColor: bg },
    tone === 'outline' && { borderWidth: 1, borderColor: colors.line },
    style,
  ];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [...base, pressed && { transform: [{ scale: 0.985 }], opacity: 0.92 }]}
    >
      {children}
    </Pressable>
  );
}

export const Row = ({ children, style, gap = 8 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>
);

export const Spacer = ({ h = 16 }: { h?: number }) => <View style={{ height: h }} />;

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: 20, marginBottom: 10 }}>
      <Label>{title}</Label>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Label color={colors.accentText}>{action} →</Label>
        </Pressable>
      ) : null}
    </Row>
  );
}

/* ───────── Controls ───────── */

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  style,
  disabled,
  small,
}: {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'dark' | 'danger';
  icon?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  small?: boolean;
}) {
  const bg =
    variant === 'primary' ? colors.lime : variant === 'dark' ? colors.surface2 : variant === 'danger' ? colors.dangerBg : 'transparent';
  const fg = variant === 'primary' ? colors.limeInk : variant === 'danger' ? colors.danger : colors.text;
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [
        s.btn,
        small && { height: 40, paddingHorizontal: 16 },
        { backgroundColor: bg, opacity: disabled ? 0.4 : 1 },
        variant === 'ghost' && { borderWidth: 1, borderColor: colors.line },
        pressed && { transform: [{ scale: 0.97 }] },
        style,
      ]}
    >
      {icon ? <Text style={[s.btnText, { color: fg, fontSize: small ? 14 : 16 }]}>{icon}</Text> : null}
      <Text style={[s.btnText, { color: fg, fontSize: small ? 13 : 15 }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  active,
  onPress,
  color = colors.lime,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
}) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={[
        s.chip,
        active ? { backgroundColor: color, borderColor: color } : { backgroundColor: 'transparent', borderColor: colors.line },
      ]}
    >
      <Text style={[s.chipText, { color: active ? (color === colors.text ? colors.bg : colors.limeInk) : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={s.seg}>
      {options.map((o) => {
        const a = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => {
              tap();
              onChange(o.id);
            }}
            style={[s.segItem, a && { backgroundColor: colors.text }]}
          >
            <Text style={[s.segText, { color: a ? colors.bg : colors.muted }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({
  label,
  suffix,
  style,
  ...props
}: TextInputProps & { label?: string; suffix?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style}>
      {label ? <Label style={{ marginBottom: 6, fontSize: 10 }}>{label}</Label> : null}
      <View style={s.field}>
        <TextInput
          placeholderTextColor={colors.faint}
          {...props}
          style={[s.fieldInput, Platform.OS === 'web' && ({ outlineStyle: 'none' } as any)]}
        />
        {suffix ? <Text style={s.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  suffix,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  suffix?: string;
}) {
  return (
    <Row gap={0} style={s.stepper}>
      <Pressable style={s.stepBtn} onPress={() => (tap(), onChange(Math.max(min, +(value - step).toFixed(2))))}>
        <Text style={s.stepTxt}>−</Text>
      </Pressable>
      <Text style={s.stepVal}>
        {value}
        {suffix ? <Text style={{ color: colors.muted, fontSize: 12 }}> {suffix}</Text> : null}
      </Text>
      <Pressable style={s.stepBtn} onPress={() => (tap(), onChange(+(value + step).toFixed(2)))}>
        <Text style={s.stepTxt}>+</Text>
      </Pressable>
    </Row>
  );
}

/* ───────── Data viz ───────── */

export function Ring({
  size = 120,
  stroke = 12,
  progress,
  color = colors.lime,
  track = colors.surface3,
  children,
}: {
  size?: number;
  stroke?: number;
  progress: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress || 0));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={progress > 1 ? colors.coral : color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - p)}
          strokeLinecap="round"
        />
      </Svg>
      {children}
    </View>
  );
}

export function Bar({ progress, color = colors.lime, height = 8 }: { progress: number; color?: string; height?: number }) {
  const p = Math.max(0, Math.min(1, progress || 0));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: colors.surface3, overflow: 'hidden' }}>
      <View style={{ width: `${p * 100}%`, height: '100%', borderRadius: height, backgroundColor: progress > 1 ? colors.coral : color }} />
    </View>
  );
}

export function LineChart({
  data,
  width,
  height = 140,
  color = colors.lime,
  trend,
  target,
}: {
  data: number[];
  width: number;
  height?: number;
  color?: string;
  /** Yumuşatılmış eğilim çizgisi (data ile aynı uzunlukta) */
  trend?: number[];
  /** Yatay hedef çizgisi */
  target?: number;
}) {
  if (data.length < 2) {
    return (
      <View style={{ height, alignItems: 'center', justifyContent: 'center' }}>
        <Body color={colors.muted}>{tx('Grafik için en az 2 kayıt gerekli', 'Need at least 2 entries for a chart')}</Body>
      </View>
    );
  }
  const all = [...data, ...(target != null ? [target] : [])];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const pad = 10;
  const span = max - min || 1;
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const toPts = (arr: number[]) => arr.map((v, i) => [pad + (i * (width - pad * 2)) / (arr.length - 1), y(v)]);
  const smooth = (p: number[][]) =>
    p
      .map((q, i) => {
        if (i === 0) return `M${q[0]},${q[1]}`;
        const prev = p[i - 1];
        const cx = (prev[0] + q[0]) / 2;
        return `C${cx},${prev[1]} ${cx},${q[1]} ${q[0]},${q[1]}`;
      })
      .join(' ');
  const pts = toPts(data);
  const d = smooth(pts);
  const trendD = trend && trend.length === data.length ? smooth(toPts(trend)) : null;
  const area = `${d} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`;
  const last = pts[pts.length - 1];
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0.35} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d={area} fill="url(#g)" />
      {target != null ? (
        <Path d={`M${pad},${y(target)} L${width - pad},${y(target)}`} stroke={colors.muted} strokeWidth={1.5} strokeDasharray="2 6" strokeLinecap="round" />
      ) : null}
      <Path d={d} stroke={color} strokeWidth={trendD ? 2 : 3} strokeOpacity={trendD ? 0.55 : 1} fill="none" strokeLinecap="round" />
      {trendD ? <Path d={trendD} stroke={colors.text} strokeWidth={2.5} strokeDasharray="7 5" fill="none" strokeLinecap="round" /> : null}
      <Circle cx={last[0]} cy={last[1]} r={6} fill={colors.bg} stroke={color} strokeWidth={3} />
    </Svg>
  );
}

export function Empty({ title, sub, action, onAction }: { title: string; sub?: string; action?: string; onAction?: () => void }) {
  return (
    <Card tone="outline" style={{ alignItems: 'center', paddingVertical: 32, borderStyle: 'dashed' }}>
      <H2 style={{ textAlign: 'center' }}>{title}</H2>
      {sub ? <Body color={colors.muted} style={{ textAlign: 'center', marginTop: 6 }}>{sub}</Body> : null}
      {action ? <Button title={action} onPress={onAction} small style={{ marginTop: 16 }} /> : null}
    </Card>
  );
}

const build = () => StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 40, lineHeight: 42, color: colors.text, letterSpacing: -1, textTransform: 'uppercase' },
  h2: { fontFamily: fonts.displayAlt, fontSize: 20, lineHeight: 24, color: colors.text, letterSpacing: -0.3 },
  label: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.6, color: colors.muted, textTransform: 'uppercase' },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  num: { fontFamily: fonts.display, fontSize: 28, color: colors.text, letterSpacing: -0.5 },
  card: { borderRadius: 26, padding: 16, ...(Platform.OS === 'web' ? ({ boxShadow: '0 1px 2px rgba(20,16,8,0.04), 0 8px 24px rgba(20,16,8,0.05)' } as any) : { shadowColor: '#140F05', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 1 }) },
  btn: { height: 54, borderRadius: radius.pill, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontFamily: fonts.bodyBold, letterSpacing: 0.3 },
  chip: { paddingHorizontal: 14, height: 36, borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontFamily: fonts.bodyMed, fontSize: 13 },
  seg: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.pill, padding: 4 },
  segItem: { flex: 1, height: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface2, borderRadius: radius.md, paddingHorizontal: 14, height: 52 },
  fieldInput: { flex: 1, color: colors.text, fontFamily: fonts.bodyMed, fontSize: 17, height: '100%' },
  suffix: { color: colors.muted, fontFamily: fonts.bodyMed, fontSize: 14, marginLeft: 6 },
  stepper: { backgroundColor: colors.surface2, borderRadius: radius.pill, height: 44 },
  stepBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepTxt: { color: colors.accentText, fontSize: 22, fontFamily: fonts.bodyBold },
  stepVal: { minWidth: 56, textAlign: 'center', color: colors.text, fontFamily: fonts.bodyBold, fontSize: 16 },
});

let s = build();
onPaletteChange(() => {
  s = build();
});
