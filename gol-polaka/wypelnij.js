// STRANIERI — wypełnia szablon rolki „Gol Polaka” (14.89) danymi z serwera → index.html projektu HyperFrames.
// Obrazki (herby, zdjęcie z wolnej licencji) pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie),
// zapisuje w assets/. Wypisuje też zdania lektora (lektor.json) pod oś czasu szablonu.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
const fs = require('fs'), path = require('path'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;

function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) {   /* próba lokalna: ścieżka na dysku */
      try { fs.copyFileSync(adres, plik); return ok(plik); } catch (e) { return ok(''); }
    }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok(''); fs.writeFileSync(plik, b); ok(plik); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const SOC = require('../wspolne/sociale.js');

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const [hHome, hAway, hZaw, foto] = await Promise.all([pobierz(m.homeHerb, 'assets/herb-home.png'), pobierz(m.awayHerb, 'assets/herb-away.png'),
    pobierz(z.herb, 'assets/herb-zaw.png'), pobierz(z.foto, /\.png(\?|$)/i.test(z.foto || '') ? 'assets/foto.png' : 'assets/foto.jpg')]);   /* 15.24 — koszulka to PNG */
  const img = (p, id) => p ? `<img${id ? ' id="' + id + '"' : ''} src="${p}" alt="" />` : '';
  const ktory = Math.max(1, +D.ktory || 1);
  const slowo = D.typ === 'asysta' ? 'ASYSTA!' : ktory === 2 ? 'DUBLET!' : ktory >= 3 ? 'HAT-TRICK!' : 'GOL!';
  const nasz = m.nasz === 'away' ? 'away' : 'home';
  const sezonLiczby = s ? [['mecze', s.mecze], ['gole', s.gole], ['asysty', s.asysty]].map(q => `<div><b>${esc(q[1] == null ? '—' : q[1])}</b><span>${q[0]}</span></div>`).join('') : '';
  /* 15.24 — decyzja bartka 29 XI: gol w lidze → liczby ligowe, w pucharach europejskich → pucharowe, w pucharze kraju → z pucharu;
     do tego, który to gol łącznie w sezonie (`sezon.grupa`, `sezon.lacznie` od serwera 15.24; starsze dane jak dawniej) */
  const GDZIE = { liga: 'w lidze', puchar: 'w pucharze', euro: 'w pucharach' };
  const asy = D.typ === 'asysta', gdzie = s && GDZIE[s.grupa] ? GDZIE[s.grupa] : 'w sezonie';
  const nr = s ? (asy ? s.asysty : s.gole) || null : null;
  const nrL = s && s.lacznie && GDZIE[s.grupa] ? (asy ? s.lacznie.asysty : s.lacznie.gole) || null : null;
  const lacz = nr && nrL && nrL > nr ? `<span style="display:block;margin-top:14px;font:700 40px SS;color:#C8D3EA">łącznie ${nrL}. ${asy ? 'asysta' : 'gol'} w sezonie</span>` : '';
  const zdanie = nr ? `To ${z.kobieta ? 'jej' : 'jego'} <b>${nr}.</b> ${asy ? 'asysta' : 'gol'} ${gdzie}` : (asy ? 'Asysta naszego' : 'Gol naszego');
  const sezonTytul = (zdanie.replace(/<[^>]+>/g, '').length > 26 ? `<span style="font-size:66px">${zdanie}</span>` : zdanie) + lacz;
  const rozgr = s && GDZIE[s.grupa] && m.liga ? String(m.liga).split(' · ').pop().toUpperCase() : '';
  const sezonEt = (s && s.etykieta || '') + (rozgr ? ' · ' + (rozgr.length > 22 ? rozgr.slice(0, 21) + '…' : rozgr) : '');
  const sociale = SOC.html(D.sociale, esc);
  const map = {
    BARWA: /^#[0-9a-fA-F]{6}$/.test(z.barwa || '') ? z.barwa : '#3A5088',
    KICKER: esc((z.kobieta ? 'POLKI' : 'POLACY') + ' ZA GRANICĄ'),
    SLOWO: slowo, MINUTA: esc(String(D.minuta || '').replace(/['′]/g, '') + '′' + (D.karny ? ' (k)' : '')),
    FOTO: foto ? img(foto) : `<div class="ini">${esc(z.inicjaly || '')}</div>`, HERB_ZAW: img(hZaw, 'herbZaw'),
    IMIE: esc(z.imie || ''), NAZWISKO: esc(z.nazwisko || z.nazwa || ''),
    /* 15.23 — konto IG zawodnika pod klubem (gdy jest w bazie); sam napis, bez zmian w szablonie */
    KLUB: esc(z.klub || '') + (/^[A-Za-z0-9._]{1,30}$/.test(z.instagram || '') ? '<span style="display:block;margin-top:14px;font:700 42px SS;color:#F2C14E;letter-spacing:.01em">@' + esc(z.instagram) + '</span>' : ''),
    LIGA: esc(m.liga || ''), HOME: esc(m.home || ''), AWAY: esc(m.away || ''), HERB_HOME: img(hHome), HERB_AWAY: img(hAway),
    NASZ_HOME: nasz === 'home' ? ' nasz' : '', NASZ_AWAY: nasz === 'away' ? ' nasz' : '',
    HG_PRZED: esc(m.przed ? m.przed.hg : m.hg), AG_PRZED: esc(m.przed ? m.przed.ag : m.ag), HG_PO: esc(m.hg), AG_PO: esc(m.ag),
    ZM_HOME: m.przed && +m.przed.hg !== +m.hg ? 'zm' : '', ZM_AWAY: m.przed && +m.przed.ag !== +m.ag ? 'zm' : '',
    SEZON_TYTUL: sezonTytul, SEZON_ET: esc(sezonEt), SEZON_LICZBY: sezonLiczby, SOCIALE: sociale,
    AUDIO: fs.existsSync('assets/lektor.wav') ? '<audio id="lektor" src="assets/lektor.wav" data-start="0" data-duration="10" data-track-index="9" data-volume="1"></audio>' : ''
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
    zd.push({ t: 0.15, tekst: (D.typ === 'asysta' ? 'Asysta' : slowo.replace('!', '').toLowerCase().replace(/^./, c => c.toUpperCase())) + '!' });
    const mi = minutaSlownie(D.minuta);
    zd.push({ t: 1.4, tekst: nazw + (mi ? ', w ' + mi : '') + '.' });
    const DOP = ['zera', 'jednego', 'dwóch', 'trzech', 'czterech', 'pięciu', 'sześciu', 'siedmiu', 'ośmiu', 'dziewięciu', 'dziesięciu'];
    const dop = n => (n >= 0 && n < DOP.length ? DOP[n] : String(n));
    zd.push({ t: 3.6, tekst: 'Jest ' + slw(+m.hg) + ' do ' + dop(+m.ag) + '.' });
    if (nr && nr < PORZ.length) zd.push({ t: 6.25, tekst: 'To ' + PORZ[nr] + (asy ? ' asysta' : ' gol') + ' ' + gdzie + '.' });   /* 15.24 */
    zd.push({ t: 7.9, tekst: 'Stranieri. Każdy mecz, każdy gol.' });
    /* „pierwszy asysta” → „pierwsza asysta” */
    zd.forEach(x => { x.tekst = x.tekst.replace(/([a-ząćęłńóśźż]+)y asysta/, (a, b) => b + 'a asysta').replace('trzeci asysta', 'trzecia asysta'); });
    fs.writeFileSync(plikLektora, JSON.stringify(zd, null, 1));
    console.log(zd.map(x => x.t.toFixed(2) + '  ' + x.tekst).join('\n'));
  }
})();
