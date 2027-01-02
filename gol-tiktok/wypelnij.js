// STRANIERI — wypełnia szablon rolki „Gol Polaka” pod TikToka (v3, 2 XII: wygląd 1:1 z gol-polaka z 30 XI + nakładka TikToka) → index.html.
// Kopia gol-polaka/wypelnij.js; różnice oznaczone „TikTok”: zawsze mapa (bez wariantu A/B), nazwisko w haku, TikTok pierwszy na planszy, rozmiary pod szerokość 660 px.
// Obrazki (herby, zdjęcie z wolnej licencji) pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie),
// zapisuje w assets/. Wypisuje też zdania lektora (lektor.json) pod oś czasu szablonu.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
const fs = require('fs'), path = require('path'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').golAsystaBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
/* 16.51 — styl E (decyzja bartka 14 XII): wspólny układ wspolne/gol-e.js — hak od 1. klatki, pętla, bez planszy z socialami */
if (String(D.wersja || '').toLowerCase() === 'e') { require('../wspolne/gol-e.js')(szablon, D, cel, plikLektora, { tiktok: true }).catch(e => { console.error(e); process.exit(1); }); return; }
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;

function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) {   /* próba lokalna: ścieżka na dysku */
      const cel = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; try { fs.copyFileSync(adres, cel); return ok(cel); } catch (e) { return ok(''); }
    }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        /* 15.32 — herb STRANIERI (przełącznik „Wszędzie”) przychodzi jako SVG: plik musi mieć rozszerzenie .svg, inaczej obrazek się nie pokaże */
        const cel = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(cel, b); ok(cel); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const SOC = require('../wspolne/sociale.js');
