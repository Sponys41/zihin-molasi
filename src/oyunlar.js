// Saf oyun mantığı: ekran, saat ve depolama bilmez. Rastgelelik dışarıdan verilir, bu yüzden testte tekrarlanabilir.
export const rastgele = (tohum) => () => { tohum = (tohum + 0x6d2b79f5) | 0; let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tam = (r, a, b) => a + Math.floor(r() * (b - a + 1)), sec = (r, l) => l[Math.floor(r() * l.length)];
export const EN_UST = 10;
export const YONLER = { yukari: 'Yukarı', sol: 'Sol', sag: 'Sağ', asagi: 'Aşağı' };
export const SEKILLER = { daire: 'Daire', kare: 'Kare', ucgen: 'Üçgen', yildiz: 'Yıldız', arti: 'Artı', damla: 'Damla' };

function islem(r, sv) {
  const enb = 4 + sv * 3, a = tam(r, 2, enb), b = tam(r, 2, enb);
  if (sv >= 6 && r() < 0.4) { const x = tam(r, 2, sv), y = tam(r, 2, 9); return { yazi: `${x} × ${y}`, deger: x * y }; }
  if (sv >= 3 && r() < 0.5) return { yazi: `${a + b} − ${b}`, deger: a };
  return { yazi: `${a} + ${b}`, deger: a + b };
}

export const OYUNLAR = {
  yol: { ad: 'Işık Yolu', beceri: 'Kısa süreli bellek', kural: 'Yanan kareleri izle, sonra aynı sırayla bas.',
    uret(r, sv) { const dizi = []; while (dizi.length < 2 + Math.ceil(sv * 0.7)) { const k = tam(r, 0, 8); if (k !== dizi.at(-1)) dizi.push(k); } return { tip: 'izgara', dizi, dogru: dizi.join(',') }; } },
  ok: { ad: 'Ok mu, Söz mü', beceri: 'Dikkat', kural: 'Üstte ne soruluyorsa ona göre cevapla: okun yönü mü, yazan söz mü?',
    uret(r, sv) { const y = Object.keys(YONLER), ok = sec(r, y), soz = r() < 0.25 + sv * 0.06 ? sec(r, y.filter((x) => x !== ok)) : ok, sorulan = sv >= 3 && r() < 0.5 ? 'soz' : 'ok'; return { tip: 'ok', ok, soz, sorulan, secenek: y, dogru: sorulan === 'ok' ? ok : soz }; } },
  kural: { ad: 'İki Kural', beceri: 'Geçiş yapma', kural: 'Sayı üstteyse tek mi çift mi, alttaysa sınırdan büyük mü küçük mü?',
    uret(r, sv, once = []) { const buyuk = sv >= 5, sinir = buyuk ? 50 : 5; let sayi; do sayi = tam(r, 1, buyuk ? 99 : 9); while (sayi === sinir); const son = once.at(-1)?.yer, yer = son && r() >= 0.2 + sv * 0.05 ? son : son ? (son === 'ust' ? 'alt' : 'ust') : sec(r, ['ust', 'alt']); return { tip: 'kural', sayi, sinir, yer, secenek: yer === 'ust' ? ['tek', 'cift'] : ['kucuk', 'buyuk'], dogru: yer === 'ust' ? (sayi % 2 ? 'tek' : 'cift') : sayi > sinir ? 'buyuk' : 'kucuk' }; } },
  geri: { ad: 'Az Önce', beceri: 'Çalışma belleği', kural: 'Bu şekil, belirtilen kadar önceki şekille aynı mı?',
    uret(r, sv, once = []) { const geri = sv >= 5 ? 2 : 1, l = Object.keys(SEKILLER), hedef = once.at(-geri)?.sekil; if (!hedef || once.at(-1)?.geri !== geri && once.length < geri) return { tip: 'sekil', sekil: sec(r, l), geri, isinma: true, secenek: ['tamam'], dogru: 'tamam' }; const ayni = r() < 0.45, sekil = ayni ? hedef : sec(r, l.filter((x) => x !== hedef)); return { tip: 'sekil', sekil, geri, secenek: ['ayni', 'farkli'], dogru: ayni ? 'ayni' : 'farkli' }; } },
  kiyas: { ad: 'Hangisi Büyük', beceri: 'Zihinden hesap', kural: 'İki işlemi hesapla, sonucu büyük olanı seç.',
    uret(r, sv) { const sol = islem(r, sv); let sag; do sag = islem(r, sv); while (sag.yazi === sol.yazi); return { tip: 'kiyas', sol, sag, secenek: ['sol', 'esit', 'sag'], dogru: sol.deger > sag.deger ? 'sol' : sol.deger < sag.deger ? 'sag' : 'esit' }; } },
};

// Art arda iki doğru bir basamak yükseltir, bir yanlış bir basamak indirir.
export const yeniTur = (seviye = 1) => ({ seviye, seri: 0, dogru: 0, toplam: 0, enUst: seviye, gecmis: [] });
export function cevapla(tur, soru, cevap) {
  if (soru.isinma) return { tur: { ...tur, gecmis: [...tur.gecmis, soru].slice(-3) }, dogruMu: null };
  const dogruMu = cevap === soru.dogru; let { seviye, seri } = tur; seri = dogruMu ? seri + 1 : 0;
  if (!dogruMu) seviye = Math.max(1, seviye - 1); else if (seri === 2) { seviye = Math.min(EN_UST, seviye + 1); seri = 0; }
  return { dogruMu, tur: { seviye, seri, dogru: tur.dogru + dogruMu, toplam: tur.toplam + 1, enUst: Math.max(tur.enUst, seviye), gecmis: [...tur.gecmis, soru].slice(-3) } };
}
