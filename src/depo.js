import { OYUNLAR } from './oyunlar.js';
export const BOS = { surum: 1, ayar: { sakin: false, buyuk: false }, sevilen: [], kayit: [] };
// Yedek dosyası dışarıdan gelir: tanınmayan alan atılır, bozuk dosya hiçbir şeyi değiştirmez.
export function temizle(v) {
  if (!v || typeof v !== 'object' || !Array.isArray(v.kayit)) throw new Error('Bu dosya bir Zihin Molası yedeği değil.');
  const kayit = v.kayit.filter((k) => k && Object.hasOwn(OYUNLAR, k.oyun) && /^\d{4}-\d\d-\d\d$/.test(k.gun) && [k.dogru, k.toplam, k.enUst].every(Number.isInteger) && k.dogru >= 0 && k.dogru <= k.toplam && k.enUst >= 1 && k.enUst <= 10).map(({ oyun, gun, dogru, toplam, enUst, sakin }) => ({ oyun, gun, dogru, toplam, enUst, sakin: !!sakin }));
  return { surum: 1, ayar: { sakin: !!v.ayar?.sakin, buyuk: !!v.ayar?.buyuk }, sevilen: Array.isArray(v.sevilen) ? [...new Set(v.sevilen.filter((x) => Object.hasOwn(OYUNLAR, x)))] : [], kayit };
}
export function oku() { try { return temizle(JSON.parse(localStorage.getItem('zihin-molasi'))); } catch { return structuredClone(BOS); } }
export function yaz(d) { try { localStorage.setItem('zihin-molasi', JSON.stringify(d)); return true; } catch { return false; } }
export const gun = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
// Yeni tur, son turun en üst basamağının iki altından başlar.
export const baslangic = (kayit, oyun) => { const s = kayit.filter((k) => k.oyun === oyun).at(-1); return s ? Math.max(1, s.enUst - 2) : 1; };