const KR = require('../wspolne/kraje.js'), MAPA = require('../wspolne/mapa.js');

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const [hHome, hAway, hZaw, foto] = await Promise.all([pobierz(m.homeHerb, 'assets/herb-home.png'), pobierz(m.awayHerb, 'assets/herb-away.png'),
    pobierz(z.herb, 'assets/herb-zaw.png'), pobierz(z.foto, /\.png(\?|$)/i.test(z.foto || '') ? 'assets/foto.png' : 'assets/foto.jpg')]);   /* 15.24 — koszulka to PNG */
  const img = (p, id) => p ? `<img${id ? ' id="' + id + '"' : ''} src="${p}" alt="" />` : '';
  const ktory = Math.max(1, +D.ktory || 1);
  const slowo = D.typ === 'asysta' ? 'ASYSTA!' : ktory === 2 ? 'DUBLET!' : ktory >= 3 ? 'HAT-TRICK!' : 'GOL!';
  const nasz = m.nasz === 'away' ? 'away' : 'home';
  const asy = D.typ === 'asysta';
  /* 15.24 — gol w lidze → liczby ligowe, w pucharach europejskich → pucharowe, w pucharze kraju → z pucharu; `sezon.grupa`, `sezon.lacznie` */
  const GDZIE = { liga: 'w lidze', puchar: 'w pucharze', euro: 'w pucharach' };
  const gdzie = s && GDZIE[s.grupa] ? GDZIE[s.grupa] : 'w sezonie';
  const nr = s ? (asy ? s.asysty : s.gole) || null : null;
  const nrL = s && s.lacznie && GDZIE[s.grupa] ? (asy ? s.lacznie.asysty : s.lacznie.gole) || null : null;
  const rozgr = s && GDZIE[s.grupa] && m.liga ? KR.rozgrywki(m.liga).toUpperCase() : '';   /* 15.36 — „Turcja, Turkish Cup, eliminacje” → „TURKISH CUP” */
  const sezonEt = (s && s.etykieta || '') + (rozgr ? ' · ' + (rozgr.length > 22 ? rozgr.slice(0, 21) + '…' : rozgr) : '');
  /* 15.31 — kraj: intro „GOL POLAKA WE WŁOSZECH”, mapa, pasy flagi */
  const kraj = KR.kraj(D);
  /* 15.40 — test początku rolki (decyzja bartka 1 XII): wariant A / B = fakt w pierwszej sekundzie, bez mapy na wstępie
     (A: „GOL!” + minuta od razu; B: „GOL!” + minuta i nazwisko od razu, w nagłówku klub i wynik). Bez pola — jak dotąd (mapa). */
  /* TikTok: domyślnie wersja z mapą; 15.51 — próba haka (bartek 3 XII: większość odpada po 1 s): wariant A / B z danych */
  const wariant = D.wariant === 'A' || D.wariant === 'B' ? D.wariant : '';
  const mp = kraj && !wariant ? MAPA.mapa(kraj, path.join(__dirname, '..', 'wspolne', 'mapa.json')) : null;
  const T = mp ? { gol: 2.3, zaw: 3.6 } : { gol: 0, zaw: 1.3 };
  T.licznik = nr ? T.zaw + 1.4 : 0;
  T.wynik = nr ? T.licznik + 1.9 : T.zaw + 1.5;
  T.outro = Math.max(T.wynik + 2.7, mp ? 9.6 : 7.6);
  const DL = +(T.outro + 2.4).toFixed(2);
  Object.keys(T).forEach(k => { T[k] = +T[k].toFixed(2); });
  T.mapa = !!mp;
  if (mp) { T.pl = mp.pl.join(' '); T.cel = mp.cel.join(' '); T.zoom = mp.kadr === 'eu' ? 1.6 : 2.2; }
  /* bęben licznika: najwyżej 10 liczb, kończy się na numerze gola */
  const odN = nr ? Math.max(1, nr - 9) : 1;
  T.reel = nr ? nr - odN : 0;
  const ileKropek = nr ? Math.min(nr, 12) : 0;
  T.krok = ileKropek ? Math.min(0.08, 0.9 / ileKropek) : 0.05;
  const reel = nr ? Array.from({ length: nr - odN + 1 }, (_, i) => `<b>${odN + i}.</b>`).join('') : '';
  const kropki = Array.from({ length: ileKropek }, (_, i) => `<i class="${i === ileKropek - 1 ? 'ten' : 'on'}"></i>`).join('');
  const razem = s ? (nrL && nrL > nr ? `łącznie ${nrL}. ${asy ? 'asysta' : 'gol'} w sezonie`
    : [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']].filter(q => q[0] != null)
      .map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ')) : '';
  const px = (t, max, szer) => Math.min(max, Math.floor(szer / (Math.max(1, String(t).length) * 0.56)));   /* TikTok: zapas na szerokie litery */
  const nazwisko = z.nazwisko || z.nazwa || '';
  const kob = !!z.kobieta;
  const INTRO_MA = (asy ? 'ASYSTA ' : ktory === 2 ? 'DUBLET ' : ktory >= 3 ? 'HAT-TRICK ' : 'GOL ') + (kob ? 'POLKI' : 'POLAKA');
  /* w pucharach („Liga Konferencji”) nie piszemy „we Włoszech” — mecz mógł być gdzie indziej: duży napis = rozgrywki */
  const introKraj = !kraj ? '' : kraj.zLigi ? kraj.w : (KR.rozgrywki(m.liga).toUpperCase() || kraj.w);   /* 15.36 */
  const sociale = SOC.html((Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice().sort((a, b) => (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok')), esc);   /* TikTok: TikTok pierwszy */
  /* TikTok: koszulka rysowana (nazwisko + numer, barwa klubu albo granat STRANIERI), gdy serwer nie dał pliku koszulki */
  const koszulka = () => {
    const kol = /^#[0-9a-fA-F]{6}$/.test(z.barwa || '') ? z.barwa : '#1B2A57', num = /^\d{1,2}$/.test(String(z.numer || '')) ? String(z.numer) : '';
    const nz = String(nazwisko).toUpperCase(), fz = Math.min(44, Math.floor(300 / Math.max(4, nz.length) * 1.7));
    return '<svg class="kosz" viewBox="0 0 300 300"><path d="M95 30 L125 18 Q150 34 175 18 L205 30 L270 72 L245 125 L215 108 L215 285 L85 285 L85 108 L55 125 L30 72 Z" fill="' + kol + '" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M125 18 Q150 34 175 18" fill="none" stroke="#E11D34" stroke-width="8"/>' +
      '<text x="150" y="112" text-anchor="middle" font-family="SC" font-weight="800" font-size="' + fz + '" fill="#fff">' + esc(nz) + '</text>' +
      (num ? '<text x="150" y="232" text-anchor="middle" font-family="SC" font-weight="800" font-size="118" fill="#fff">' + esc(num) + '</text>' : '') + '</svg>';
  };
  const map = {
    BARWA: /^#[0-9a-fA-F]{6}$/.test(z.barwa || '') ? z.barwa : '#3A5088',
    FLAGA: KR.gradient(kraj), FLAGA_V: KR.gradient(kraj, 90), AKCENT: KR.akcent(kraj),
    /* TikTok (15.51): w wariancie B sam wynik, nazwy skrócone — nagłówek nie wchodzi pod znak STRANIERI */
    KICKER: wariant === 'B' ? '<b>' + esc((String(m.home || '').slice(0, 14) + ' ' + m.hg + ':' + m.ag + ' ' + String(m.away || '').slice(0, 14)).toUpperCase()) + '</b>'
      : esc((kob ? 'POLKI' : 'POLACY') + ' ZA GRANICĄ · ') + '<b>' + esc(kraj ? kraj.nazwa.toUpperCase() : 'NA ŻYWO') + '</b>',
    KICKER_FLAGA: kraj ? '<i></i>' : '',
    INTRO_MA: esc(INTRO_MA), INTRO_KRAJ: esc(introKraj), KRAJ_PX: px(introKraj, 132, 660),
    KTO: esc(nazwisko.toUpperCase()), KTO_PX: px(nazwisko, 104, 660), SLOWO_PX: px(slowo, 290, 660),   /* TikTok */
    INTRO_STYL: wariant ? 'display:none' : '',   /* 15.40 — w wariancie A / B bez wstępu z krajem (fakt od pierwszej klatki) */
    MAPA: mp ? mp.svg : '',
    SLOWO: slowo, MINUTA: wariant === 'B' ? (() => { const t = String(D.minuta || '').replace(/['′]/g, '') + '′' + (D.karny ? ' (k)' : '') + ' · ' + nazwisko.toUpperCase();
      return '<span style="font-size:' + px(t, 76, 640) + 'px">' + esc(t) + '</span>'; })() : esc(String(D.minuta || '').replace(/['′]/g, '') + '′' + (D.karny ? ' (k)' : '')),
    FOTO: foto ? img(foto) : koszulka(),   /* TikTok: bez pliku koszulki z serwera — koszulka rysowana (SVG) zamiast inicjałów */ HERB_ZAW: img(hZaw, 'herbZaw'),
    IMIE: esc(z.imie || ''), NAZWISKO: esc(nazwisko), NAZ_PX: px(nazwisko, 132, 660),
    /* 15.23 — konto IG zawodnika pod klubem (gdy jest w bazie) */
    KLUB: esc(z.klub || '') + (/^[A-Za-z0-9._]{1,30}$/.test(z.instagram || '') ? '<span style="display:block;margin-top:8px;font:700 30px SS;color:#F2C14E;letter-spacing:.01em">@' + esc(z.instagram) + '</span>' : ''),
    LIGA: esc(m.liga || ''), HOME: esc(m.home || ''), AWAY: esc(m.away || ''), HERB_HOME: img(hHome), HERB_AWAY: img(hAway),
    NASZ_HOME: nasz === 'home' ? ' nasz' : '', NASZ_AWAY: nasz === 'away' ? ' nasz' : '',
    HG_PRZED: esc(m.przed ? m.przed.hg : m.hg), AG_PRZED: esc(m.przed ? m.przed.ag : m.ag), HG_PO: esc(m.hg), AG_PO: esc(m.ag),
    ZM_HOME: m.przed && +m.przed.hg !== +m.hg ? 'zm' : '', ZM_AWAY: m.przed && +m.przed.ag !== +m.ag ? 'zm' : '',
    REEL: reel, LICZ_CO: asy ? 'ASYSTA' : 'GOL', LICZ_GDZIE: esc(gdzie.toUpperCase()), LICZ_ET: esc('SEZON ' + sezonEt), KROPKI: kropki, LICZ_RAZEM: esc(razem),
    SOCIALE: sociale, DL: DL, T_GOL: T.gol, T_ZAW: T.zaw, T_ZAW_DL: +(T.outro + 0.2 - T.zaw).toFixed(2), T_OUTRO: T.outro, T_OUTRO_DL: +(DL - T.outro).toFixed(2),
    T_OUTRO_KONIEC: +(T.outro + 0.4).toFixed(2), CZASY: JSON.stringify(T),
    AUDIO: fs.existsSync('assets/lektor.wav') ? '<audio id="lektor" src="assets/lektor.wav" data-start="0" data-duration="' + DL + '" data-track-index="9" data-volume="1"></audio>' : ''
  };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  /* lektor: krótkie zdania pod oś czasu (liczby słownie — Piper źle czyta cyfry) */
  if (plikLektora) {
    const JED = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście'];
    const PORZ = ['', 'pierwszy', 'drugi', 'trzeci', 'czwarty', 'piąty', 'szósty', 'siódmy', 'ósmy', 'dziewiąty', 'dziesiąty', 'jedenasty', 'dwunasty', 'trzynasty', 'czternasty', 'piętnasty'];
    const PORZ_M = ['', 'pierwszej', 'drugiej', 'trzeciej', 'czwartej', 'piątej', 'szóstej', 'siódmej', 'ósmej', 'dziewiątej'];
    const DZ_M = { 1: 'dziesiątej', 2: 'dwudziestej', 3: 'trzydziestej', 4: 'czterdziestej', 5: 'pięćdziesiątej', 6: 'sześćdziesiątej', 7: 'siedemdziesiątej', 8: 'osiemdziesiątej', 9: 'dziewięćdziesiątej' };
    const NAST = ['dziesiątej', 'jedenastej', 'dwunastej', 'trzynastej', 'czternastej', 'piętnastej', 'szesnastej', 'siedemnastej', 'osiemnastej', 'dziewiętnastej'];
    const minutaSlownie = t => {
      if (/\+/.test(String(t || ''))) return 'doliczonym czasie';
      const n = parseInt(String(t || ''), 10); if (!(n > 0 && n <= 90)) return n > 90 ? 'dogrywce' : '';
      if (n < 10) return PORZ_M[n] + ' minucie'; if (n < 20) return NAST[n - 10] + ' minucie';
      const d = Math.floor(n / 10), j = n % 10;
      return DZ_M[d] + (j ? ' ' + PORZ_M[j] : '') + ' minucie';
    };
    const slw = n => (n >= 0 && n < JED.length ? JED[n] : String(n));
    const nazw = String(z.nazwisko || z.nazwa || '').split(' ').slice(-1)[0];
    const zd = [];
    /* 15.31 — intro z krajem: „Gol Polaka we Włoszech!” (USA i ZEA czytane pełną nazwą) */
    const MOW = { US: 'w Stanach Zjednoczonych', AE: 'w Emiratach Arabskich' };
    const kMow = kraj ? (MOW[kraj.kod] || kraj.w.toLowerCase().split(' ').map(x => /^(w|we|na|i)$/.test(x) ? x : x.charAt(0).toUpperCase() + x.slice(1)).join(' ')) : '';
    if (kraj && kraj.zLigi && !wariant) zd.push({ t: 0.2, tekst: INTRO_MA.charAt(0) + INTRO_MA.slice(1).toLowerCase().replace('polaka', 'Polaka').replace('polki', 'Polki') + ' ' + kMow + '!' });
    else zd.push({ t: 0.15, tekst: (asy ? 'Asysta' : slowo.replace('!', '').toLowerCase().replace(/^./, c => c.toUpperCase())) + '!' });
    const mi = minutaSlownie(D.minuta);
    zd.push({ t: T.zaw - 0.1, tekst: nazw + (mi ? ', w ' + mi : '') + '.', napis: nazw + (D.minuta ? ', ' + String(D.minuta).replace(/['′]/g, '') + '′' : '') + '.' });   /* 15.85 — napisy: cyfry zamiast słów */
    const DOP = ['zera', 'jednego', 'dwóch', 'trzech', 'czterech', 'pięciu', 'sześciu', 'siedmiu', 'ośmiu', 'dziewięciu', 'dziesięciu'];
    const dop = n => (n >= 0 && n < DOP.length ? DOP[n] : String(n));
    if (nr && nr < PORZ.length) zd.push({ t: T.licznik + 0.3, tekst: 'To ' + PORZ[nr] + (asy ? ' asysta' : ' gol') + ' ' + gdzie + '.', napis: 'To ' + nr + '. ' + (asy ? 'asysta' : 'gol') + ' ' + gdzie + '.' });   /* 15.24 */
    zd.push({ t: T.wynik + 0.9, tekst: 'Jest ' + slw(+m.hg) + ' do ' + dop(+m.ag) + '.', napis: 'Jest ' + (+m.hg) + ':' + (+m.ag) + '.' });
    zd.push({ t: T.outro + 0.3, tekst: 'Stranieri. Każdy mecz, każdy gol.', napis: false });   /* plansza końcowa ma ten tekst — bez napisu */
    /* „pierwszy asysta” → „pierwsza asysta” */
    zd.forEach(x => { x.tekst = x.tekst.replace(/([a-ząćęłńóśźż]+)y asysta/, (a, b) => b + 'a asysta').replace('trzeci asysta', 'trzecia asysta'); });
    zd.forEach(x => { x.t = +(+x.t).toFixed(2); });
    fs.writeFileSync(plikLektora, JSON.stringify(zd, null, 1));
    fs.writeFileSync('dlugosc.txt', String(DL));   /* 15.31 — sklej.js bierze długość rolki stąd (v2 trwa ok. 12 s) */
    console.log(zd.map(x => x.t.toFixed(2) + '  ' + x.tekst).join('\n'));
  }
})();
