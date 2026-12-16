import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Rect } from 'react-native-svg';
import { exerciseById, type Region } from '../data/exercises';
import { tx } from '../i18n';
import type { WorkoutLog } from '../store/useStore';
import { colors, fonts, themeMode } from '../theme';

type Muscle = 'chest' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'back' | 'traps' | 'glutes' | 'quads' | 'hamstrings' | 'calves';

/** Bölge başına kaslara dağıtılan set ağırlığı */
const REGION_MAP: Record<Region, Partial<Record<Muscle, number>>> = {
  gogus: { chest: 1, shoulders: 0.3, triceps: 0.3 },
  sirt: { back: 1, traps: 0.5, biceps: 0.3, forearms: 0.2 },
  omuz: { shoulders: 1, traps: 0.3, triceps: 0.2 },
  biceps: { biceps: 1, forearms: 0.4 },
  triceps: { triceps: 1 },
  bacak: { quads: 1, hamstrings: 0.6, glutes: 0.4, calves: 0.3 },
  kalca: { glutes: 1, hamstrings: 0.4 },
  karin: { abs: 1 },
  kardiyo: { quads: 0.2, calves: 0.2 },
  tumvucut: { quads: 0.4, glutes: 0.4, shoulders: 0.3, back: 0.3, abs: 0.3, chest: 0.2 },
};

export function useMuscleLoad(workouts: WorkoutLog[], days = 7) {
  return useMemo(() => {
    const since = Date.now() - days * 864e5;
    const load: Partial<Record<Muscle, number>> = {};
    for (const w of workouts) {
      if (new Date(w.date).getTime() < since) continue;
      for (const e of w.entries) {
        const ex = exerciseById(e.exerciseId);
        if (!ex) continue;
        const map = REGION_MAP[ex.region];
        for (const [m, k] of Object.entries(map)) load[m as Muscle] = (load[m as Muscle] ?? 0) + e.sets.length * (k as number);
      }
    }
    return load;
  }, [workouts, days]);
}

/** 0 set → nötr, ~10+ set → tam lime */
function heat(v: number | undefined) {
  if (!v) return colors.surface3;
  const t = Math.min(1, v / 10);
  if (t < 0.34) return themeMode === 'dark' ? '#4A5A1C' : '#DDF3A8';
  if (t < 0.67) return themeMode === 'dark' ? '#86B024' : '#B6E85A';
  return colors.lime;
}

function Figure({ load, back }: { load: Partial<Record<Muscle, number>>; back?: boolean }) {
  const base = colors.surface2;
  const c = (m: Muscle) => heat(load[m]);
  return (
    <Svg width={120} height={240} viewBox="0 0 120 240">
      <G>
        {/* head + neck */}
        <Circle cx={60} cy={18} r={13} fill={base} />
        <Rect x={53} y={30} width={14} height={10} rx={4} fill={back ? c('traps') : base} />
        {/* shoulders */}
        <Ellipse cx={30} cy={50} rx={13} ry={11} fill={c('shoulders')} />
        <Ellipse cx={90} cy={50} rx={13} ry={11} fill={c('shoulders')} />
        {back ? (
          <>
            {/* traps + lats */}
            <Rect x={42} y={38} width={36} height={16} rx={6} fill={c('traps')} />
            <Rect x={40} y={56} width={18} height={40} rx={7} fill={c('back')} />
            <Rect x={62} y={56} width={18} height={40} rx={7} fill={c('back')} />
            {/* lower back */}
            <Rect x={46} y={98} width={28} height={14} rx={5} fill={c('back')} opacity={0.85} />
            {/* triceps */}
            <Rect x={17} y={62} width={14} height={34} rx={7} fill={c('triceps')} />
            <Rect x={89} y={62} width={14} height={34} rx={7} fill={c('triceps')} />
          </>
        ) : (
          <>
            {/* chest */}
            <Rect x={40} y={42} width={19} height={26} rx={8} fill={c('chest')} />
            <Rect x={61} y={42} width={19} height={26} rx={8} fill={c('chest')} />
            {/* abs */}
            {[0, 1, 2].map((r) => (
              <G key={r}>
                <Rect x={46} y={72 + r * 14} width={13} height={12} rx={4} fill={c('abs')} />
                <Rect x={61} y={72 + r * 14} width={13} height={12} rx={4} fill={c('abs')} />
              </G>
            ))}
            {/* biceps */}
            <Rect x={17} y={62} width={14} height={34} rx={7} fill={c('biceps')} />
            <Rect x={89} y={62} width={14} height={34} rx={7} fill={c('biceps')} />
          </>
        )}
        {/* forearms */}
        <Rect x={13} y={99} width={13} height={34} rx={6} fill={c('forearms')} />
        <Rect x={94} y={99} width={13} height={34} rx={6} fill={c('forearms')} />
        {/* hips / glutes */}
        {back ? (
          <>
            <Ellipse cx={50} cy={124} rx={12} ry={11} fill={c('glutes')} />
            <Ellipse cx={70} cy={124} rx={12} ry={11} fill={c('glutes')} />
          </>
        ) : (
          <Rect x={42} y={114} width={36} height={16} rx={7} fill={base} />
        )}
        {/* thighs */}
        <Rect x={39} y={136} width={19} height={50} rx={9} fill={back ? c('hamstrings') : c('quads')} />
        <Rect x={62} y={136} width={19} height={50} rx={9} fill={back ? c('hamstrings') : c('quads')} />
        {/* calves */}
        <Rect x={41} y={190} width={15} height={40} rx={7} fill={c('calves')} />
        <Rect x={64} y={190} width={15} height={40} rx={7} fill={c('calves')} />
      </G>
    </Svg>
  );
}

