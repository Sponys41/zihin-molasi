import { OYUNLAR, YONLER, SEKILLER, rastgele, yeniTur, cevapla } from './oyunlar.js';
import { oku, yaz, temizle, gun, baslangic } from './depo.js';
const kok = document.getElementById('kok'), SURE = Number(new URLSearchParams(location.search).get('sure')) || 45, SORU = 12;
let d = oku(), saat = null, sira = [];
const el = (t, o = {}, ...c) => { const { sinif, veri, aria, ...k } = o, e = Object.assign(document.createElement(t), k); if (sinif) e.className = sinif; Object.assign(e.dataset, veri); for (const [a, v] of Object.entries(aria ?? {})) e.setAttribute('aria-' + a, v); e.append(...c.filter((x) => x !== false && x != null)); return e; };
const dugme = (yazi, onclick, sinif = '', o = {}) => el('button', { type: 'button', textContent: yazi, onclick, sinif, ...o });
const AD = { ...YONLER, tek: 'Tek', cift: 'Çift', kucuk: 'Küçük', buyuk: 'Büyük', ayni: 'Aynı', farkli: 'Farklı', tamam: 'Gördüm', esit: 'Eşit' };
const NS = 'http://www.w3.org/2000/svg', CIZ = { daire: 'M50 12a38 38 0 1 0 .1 0z', kare: 'M16 16h68v68H16z', ucgen: 'M50 12 90 84H10z', yildiz: 'm50 8 12 29 31 2-24 20 8 31-27-17-27 17 8-31L7 39l31-2z', arti: 'M36 10h28v26h26v28H64v26H36V64H10V36h26z', damla: 'M50 8c18 26 30 38 30 54a30 30 0 0 1-60 0C20 46 32 34 50 8z', ok: 'M50 8 86 46H64v46H36V46H14z' };
const ciz = (ad, etiket, don = 0) => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', etiket); p.setAttribute('d', CIZ[ad]); if (don) p.setAttribute('transform', `rotate(${don} 50 50)`); s.append(p); return s; };
const kaydet = () => yaz(d), dur = () => { clearInterval(saat); saat = null; }, bekle = (ms) => new Promise((r) => setTimeout(r, ms));
let ekranNo = 0;
function ekran(...c) { dur(); ekranNo++; document.documentElement.classList.toggle('buyuk', d.ayar.buyuk); kok.replaceChildren(...c.filter(Boolean)); scrollTo(0, 0); kok.querySelector('h1')?.focus(); return ekranNo; }
const baslik = (t) => el('h1', { textContent: t, tabIndex: -1 });

function ana() {
  sira = []; const ids = Object.keys(OYUNLAR).sort((a, b) => d.sevilen.includes(b) - d.sevilen.includes(a));
  const ayar = (k, ad, not) => el('label', { sinif: 'ayar' }, el('input', { type: 'checkbox', checked: d.ayar[k], veri: { ayar: k }, onchange() { d.ayar[k] = this.checked; kaydet(); document.documentElement.classList.toggle('buyuk', d.ayar.buyuk); } }), el('span', {}, el('b', { textContent: ad }), not));
  ekran(el('header', {}, baslik('Zihin Molası'), el('p', { textContent: 'Beş kısa oyun. Hepsi açık, hesap yok, istediğini istediğin kadar oyna.' })),
    d.sevilen.length > 1 && dugme(`Yıldızladığın ${d.sevilen.length} oyunu sırayla oyna`, () => { sira = [...d.sevilen]; tanit(sira.shift()); }, 'ana genis', { veri: { cy: 'sirayla' } }),
    el('ul', { sinif: 'oyunlar' }, ...ids.map((id) => { const o = OYUNLAR[id], s = d.sevilen.includes(id), k = d.kayit.filter((x) => x.oyun === id);
      return el('li', { veri: { oyun: id } }, el('button', { type: 'button', sinif: 'oyun', onclick: () => tanit(id) }, el('b', { textContent: o.ad }), el('span', { textContent: k.length ? `${o.beceri}. En yüksek basamağın ${Math.max(...k.map((x) => x.enUst))}` : o.beceri })), dugme(s ? '★' : '☆', () => { d.sevilen = s ? d.sevilen.filter((x) => x !== id) : [...d.sevilen, id]; kaydet(); ana(); }, 'yildiz', { aria: { label: `${o.ad} oyununu yıldızla`, pressed: s } })); })),
    el('section', {}, el('h2', { textContent: 'Rahatına göre' }), ayar('sakin', 'Sakin mod', `Saat yok, ${SORU} soru var.`), ayar('buyuk', 'Büyük yazı', 'Yazılar ve düğmeler büyür.')),
    el('nav', { sinif: 'alt' }, dugme('İlerlemem', ilerleme, 'cizgi'), dugme('Hakkında', hakkinda, 'cizgi')));
}

