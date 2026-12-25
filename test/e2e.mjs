// Beş oyunu gerçek tarayıcıda, ekranda yazandan cevabı bularak oynar.
import { chromium } from 'playwright'; import assert from 'node:assert/strict'; import { readFile, mkdir } from 'node:fs/promises'; import { sunucu } from './sunucu.mjs';
await new Promise((r) => sunucu.listen(0, '127.0.0.1', r)); await mkdir('ekranlar', { recursive: true }); const adres = `http://127.0.0.1:${sunucu.address().port}/`;
const t = await chromium.launch({ executablePath: process.env.CHROME || undefined }), b = await t.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2, locale: 'tr-TR', acceptDownloads: true }), p = await b.newPage(), hata = []; p.on('pageerror', (h) => hata.push(h.message));
const cek = (ad) => p.screenshot({ path: `ekranlar/${ad}.png` }), hesap = (x) => { const [a, i, c] = x.split(' '); return i === '+' ? +a + +c : i === '−' ? a - c : a * c; }; let sekiller = [];
async function coz(id) { const soru = await p.innerText('.soru'); let c;
  if (id === 'yol') { await p.waitForSelector('.izgara button:not([disabled])'); for (const i of (await p.getAttribute('.izgara', 'data-dizi')).split(',')) await p.click(`.izgara button >> nth=${i}`); return; }
  if (id === 'ok') { const ok = (await p.getAttribute('.kart svg', 'aria-label')).slice(4), soz = await p.innerText('.kart b'); return p.click(`.secenek >> text="${/Söz/.test(soru) ? soz : ok}"`); }
  if (id === 'kural') { const s = +(await p.innerText('.raf b')); c = /Tek mi/.test(soru) ? (s % 2 ? 'tek' : 'cift') : s > parseInt(soru) ? 'buyuk' : 'kucuk'; }
  if (id === 'geri') { const s = await p.getAttribute('.kart svg', 'aria-label'), g = /İki/.test(soru) ? 2 : 1; c = /aklında/.test(soru) ? 'tamam' : sekiller.at(-g) === s ? 'ayni' : 'farkli'; sekiller.push(s); }
  if (id === 'kiyas') { const f = hesap(await p.innerText('[data-cevap=sol]')) - hesap(await p.innerText('[data-cevap=sag]')); c = f > 0 ? 'sol' : f < 0 ? 'sag' : 'esit'; }
  await p.click(`[data-cevap=${c}]`); }
await p.goto(adres); await cek('1-oyunlar'); assert.equal(await p.locator('.oyunlar li').count(), 5); await p.check('[data-ayar=sakin]');
for (const id of ['yol', 'ok', 'kural', 'geri', 'kiyas']) { sekiller = []; await p.click(`[data-oyun=${id}] .oyun`); await p.click('[data-cy=basla]'); let n = 0;
  while (!(await p.locator('text=Mola bitti').count())) { const once = await p.innerText('.sayac'); if (n === 2 && id !== 'yol') await cek('oyun-' + id); if (n === 2 && id === 'yol') { await p.waitForSelector('.izgara .yan'); await cek('oyun-yol'); } await coz(id); await p.waitForFunction(() => !document.querySelector('.donut') || !document.querySelector('.donut').textContent); await p.waitForTimeout(30); assert.ok(++n < 40, once); }
  assert.match(await p.innerText('.sonuc'), /12 sorunun 12 tanesi doğru/, id); await p.click('text=Oyunlara dön'); }
// yanlış cevap doğruyu gösterir, yarıda bırakma kaydedilir
await p.click('[data-oyun=kural] .oyun'); await p.click('[data-cy=dene]'); assert.match(await p.innerText('.ust'), /kaydedilmez/); await p.click('.ust .geri'); await p.click('[data-cy=basla]');
{ const s = +(await p.innerText('.raf b')), q = await p.innerText('.soru'); await p.click(`[data-cevap=${/Tek mi/.test(q) ? (s % 2 ? 'cift' : 'tek') : s > parseInt(q) ? 'kucuk' : 'buyuk'}]`); assert.match(await p.innerText('.donut'), /Doğrusu/); await cek('yanlis'); await p.waitForTimeout(1200); await p.click('text=Bitir'); assert.match(await p.innerText('.sonuc'), /1 sorunun 0/); await p.click('text=Oyunlara dön'); }
// saatli tur kendiliğinden biter
await p.goto(adres + '?sure=2'); await p.uncheck('[data-ayar=sakin]'); await p.click('[data-oyun=ok] .oyun'); await p.click('[data-cy=basla]'); await p.waitForSelector('text=Kayıt yok', { timeout: 6000 }); await p.click('text=Oyunlara dön');
// yıldızla, sırayla oyna, ilerleme, yedek
await p.click('[data-oyun=geri] .yildiz'); await p.click('[data-oyun=kiyas] .yildiz'); await p.waitForSelector('[data-cy=sirayla]'); await p.click('text=İlerlemem'); assert.equal(await p.locator('.cubuk').count(), 5); await cek('ilerleme');
const [dos] = await Promise.all([p.waitForEvent('download'), p.click('text=Yedeği indir')]), yol = await dos.path(); assert.equal(JSON.parse(await readFile(yol, 'utf8')).kayit.length, 6);
await p.evaluate(() => localStorage.clear()); await p.reload(); await p.click('text=İlerlemem'); assert.equal(await p.locator('.cubuk').count(), 0); await p.setInputFiles('#yedek', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await p.waitForSelector('text=yedeği değil'); await p.setInputFiles('#yedek', yol); await p.waitForSelector('.cubuk'); assert.equal(await p.locator('.cubuk').count(), 5);
// internetsiz
await p.goto(adres); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await b.setOffline(true); await p.reload(); assert.equal(await p.locator('.oyunlar li').count(), 5); await b.setOffline(false);
// büyük yazı, dar ekran
await p.check('[data-ayar=buyuk]'); await p.setViewportSize({ width: 320, height: 640 }); assert.ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 320); await cek('buyuk-yazi');
assert.deepEqual(hata, []); await t.close(); sunucu.close(); console.log('e2e geçti');
