import { normalize } from './addSearch.js';

const BASE = 'https://world.openfoodfacts.org';
const FIELDS = 'code,product_name,product_name_es,brands,nutriments';

// 8 a 14 dígitos = código de barras (EAN-8/UPC/EAN-13/GTIN-14). 1-5 dígitos siguen siendo kcal
export const parseBarcode = (q) => {
  const t = String(q ?? '').trim();
  return /^\d{8,14}$/.test(t) ? t : null;
};

// Producto OFF -> valores por 100 g; null si no hay kcal
export const parseOffProduct = (p) => {
  const n = p?.nutriments || {};
  let kcal = Number(n['energy-kcal_100g']);
  if (!(kcal > 0)) kcal = Number(n.energy_100g) / 4.184; // kJ -> kcal
  if (!(kcal > 0)) return null;
  const base = (p.product_name_es || p.product_name || '').trim() || 'Producto sin nombre';
  const brand = String(p.brands || '').split(',')[0].trim();
  return {
    id: p.code,
    name: brand ? `${base} · ${brand}` : base,
    calories: kcal,
    protein: Number(n.proteins_100g) || 0,
    carbs: Number(n.carbohydrates_100g) || 0,
    fats: Number(n.fat_100g) || 0,
  };
};

export const offKey = normalize;

async function getJson(url, signal) {
  let res;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    console.error('Error al buscar en Open Food Facts:', err);
    throw new Error('No se pudo buscar en Open Food Facts. Revisa tu conexión e inténtalo de nuevo.', { cause: err });
  }
  if (!res.ok) {
    throw new Error(
      res.status === 429
        ? 'Límite de búsquedas de Open Food Facts alcanzado. Espera un minuto e inténtalo de nuevo.'
        : 'No se pudo buscar en Open Food Facts. Inténtalo de nuevo.'
    );
  }
  return res.json();
}

export async function searchOff(q, signal) {
  const data = await getJson(
    `${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&json=1&page_size=10&lc=es&fields=${FIELDS}`,
    signal
  );
  return (data.products || []).map(parseOffProduct).filter(Boolean);
}

// null si no existe o no tiene kcal
export async function fetchOffProduct(code, signal) {
  // el escáner entrega rawValue sin validar: solo dígitos antes de armar la URL
  if (!/^\d{8,14}$/.test(String(code))) return null;
  const data = await getJson(`${BASE}/api/v2/product/${code}.json?fields=${FIELDS}`, signal);
  return data.status === 1 ? parseOffProduct(data.product) : null;
}

// Escaneo por cámara: Chrome Android sí, Safari iOS no
export const canScan = () => typeof window !== 'undefined' && 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia;