function tanit(id) { const o = OYUNLAR[id]; ekran(dugme('Oyunlara dön', ana, 'geri'), baslik(o.ad), el('p', { sinif: 'kural', textContent: o.kural }), el('p', { textContent: d.ayar.sakin ? `Sakin mod açık: ${SORU} soru, saat yok.` : `${SURE} saniye sürer. Saat istemiyorsan Sakin modu aç.` }), dugme('Önce dene', () => oyna(id, true), 'cizgi', { veri: { cy: 'dene' } }), dugme('Başla', () => oyna(id), 'ana', { veri: { cy: 'basla' } })); }

function oyna(id, deneme = false) {
  const o = OYUNLAR[id], r = rastgele(crypto.getRandomValues(new Uint32Array(1))[0]), sakin = d.ayar.sakin || deneme, sinir = deneme ? 3 : SORU;
  let tur = yeniTur(deneme ? 1 : baslangic(d.kayit, id)), kalan = SURE, kilit = false;
  const sayac = el('span', { sinif: 'sayac', role: 'timer' }), bas = el('span'), sahne = el('div', { sinif: 'sahne' }), geri = el('p', { sinif: 'donut', role: 'status' });
  const no = ekran(el('div', { sinif: 'ust' }, dugme('Bitir', () => (deneme ? tanit(id) : son(id, tur, sakin)), 'geri'), bas, sayac), el('h1', { textContent: o.ad, tabIndex: -1, sinif: 'kucuk' }), sahne, geri);
  const yazUst = () => { bas.textContent = deneme ? 'Deneme, kaydedilmez' : `Basamak ${tur.seviye}`; sayac.textContent = sakin ? `${Math.min(tur.toplam + 1, sinir)} / ${sinir}` : `${kalan} sn`; };
  async function yanit(soru, c) { if (kilit || no !== ekranNo) return; kilit = true; const s = cevapla(tur, soru, c); tur = s.tur; if (deneme) tur.seviye = 1;
    if (s.dogruMu !== null) { geri.textContent = s.dogruMu ? '✓ Doğru' : `✗ Doğrusu: ${soru.tip === 'izgara' ? 'sıra farklıydı' : soru.tip === 'kiyas' && soru.dogru !== 'esit' ? soru[soru.dogru].yazi : AD[soru.dogru]}`; geri.className = 'donut ' + (s.dogruMu ? 'iyi' : 'kotu'); await bekle(s.dogruMu ? 350 : 1100); }
    if (no !== ekranNo) return; geri.textContent = ''; geri.className = 'donut'; kilit = false; if ((sakin && tur.toplam >= sinir) || (!sakin && kalan <= 0)) return deneme ? tanit(id) : son(id, tur, sakin); sor(); }
  async function sor() { yazUst(); const soru = o.uret(r, tur.seviye, tur.gecmis);
    const secenek = () => el('div', { sinif: 'secenek n' + soru.secenek.length }, ...soru.secenek.map((x) => dugme(soru.tip === 'kiyas' && x !== 'esit' ? soru[x].yazi : AD[x], () => yanit(soru, x), '', { veri: { cevap: x } })));
    if (soru.tip === 'izgara') { const secilen = [], h = [...Array(9)].map((_, i) => el('button', { type: 'button', aria: { label: `Kare ${i + 1}` }, disabled: true, onclick() { if (kilit) return; secilen.push(i); this.classList.add('yan'); setTimeout(() => this.classList.remove('yan'), 180); if (secilen[secilen.length - 1] !== soru.dizi[secilen.length - 1] || secilen.length === soru.dizi.length) yanit(soru, secilen.join(',')); } }));
      const not = el('p', { sinif: 'soru', textContent: 'İzle' }); sahne.replaceChildren(not, el('div', { sinif: 'izgara', veri: { dizi: soru.dogru } }, ...h)); await bekle(450);
      for (const [n, i] of soru.dizi.entries()) { if (no !== ekranNo) return; h[i].classList.add('yan'); h[i].textContent = n + 1; await bekle(sakin ? 750 : 480); h[i].classList.remove('yan'); h[i].textContent = ''; await bekle(140); }
      if (no !== ekranNo) return; not.textContent = 'Sıra sende'; h.forEach((x) => { x.disabled = false; }); return; }
    const ic = { ok: () => [el('p', { sinif: 'soru', textContent: soru.sorulan === 'ok' ? 'Ok nereyi gösteriyor?' : 'Söz ne diyor?' }), el('div', { sinif: 'kart' }, ciz('ok', `Ok: ${YONLER[soru.ok]}`, { yukari: 0, sag: 90, asagi: 180, sol: 270 }[soru.ok]), el('b', { textContent: YONLER[soru.soz] }))],
      kural: () => [el('p', { sinif: 'soru', textContent: soru.yer === 'ust' ? 'Tek mi, çift mi?' : `${soru.sinir} sayısından büyük mü, küçük mü?` }), el('div', { sinif: 'raf ' + soru.yer }, el('b', { textContent: soru.sayi }))],
      sekil: () => [el('p', { sinif: 'soru', textContent: soru.isinma ? 'Bu şekli aklında tut' : `${soru.geri === 1 ? 'Bir' : 'İki'} önceki şekille aynı mı?` }), el('div', { sinif: 'kart' }, ciz(soru.sekil, SEKILLER[soru.sekil]))],
      kiyas: () => [el('p', { sinif: 'soru', textContent: 'Hangisi büyük?' })] }[soru.tip]();
    sahne.replaceChildren(...ic, secenek()); }
  if (!sakin) saat = setInterval(() => { kalan--; yazUst(); if (kalan <= 0) { dur(); if (!kilit) son(id, tur, sakin); } }, 1000);
  sor();
}