const NAMES: Record<Muscle, [string, string]> = {
  chest: ['Göğüs', 'Chest'],
  shoulders: ['Omuz', 'Shoulders'],
  biceps: ['Biceps', 'Biceps'],
  triceps: ['Triceps', 'Triceps'],
  forearms: ['Ön kol', 'Forearms'],
  abs: ['Karın', 'Abs'],
  back: ['Sırt', 'Back'],
  traps: ['Trapez', 'Traps'],
  glutes: ['Kalça', 'Glutes'],
  quads: ['Ön bacak', 'Quads'],
  hamstrings: ['Arka bacak', 'Hamstrings'],
  calves: ['Baldır', 'Calves'],
};

/** Haftalık etkili set aralıkları (büyük kaslar 10-20, küçükler 6-14) */
const RANGE: Record<Muscle, [number, number]> = {
  chest: [10, 20],
  back: [10, 20],
  quads: [10, 20],
  hamstrings: [8, 16],
  glutes: [8, 16],
  shoulders: [8, 18],
  biceps: [6, 14],
  triceps: [6, 14],
  forearms: [4, 10],
  abs: [6, 14],
  traps: [4, 12],
  calves: [6, 14],
};

function VolumeTable({ load }: { load: Partial<Record<Muscle, number>> }) {
  return (
    <View style={{ marginTop: 16, gap: 8 }}>
      {(Object.keys(NAMES) as Muscle[]).map((m) => {
        const v = load[m] ?? 0;
        const [lo, hi] = RANGE[m];
        const max = hi * 1.3;
        const status = v < lo ? 'low' : v > hi ? 'high' : 'ok';
        const col = status === 'ok' ? colors.lime : status === 'high' ? colors.coral : colors.amber;
        return (
          <View key={m}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontFamily: fonts.bodyMed, fontSize: 12, color: colors.text }}>{tx(NAMES[m][0], NAMES[m][1])}</Text>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: status === 'ok' ? colors.accentText : col }}>
                {v < 1 && v > 0 ? v.toFixed(1) : Math.round(v)} / {lo}-{hi}
              </Text>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surface3, overflow: 'hidden' }}>
              {/* hedef bandı */}
              <View style={{ position: 'absolute', left: `${(lo / max) * 100}%`, width: `${((hi - lo) / max) * 100}%`, top: 0, bottom: 0, backgroundColor: colors.line }} />
              <View style={{ width: `${Math.min(100, (v / max) * 100)}%`, height: '100%', borderRadius: 4, backgroundColor: col }} />
            </View>
          </View>
        );
      })}
      <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.faint, marginTop: 4 }}>
        {tx(
          'Son 7 gün. Gri bant önerilen haftalık set aralığı; bileşik hareketler yardımcı kaslara kısmi set sayar.',
          'Last 7 days. The grey band is the suggested weekly set range; compound lifts count partial sets for helper muscles.',
        )}
      </Text>
    </View>
  );
}

export function MuscleMap({ workouts }: { workouts: WorkoutLog[] }) {
  const load = useMuscleLoad(workouts);
  const [detail, setDetail] = useState(false);
  const top = (Object.entries(load) as [Muscle, number][]).sort((a, b) => b[1] - a[1]);
  const untouched = (Object.keys(NAMES) as Muscle[]).filter((m) => !load[m]);

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <Figure load={load} />
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: colors.muted, letterSpacing: 1.2 }}>{tx('ÖN', 'FRONT')}</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Figure load={load} back />
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: colors.muted, letterSpacing: 1.2 }}>{tx('ARKA', 'BACK')}</Text>
        </View>
      </View>
      {top.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14, justifyContent: 'center' }}>
          {top.slice(0, 6).map(([m, v]) => (
            <View key={m} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface2, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: heat(v) }} />
              <Text style={{ fontFamily: fonts.bodyMed, fontSize: 12, color: colors.text }}>
                {tx(NAMES[m][0], NAMES[m][1])} · {v < 1 ? v.toFixed(1) : Math.round(v)} set
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      {top.length && untouched.length ? (
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 10 }}>
          {tx('Bu hafta çalışmadığın:', 'Not trained this week:')} {untouched.map((m) => tx(NAMES[m][0], NAMES[m][1])).join(', ')}
        </Text>
      ) : null}
      {top.length ? (
        <Pressable onPress={() => setDetail((d) => !d)} style={{ alignSelf: 'center', marginTop: 12, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12, backgroundColor: colors.surface2 }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: colors.text }}>
            {detail ? tx('Gizle ▲', 'Hide ▲') : tx('Haftalık set hedefleri ▼', 'Weekly set targets ▼')}
          </Text>
        </Pressable>
      ) : null}
      {detail ? <VolumeTable load={load} /> : null}
      {!top.length ? (
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 12 }}>
          {tx('Antrenman yaptıkça çalışan kasların burada parlayacak.', 'Muscles you train will light up here.')}
        </Text>
      ) : null}
    </View>
  );
}
