// STRANIERI — wypełnia szablon rolki „Asysta Polaka” pod TikToka (15.45): kopia asysta-polaka/wypelnij.js + hak (nazwisko, „ASYSTA POLAKA W …”), koszulka SVG, TikTok pierwszy na planszy.
// Wypełnia szablon (szablon.html; w próbie także szablon-a/b/c.html) danymi z serwera → index.html projektu HyperFrames.
// Dane jak w rolce gola (typ „asysta”): zawodnik, mecz, sezon, minuta; opcjonalnie `strzelec` (kto strzelił po podaniu).
// Obrazki WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie).
// Użycie: node wypelnij.js szablon.html dane.json index.html
const fs = require('fs'), path = require('path'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
const LP = require('../wspolne/lektorpl.js');   /* 15.75 — lektor głosem Gemini (gdy serwer poda głos) */
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').golAsystaBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
/* 16.51 — styl E (decyzja bartka 14 XII): wspólny układ wspolne/gol-e.js — hak od 1. klatki, pętla, bez planszy z socialami */
if (String(D.wersja || '').toLowerCase() === 'e') { require('../wspolne/gol-e.js')(szablon, D, cel, plikLektora, { tiktok: true }).catch(e => { console.error(e); process.exit(1); }); return; }
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;
const KR = require('../wspolne/kraje.js');
const SOC = require('../wspolne/sociale.js');   /* TikTok: plansza końcowa z kontami, TikTok pierwszy */

function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) { const cel = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; try { fs.copyFileSync(adres, cel); return ok(cel); } catch (e) { return ok(''); } }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        /* 15.32 — herb STRANIERI (przełącznik „Wszędzie”) przychodzi jako SVG: plik musi mieć rozszerzenie .svg, inaczej obrazek się nie pokaże */
        const cel = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(cel, b); ok(cel); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const [hHome, hAway, hZaw, foto] = await Promise.all([pobierz(m.homeHerb, 'assets/herb-home.png'), pobierz(m.awayHerb, 'assets/herb-away.png'),
    pobierz(z.herb, 'assets/herb-zaw.png'), pobierz(z.foto, /\.png(\?|$)/i.test(z.foto || '') ? 'assets/foto.png' : 'assets/foto.jpg')]);
  const img = (p, id) => p ? `<img${id ? ' id="' + id + '"' : ''} src="${p}" alt="" />` : '';
  const kraj = KR.kraj(D);
  const nasz = m.nasz === 'away' ? 'away' : 'home';
  const GDZIE = { liga: 'w lidze', puchar: 'w pucharze', euro: 'w pucharach' };
  const gdzie = s && GDZIE[s.grupa] ? GDZIE[s.grupa] : 'w sezonie';
  const nr = s ? +s.asysty || null : null;
  const nrL = s && s.lacznie && GDZIE[s.grupa] ? +s.lacznie.asysty || null : null;
  const rozgr = s && GDZIE[s.grupa] && m.liga ? KR.rozgrywki(m.liga).toUpperCase() : '';   /* 15.36 — „Turcja, Turkish Cup, eliminacje” → „TURKISH CUP” */
  const sezonEt = 'SEZON ' + (s && s.etykieta || '') + (rozgr ? ' · ' + (rozgr.length > 22 ? rozgr.slice(0, 21) + '…' : rozgr) : '');
  const odN = nr ? Math.max(1, nr - 9) : 1;
  const ileKropek = nr ? Math.min(nr, 12) : 0;
  const razem = s ? (nrL && nrL > nr ? `łącznie ${nrL}. asysta w sezonie`
    : [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']].filter(q => q[0] != null)
      .map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ')) : '';
  const px = (t, max, szer) => Math.min(max, Math.floor(szer / (Math.max(1, String(t).length) * 0.56)));   /* TikTok: zapas na szerokie litery */
  const nazwisko = z.nazwisko || z.nazwa || '', kob = !!z.kobieta;
  const T = { reel: nr ? nr - odN : 0, krok: ileKropek ? Math.min(0.08, 0.9 / ileKropek) : 0.05, nr: nr || 0 };
  const strzelec = String(D.strzelec || '').trim();
  const minuta = String(D.minuta || '').replace(/['′]/g, '');
  /* pasek tablicy (wariant C): dwa okrążenia tekstu; szerokość ≈ 0,47 em na znak przy 72 px */
  const jedno = ['ASYSTA', (z.imie ? z.imie + ' ' : '') + nazwisko, minuta ? minuta + "'" : '', (m.home || '') + ' ' + m.hg + '-' + m.ag + ' ' + (m.away || ''), nr ? nr + '. ASYSTA ' + gdzie : '']
    .filter(Boolean).map(x => String(x).toUpperCase()).join('  •  ') + '  •  ';
  const tasma = jedno + jedno;
  T.tasma = Math.round(tasma.length * 0.47 * 72);
  /* TikTok: hak — „ASYSTA POLAKA” + „W TURCJI” (w pucharach europejskich: rozgrywki) */
  const hakGdzie = !kraj ? '' : kraj.zLigi ? kraj.w : (KR.rozgrywki(m.liga).toUpperCase() || kraj.w);
  const sociale = SOC.html((Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice().sort((a, b) => (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok')), esc);
  const koszulka = () => {
    const kol = /^#[0-9a-fA-F]{6}$/.test(z.barwa || '') ? z.barwa : '#1B2A57', num = /^\d{1,2}$/.test(String(z.numer || '')) ? String(z.numer) : '';
    const nz = String(nazwisko).toUpperCase(), fz = Math.min(44, Math.floor(300 / Math.max(4, nz.length) * 1.7));
    return '<svg class="kosz" viewBox="0 0 300 300"><path d="M95 30 L125 18 Q150 34 175 18 L205 30 L270 72 L245 125 L215 108 L215 285 L85 285 L85 108 L55 125 L30 72 Z" fill="' + kol + '" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M125 18 Q150 34 175 18" fill="none" stroke="#E11D34" stroke-width="8"/>' +
      '<text x="150" y="112" text-anchor="middle" font-family="SC" font-weight="800" font-size="' + fz + '" fill="#fff">' + esc(nz) + '</text>' +
      (num ? '<text x="150" y="232" text-anchor="middle" font-family="SC" font-weight="800" font-size="118" fill="#fff">' + esc(num) + '</text>' : '') + '</svg>';
  };
  const map = {
    KTO: esc(nazwisko.toUpperCase()), KTO_PX: px(nazwisko, 104, 660), HAK_CO: kob ? 'ASYSTA POLKI' : 'ASYSTA POLAKA', HAK_GDZIE: esc(hakGdzie), KRAJ_PX: px(hakGdzie, 120, 660),
    SLOWO_PX: px('ASYSTA!', 230, 660), SOCIALE: sociale,
    BARWA: /^#[0-9a-fA-F]{6}$/.test(z.barwa || '') ? z.barwa : '#3A5088',
    FLAGA: KR.gradient(kraj), FLAGA_V: KR.gradient(kraj, 90), AKCENT: KR.akcent(kraj),
    KICKER: esc((kob ? 'POLKI' : 'POLACY') + ' ZA GRANICĄ · ') + '<b>' + esc(kraj ? kraj.nazwa.toUpperCase() : 'NA ŻYWO') + '</b>',
    KICKER_FLAGA: kraj ? '<i></i>' : '',
    MINUTA: esc(minuta ? minuta + '′' : ''), MINUTA_LED: esc(minuta ? minuta + "'" : ''),
    FOTO: foto ? img(foto) : koszulka(), HERB_ZAW: img(hZaw, 'herbZaw'),
    IMIE: esc(z.imie || ''), NAZWISKO: esc(nazwisko), NAZ_PX: px(nazwisko, 132, 660), NAZ_LED: esc(nazwisko.toUpperCase()),
    KLUB: esc(z.klub || '') + (/^[A-Za-z0-9._]{1,30}$/.test(z.instagram || '') ? '<span class="ig">@' + esc(z.instagram) + '</span>' : ''),
    LIGA: esc(m.liga || ''), HOME: esc(m.home || ''), AWAY: esc(m.away || ''), HERB_HOME: img(hHome), HERB_AWAY: img(hAway),
    HOME_LED: esc(String(m.home || '').toUpperCase().slice(0, 14)), AWAY_LED: esc(String(m.away || '').toUpperCase().slice(0, 14)),
    NASZ_HOME: nasz === 'home' ? ' nasz' : '', NASZ_AWAY: nasz === 'away' ? ' nasz' : '',
    HG: esc(m.hg), AG: esc(m.ag),
    STRZELEC: strzelec ? '<div class="strz">do: <b>' + esc(strzelec) + '</b></div>' : '',
    REEL: nr ? Array.from({ length: nr - odN + 1 }, (_, i) => `<b>${odN + i}.</b>`).join('') : '<b>✓</b>',
    KROPKI: Array.from({ length: ileKropek }, (_, i) => `<i class="${i === ileKropek - 1 ? 'ten' : 'on'}"></i>`).join(''),
    NR_TEKST: esc(nr ? nr + '. ASYSTA ' + gdzie.toUpperCase() : 'ASYSTA'), GDZIE: esc(gdzie.toUpperCase()), SEZON_ET: esc(sezonEt), RAZEM: esc(razem),
    STRZELEC_IMIE: esc(strzelec.split(' ').slice(-1)[0] || ''), NR: esc(nr || '✓'), NAZ_PX_C: px(nazwisko, 130, 600),
    LIGA_LED: esc(String(m.liga || '').toUpperCase()), TASMA: esc(tasma),
    CZASY: JSON.stringify(T),
    AUDIO: LP.audio(fs, 10)
  };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  /* 15.75 — lektor (tylko z głosem Gemini): „Asysta!”, kto i kiedy, kto strzelił, wynik, znak na końcu */
  if (plikLektora && (LP.jestGlos(D) || D.napisy === true)) {   /* 16.23 — także bez głosu: zdania na napisy słowo po słowie (krok „Napisy bez lektora”) */
    const mi = LP.minuta(D.minuta), naz = String(nazwisko).split(' ').slice(-1)[0];
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: 'Asysta ' + (kob ? 'Polki' : 'Polaka') + '!' },
      { t: 1.0, tekst: naz + (mi ? ', w ' + mi : '') + '.', napis: naz + (D.minuta ? ', ' + String(D.minuta).replace(/['′]/g, '') + '′' : '') + '.' },   /* 15.85 — napisy: cyfry */
      strzelec ? { t: 2.4, tekst: 'Gola strzelił ' + strzelec + '.' } : null,
      nr ? { t: 3.8, tekst: 'To ' + LP.ktory(nr, 'asysta') + ' ' + gdzie + '.', napis: 'To ' + nr + '. asysta ' + gdzie + '.' } : null,
      { t: 5.2, tekst: LP.wynik(m.hg, m.ag), napis: 'Jest ' + (+m.hg) + ':' + (+m.ag) + '.' },
      { t: 7.8, tekst: 'Stranieri. Każdy mecz, każdy gol.', napis: false }
    ], 10);
  }
})();
