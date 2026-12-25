# Zihin Molası

Beş kısa zihin oyunu. Hepsi açık; hesap, reklam ve ödeme yok. YZM301 Ödev 2 (Lumosity), Emre Işıkveren, 251478114.

- **Canlı link:** https://sponys41.github.io/zihin-molasi/
- **Kaynak veri:** [seyyah/challenge1](https://github.com/seyyah/challenge1), 49.703 Lumosity mağaza yorumu

| Oyunlar | Bir oyun | İlerleme |
|---|---|---|
| ![Oyun listesi](ekranlar/1-oyunlar.png) | ![Ok mu, Söz mü](ekranlar/oyun-ok.png) | ![İlerleme](ekranlar/ilerleme.png) |

## Ödevi nasıl yorumladım

Ödev yalnızca yorum dosyasının linkini veriyor, yazılı bir yönerge yok. Ben şöyle yorumladım: **yorumları incele, kullanıcıların derdini bul, onu çözen kendi uygulamanı yap.** Lumosity'nin oyunları, adları ve görselleri kopyalanmadı.

## Yorumlar ne diyor?

49.703 yorumun 8.727'si 1-3 yıldızlı (Haziran 2014 - Eylül 2026). Aşağıdaki sayılar bu düşük puanlı yorumlardan.

| Şikâyet | Yorum | Zihin Molası'ndaki karşılığı |
|---|---|---|
| Ücret ve abonelik | 3.182 | Ödeme yok, bütün oyunlar açık |
| Ücretsiz oyun az, tekrar ediyor | 952 | Günlük sınır yok |
| Çökme, donma, giriş yapamama | 698 | Giriş ekranı yok |
| Bildirim, reklam, e-posta | 480 | Üçü de yok |
| İlerleme ve istatistik | 179 | İlerleme dosyayla yeni telefona taşınır |
| İnternet gerekiyor | 155 | İlk açılıştan sonra internetsiz çalışır |
| Talimat anlaşılmıyor | 139 | Tek cümlelik kural ve kaydedilmeyen deneme turu |
| Küçük yazı, renk, okunurluk | 59 | Büyük yazı seçeneği; hiçbir oyun renk ayırt ettirmez |
| Oyunu seçememe | 53 | Oyunları sen seçer, yıldızlayıp sırayla oynarsın |
| Süre baskısı | 10 | Sakin mod: saat yok, 12 soru |

Küçük sayılı iki şikâyeti de önemli buldum, çünkü bunları yazanlar oyunu hiç oynayamıyor: renk körlüğü ve süre baskısı.

**Sayılar yaklaşıktır.** İngilizce anahtar kelimelerle sayıldı, bir yorum birden çok başlığa girebilir. Diğer dillerdeki yorumlar kaçar, bazı eşleşmeler de yanlıştır (örneğin girişle ilgili "email" sözü bildirim başlığına da düşer). Yeniden üretmek için: `python analiz/analiz.py lumosity-feedbacks.md`

## Oyunlar

| Oyun | Ne yapılır | Zorlaşınca |
|---|---|---|
| Işık Yolu | Yanan kareleri aynı sırayla tekrarla | Yol uzar |
| Ok mu, Söz mü | Okun yönünü veya yazan sözü seç | İkisi daha sık çelişir, soru değişir |
| İki Kural | Yerine göre tek/çift veya büyük/küçük | Kural sık değişir, sayılar büyür |
| Az Önce | Şekil öncekiyle aynı mı? | İki öncesine bakılır |
| Hangisi Büyük | İki işlemi karşılaştır | Sayılar büyür, çarpma gelir |

İki doğru bir basamak yükseltir, bir yanlış bir basamak indirir. Yeni tur, son turun iki basamak altından başlar.

## Bilerek yapmadıklarım

- **"Zekânı geliştirir" demedim.** Lumosity 2016'da ABD'de bu tür kanıtlanmamış iddialar yüzünden 2 milyon dolar ödemeyi kabul etti ([FTC](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)). Uygulama yalnızca oyunlarda çıktığın basamağı gösterir.
- **Seri ve hatırlatma bildirimi yok.** Mola, görev olmamalı.
- **Sıralama tablosu yok.** Hesap ve veri toplama gerektirirdi.

## Çalıştırma ve testler

```bash
npm start      # http://localhost:4230, bağımlılık yok
npm test       # 12 birim test
npm install && npx playwright install chromium && npm run e2e
```

- **Doğru cevap denetimi:** 10 basamakta 5 oyundan 15.000 soru üretilir. Hesap sorularının cevabı testte ayrıca hesaplanıp karşılaştırılır.
- **Uçtan uca:** beş oyun ekranda yazana bakılarak baştan sona oynanır. Yanlış cevap, süre bitişi, yedekleme, bozuk dosya, internetsiz açılış ve 320 px ekran da denenir.

## Bilinen sınırlar

- Gerçek kullanıcılarla denenmedi. Zorluk artışı tahminle ayarlandı.
- Işık Yolu ekran okuyucuyla oynanamaz.
- Kayıtlar tarayıcı verisi silinirse gider, bu yüzden yedek düğmesi var.

## Yapay zekâ beyanı

Yorum analizi, tasarım, kod, testler ve bu belge Claude ile hazırlandı. Yazı tipi: Onest (SIL Open Font License).
