import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { fmtDate, tx, WEEKDAYS_SHORT } from '../i18n';
import { workoutVolume } from '../lib/hooks';
import { todayKey, type WorkoutLog } from '../store/useStore';
import { colors, fonts } from '../theme';

const WEEKS = 26;
const CELL = 14;
const GAP = 3;

/** Son 6 ayın antrenmanlarını GitHub tarzı ısı haritası olarak gösterir */
export function ActivityCalendar({ workouts }: { workouts: WorkoutLog[] }) {
  const [w, setW] = useState(0);
  const { grid, max, months, total, activeDays, bestWeek } = useMemo(() => {
    const vol: Record<string, number> = {};
    for (const x of workouts) {
      const k = todayKey(new Date(x.date));
      vol[k] = (vol[k] ?? 0) + Math.max(1, workoutVolume(x.entries));
    }
    // Bu haftanın pazartesisinden geriye
    const today = new Date();
    const dow = (today.getDay() + 6) % 7;
    const start = new Date(today);
    start.setDate(today.getDate() - dow - (WEEKS - 1) * 7);
    const grid: { key: string; v: number; future: boolean }[][] = [];
    const months: { col: number; label: string }[] = [];
    let lastMonth = -1;
    let bestWeek = 0;
    for (let c = 0; c < WEEKS; c++) {
      const col: { key: string; v: number; future: boolean }[] = [];
      let wc = 0;
      for (let r = 0; r < 7; r++) {
        const d = new Date(start);
        d.setDate(start.getDate() + c * 7 + r);
        const k = todayKey(d);
        if (r === 0 && d.getMonth() !== lastMonth) {
          months.push({ col: c, label: fmtDate(d, { month: 'short' }) });
          lastMonth = d.getMonth();
        }
        if (vol[k]) wc++;
        col.push({ key: k, v: vol[k] ?? 0, future: d > today });
      }
      bestWeek = Math.max(bestWeek, wc);
      grid.push(col);
    }
    const vals = Object.values(vol);
    return {
      grid,
      months,
      max: Math.max(1, ...vals),
      total: workouts.length,
      activeDays: grid.flat().filter((x) => x.v > 0).length,
      bestWeek,
    };
  }, [workouts]);

  const shade = (v: number) => {
    if (!v) return colors.surface3;
    const t = v / max;
    return t > 0.66 ? colors.lime : t > 0.33 ? colors.lime + 'B0' : colors.lime + '66';
  };
  const days = WEEKDAYS_SHORT();
  const width = WEEKS * (CELL + GAP);

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentOffset={{ x: Math.max(0, width + 24 - w), y: 0 }}>
        <View>
          <View style={{ height: 16, marginLeft: 24 }}>
            {months.map((m) => (
              <Text key={m.col} style={{ position: 'absolute', left: m.col * (CELL + GAP), fontFamily: fonts.bodyBold, fontSize: 10, color: colors.muted }}>
                {m.label}
              </Text>
            ))}
          </View>
          <View style={{ flexDirection: 'row' }}>
            <View style={{ width: 24 }}>
              {days.map((d, i) => (
                <Text key={i} style={{ height: CELL, marginBottom: GAP, fontSize: 9, lineHeight: CELL, color: colors.faint, fontFamily: fonts.bodyBold }}>
                  {i % 2 === 0 ? d : ''}
                </Text>
              ))}
            </View>
            {grid.map((col, c) => (
              <View key={c} style={{ marginRight: GAP }}>
                {col.map((cell) => (
                  <View
                    key={cell.key}
                    style={{
                      width: CELL,
                      height: CELL,
                      marginBottom: GAP,
                      borderRadius: 4,
                      backgroundColor: cell.future ? 'transparent' : shade(cell.v),
                      borderWidth: cell.key === todayKey() ? 1.5 : 0,
                      borderColor: colors.text,
                    }}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={{ flexDirection: 'row', marginTop: 12, gap: 18 }}>
        {[
          [tx('Antrenman', 'Workouts'), total],
          [tx('Aktif gün (6 ay)', 'Active days (6 mo)'), activeDays],
          [tx('En iyi hafta', 'Best week'), `${bestWeek} ${tx('gün', bestWeek === 1 ? 'day' : 'days')}`],
        ].map(([l, v]) => (
          <View key={String(l)}>
            <Text style={{ fontFamily: fonts.display, fontSize: 18, color: colors.text }}>{v}</Text>
            <Text style={{ fontFamily: fonts.bodyMed, fontSize: 11, color: colors.muted }}>{l}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
