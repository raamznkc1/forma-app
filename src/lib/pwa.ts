import Constants from 'expo-constants';
import { Platform } from 'react-native';

let done = false;

/** Web'de manifest ve iOS ana ekran etiketlerini ekler; uygulama "Ana ekrana ekle" ile kurulabilir */
export function setupPwa() {
  if (Platform.OS !== 'web' || done || typeof document === 'undefined') return;
  done = true;
  const base = ((Constants.expoConfig?.experiments as { baseUrl?: string } | undefined)?.baseUrl ?? '').replace(/\/$/, '');
  const add = (tag: string, attrs: Record<string, string>) => {
    const sel = `${tag}[${attrs.rel ? `rel="${attrs.rel}"` : `name="${attrs.name}"`}]`;
    if (document.head.querySelector(sel)) return;
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.head.appendChild(el);
  };
  add('link', { rel: 'manifest', href: `${base}/manifest.json` });
  add('link', { rel: 'apple-touch-icon', href: `${base}/apple-touch-icon.png` });
  add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' });
  add('meta', { name: 'apple-mobile-web-app-title', content: 'FORMA' });
}