function son(id, tur, sakin) {
  if (tur.toplam) { d.kayit.push({ oyun: id, gun: gun(), dogru: tur.dogru, toplam: tur.toplam, enUst: tur.enUst, sakin }); kaydet(); }
  ekran(baslik(tur.toplam ? 'Mola bitti' : 'Kayıt yok'), el('p', { sinif: 'sonuc', textContent: tur.toplam ? `${tur.toplam} sorunun ${tur.dogru} tanesi doğru. En yüksek basamağın ${tur.enUst}.` : 'Hiç soru cevaplamadın, bu tur kaydedilmedi.' }),
    sira.length ? dugme(`Sıradaki: ${OYUNLAR[sira[0]].ad}`, () => tanit(sira.shift()), 'ana') : dugme('Bir daha', () => oyna(id), 'ana'), dugme('Oyunlara dön', ana, 'cizgi'));
}

function ilerleme() {
  const mesaj = el('p', { role: 'status' }), dosya = el('input', { type: 'file', accept: 'application/json', id: 'yedek', async onchange() { try { d = temizle(JSON.parse(await this.files[0].text())); kaydet(); ilerleme(); } catch (h) { mesaj.textContent = h instanceof SyntaxError ? 'Dosya okunamadı.' : h.message; } } });
  ekran(dugme('Oyunlara dön', ana, 'geri'), baslik('İlerlemem'), el('p', { textContent: 'Çubuklar son 10 turda çıktığın en yüksek basamağı gösterir (1 ile 10 arası). Zekâ puanı değildir, başkalarıyla kıyaslanmaz.' }),
    ...Object.entries(OYUNLAR).map(([id, o]) => { const k = d.kayit.filter((x) => x.oyun === id).slice(-10); return el('section', {}, el('h2', { textContent: o.ad }), k.length ? el('div', { sinif: 'cubuk', role: 'img', aria: { label: `Son basamaklar: ${k.map((x) => x.enUst).join(', ')}` } }, ...k.map((x) => { const c = el('i', { textContent: x.enUst, title: `${x.gun}: ${x.dogru}/${x.toplam}` }); c.style.height = 18 + x.enUst * 7 + 'px'; return c; })) : el('p', { textContent: 'Henüz oynamadın.' })); }),
    el('section', {}, el('h2', { textContent: 'Yedek' }), el('p', { textContent: 'Kayıtlar yalnızca bu tarayıcıda durur. Telefon değiştireceksen dosyayı indir, yeni telefonda geri yükle.' }), dugme('Yedeği indir', () => { const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' })), download: 'zihin-molasi-yedek.json' }); a.click(); }, 'cizgi'), el('label', { htmlFor: 'yedek', sinif: 'yukle', textContent: 'Yedekten geri yükle' }), dosya, mesaj));
}
function hakkinda() { ekran(dugme('Oyunlara dön', ana, 'geri'), baslik('Hakkında'), el('p', { textContent: 'Bu oyunlar eğlenceli bir mola içindir. Oynadıkça bu oyunlarda iyileşirsin. Belleğini, zekânı veya günlük hayatını geliştirdiğini iddia etmiyoruz. Tıbbi bir araç değildir.' }), el('p', { textContent: 'Hesap, reklam, bildirim ve ödeme yok. Verin bu cihazdan çıkmaz. İlk açılıştan sonra internetsiz de çalışır.' }), el('p', { textContent: 'Emre Işıkveren, 251478114. YZM301 Ödev 2.' })); }
ana();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
