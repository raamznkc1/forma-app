/**
 * Open Food Facts — açık, ücretsiz ürün veritabanı (paketli gıdalar, barkod).
 * https://openfoodfacts.github.io/openfoodfacts-server/api/
 */
import type { Food } from '../data/foods';

const FIELDS = 'code,product_name,product_name_tr,brands,nutriments,serving_quantity,serving_size';

interface OffProduct {
  code?: string;
  product_name?: string;
  product_name_tr?: string;
  brands?: string | string[];
  serving_quantity?: number | string;
  serving_size?: string;
  nutriments?: Record<string, number | string | undefined>;
}

const num = (v: unknown) => {
  const n = typeof v === 'string' ? parseFloat(v) : typeof v === 'number' ? v : NaN;
  return isFinite(n) ? n : 0;
};

export function offToFood(p: OffProduct): Food | null {
  const nm = p.nutriments ?? {};
  const name = (p.product_name_tr || p.product_name || '').trim();
  if (!name || !p.code) return null;
  let kcal = num(nm['energy-kcal_100g']);
  if (!kcal && nm['energy_100g']) kcal = num(nm['energy_100g']) / 4.184;
  const protein = num(nm['proteins_100g']);
  const carbs = num(nm['carbohydrates_100g']);
  const fat = num(nm['fat_100g']);
  if (!kcal && !protein && !carbs && !fat) return null;
  const rawBrand = Array.isArray(p.brands) ? p.brands[0] : p.brands?.split(',')[0];
  const brand = rawBrand?.replace(/^[a-z]{2}:/, '').trim();
  const sq = num(p.serving_quantity);
  return {
    id: 'off-' + p.code,
    name: brand ? `${name} · ${brand}` : name,
    category: 'atistirmalik',
    kcal: Math.round(kcal),
    protein: Math.round(protein * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    serving: sq > 0 ? { label: p.serving_size || `${sq} g`, grams: sq } : { label: '100 g', grams: 100 },
  };
}

export async function searchOff(query: string, signal?: AbortSignal): Promise<Food[]> {
  const url = `https://search.openfoodfacts.org/search?page_size=30&fields=${FIELDS}&q=${encodeURIComponent(query)}`;
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error('OFF ' + r.status);
  const j = await r.json();
  return ((j.hits ?? j.products ?? []) as OffProduct[]).map(offToFood).filter(Boolean) as Food[];
}

export async function lookupBarcode(code: string): Promise<Food | null> {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`);
  if (!r.ok) return null;
  const j = await r.json();
  if (j.status !== 1 || !j.product) return null;
  return offToFood({ ...j.product, code });
}
