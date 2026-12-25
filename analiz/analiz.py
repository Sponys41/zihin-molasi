"""challenge1/lumosity-feedbacks.md içindeki yorumları sayar. Kullanım: python analiz/analiz.py <dosya>"""
import re, sys, json, collections
BAS = re.compile(r'^\[(\d)★\] (.*?) - (\d{4}-\d\d-\d\d)[^\n]*?👍(\d+)\)\s*$', re.M)
# İngilizce kalıplar. Yorum birden çok başlığa girebilir.
KONU = {
 'Ücret ve abonelik': r'\b(subscri\w*|premium|pay(?:ing|ment|wall)?|paid|expensive|price|pricey|cost\w*|money|charged?|refund|free trial|cancel\w*)\b',
 'Ücretsiz oyun az, tekrar ediyor': r'\b(only|just) (?:\w+ ){0,3}(?:3|three|2|two|few|couple)(?: \w+){0,3} games?\b|\b(same|repetitive|repeat\w*)(?: \w+){0,3} games?\b|\bmore (?:free )?games\b|\blocked\b|\blimited\b',
 'Oyunu kendim seçeyim': r"\b(choose|pick|select|switch|skip)\b(?: \w+){0,4} games?\b|\bcan'?t (?:choose|pick|select)\b|\bfavou?rites?\b",
 'Süre baskısı ve hız': r"\b(timer|timed|time limit|too fast|too quick\w*|slow(?:er)? down|rushed|time pressure|not enough time)\b",
 'Talimat ve anlaşılırlık': r"\b(instruction\w*|tutorial|confus\w+|don'?t understand|explain\w*|unclear|how to play)\b",
 'Çökme, donma, giriş': r"\b(crash\w*|freez\w*|frozen|log ?in|sign ?in|bug(?:s|gy)?|glitch\w*|won'?t (?:load|open)|not working|doesn'?t work|stuck)\b",
 'İlerleme ve istatistik': r"\b(progress|statistics?|stats|score history|lpi|track(?:ing)?|percentile)\b",
 'Küçük ekran, renk, okunurluk': r"\b(colou?r ?blind\w*|too small|tiny|font|hard to (?:see|read)|small screen|eyesight|vision)\b",
 'İnternet gerekiyor': r"\b(offline|internet|wi-?fi|no connection)\b",
 'Bildirim ve reklam': r"\b(notification\w*|ads?|advert\w*|pop ?ups?|spam|emails?)\b",
}
def oku(yol):
    m = open(yol, encoding='utf-8').read(); b = list(BAS.finditer(m)); r = []
    for i, x in enumerate(b):
        g = m[x.end(): b[i+1].start() if i+1 < len(b) else len(m)]
        g = '\n'.join(s for s in g.split('\n') if not s.startswith('  ↳') and not s.startswith('---')).strip()
        r.append(dict(yildiz=int(x[1]), tarih=x[3], begeni=int(x[4]), metin=g))
    return r
if __name__ == '__main__':
    r = oku(sys.argv[1]); dusuk = [x for x in r if x['yildiz'] <= 3]
    say = lambda l: {k: sum(bool(re.search(p, x['metin'], re.I)) for x in l) for k, p in KONU.items()}
    s = dict(yorum=len(r), ilk=min(x['tarih'] for x in r), son=max(x['tarih'] for x in r), yildiz=dict(sorted(collections.Counter(x['yildiz'] for x in r).items())), dusuk=len(dusuk), konu_dusuk=dict(sorted(say(dusuk).items(), key=lambda t: -t[1])), konu_hepsi=say(r))
    json.dump(s, open('analiz/ozet.json', 'w'), ensure_ascii=False, indent=1); print(json.dumps(s, ensure_ascii=False, indent=1))
