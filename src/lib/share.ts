import * as Linking from 'expo-linking';
import { Platform, Share } from 'react-native';
import { exerciseById } from '../data/exercises';
import { tx } from '../i18n';
import { uid, type Program } from '../store/useStore';

/** Paylaşılan programlar için kalıcı web adresi (uygulama yüklü değilse de açılır) */
const WEB_BASE = 'https://raamznkc1.github.io/forma-app';

type Packed = [string, string, [string, [string, number, string, number][]][]];

const toB64Url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64Url = (s: string) => {
  const b = s.replace(/-/g, '+').replace(/_/g, '/');
  return decodeURIComponent(escape(atob(b + '='.repeat((4 - (b.length % 4)) % 4))));
};

export function encodeProgram(p: Program): string {
  const packed: Packed = [p.name, p.color, p.days.map((d) => [d.name, d.exercises.map((e) => [e.exerciseId, e.sets, e.reps, e.restSec])])];
  return toB64Url(JSON.stringify(packed));
}

export function decodeProgram(code: string): Program | null {
  try {
    const [name, color, days] = JSON.parse(fromB64Url(code)) as Packed;
    if (typeof name !== 'string' || !Array.isArray(days)) return null;
    return {
      id: uid(),
      name: name.slice(0, 60),
      color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#C6FF2E',
      createdAt: new Date().toISOString(),
      days: days.slice(0, 7).map(([dn, ex]) => ({
        id: uid(),
        name: String(dn).slice(0, 40),
        exercises: (ex ?? [])
          .filter(([id]) => !!exerciseById(id))
          .slice(0, 15)
          .map(([exerciseId, sets, reps, restSec]) => ({
            exerciseId,
            sets: Math.max(1, Math.min(10, Number(sets) || 3)),
            reps: String(reps).slice(0, 12),
            restSec: Math.max(0, Math.min(600, Number(restSec) || 90)),
          })),
      })),
    };
  } catch {
    return null;
  }
}

export function programLink(p: Program) {
  const code = encodeProgram(p);
  return Platform.OS === 'web' ? `${WEB_BASE}/import?p=${code}` : Linking.createURL('/import', { queryParams: { p: code } });
}

export async function shareProgram(p: Program) {
  const url = programLink(p);
  const webUrl = `${WEB_BASE}/import?p=${encodeProgram(p)}`;
  const message = tx(`FORMA programım: ${p.name}\n${webUrl}`, `My FORMA program: ${p.name}\n${webUrl}`);
  if (Platform.OS === 'web') {
    const nav = navigator as Navigator & { share?: (d: { title: string; url: string }) => Promise<void> };
    if (nav.share) {
      await nav.share({ title: p.name, url }).catch(() => {});
      return 'shared';
    }
    await navigator.clipboard?.writeText(url);
    return 'copied';
  }
  await Share.share({ message });
  return 'shared';
}
