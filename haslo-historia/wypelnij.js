// STRANIERI — wypełnia szablon „Hasło → historia” (15.77) danymi z serwera → index.html projektu HyperFrames.
// 16.45: zagadka — fakty (podpowiedzi) → odliczanie 3-2-1 → nazwisko w kratkach → karta.
// Jedna historia, dwie wersje (pole `tiktok`): Stories — fakty i plansza „Krzyżówka dnia”; TikTok — na końcu „Znałeś jego historię?”.
// Dźwięk: assets/dzwiek.wav = nasz podkład (od 15.21 cisza) + miękkie „pyk” przy literach i faktach + dzwonek przy nazwisku
// (synteza, bez wysokich tonów — 15.21: bartek nie chciał „piszczącego dźwięku”).
// Herb pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie); bez herbu — tarcza ze skrótem.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
/* 15.85 — napis pod lektora: zapis z planszy; gdy lektor zaczyna od etykiety („W klubie od…”, „Droga:”) — z etykietą */
function napisFaktu(f) {
  const tk = String(f.tekst || f.mow || '').replace(/\s*→\s*/g, ' → '), et = String(f.etykieta || ''), mow = String(f.mow || '');
  const zEt = et && mow.toLowerCase().indexOf(et.toLowerCase()) === 0;
  return (zEt ? et + (mow.charAt(et.length) === ':' ? ': ' : ' ') + tk : tk).replace(/[.\s]+$/, '') + '.';
}
const LP = require('../wspolne/lektorpl.js');
const SOC = require('../wspolne/sociale.js');
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').zagadkaBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
/* 16.51 — styl E (decyzja bartka 14 XII: próbka E — „Tak, to wzór”): wspólny układ wspolne/zgadywanka-e.js */
if (String(D.wersja || '').toLowerCase() === 'e') { require('./wypelnij-e.js')(szablon, D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;

/* ── czas (s) ── */
const TIKTOK = D.tiktok === true;
const SLOWO = String(D.slowo || '').toLocaleUpperCase('pl').replace(/[^A-ZĄĆĘŁŃÓŚŹŻ]/g, '').slice(0, 12);
/* 16.45 — zgłoszenie bartka 13 XII („najpierw się pojawia hasło, potem odlicza”): kolejność zagadki —
   puste kratki → fakty (podpowiedzi) → odliczanie 3-2-1 → litery nazwiska → karta. */
const FAKTY = (Array.isArray(D.fakty) ? D.fakty : []).filter(f => f && f.tekst).slice(0, 4);
const T_F0 = 1.7, ODSTEP = 3.0, KROK = 0.22, ODL_KROK = 0.8;
const FAKTY_CZASY = FAKTY.map((_, k) => +(T_F0 + k * ODSTEP).toFixed(2));
const T_ODL = +((FAKTY_CZASY.length ? FAKTY_CZASY[FAKTY_CZASY.length - 1] + ODSTEP : T_F0)).toFixed(2);
const ODL_CZASY = [0, 1, 2].map(k => +(T_ODL + k * ODL_KROK).toFixed(2));
const T_LIT = +(T_ODL + 3 * ODL_KROK).toFixed(2);
const CZASY = SLOWO.split('').map((_, k) => +(T_LIT + k * KROK).toFixed(2));
const T_HASLO = +((CZASY.length ? CZASY[CZASY.length - 1] : T_LIT) + 0.4).toFixed(2);
const T_PO_HASLE = +(T_HASLO + 2.8).toFixed(2);
const T_PYTANIE = TIKTOK ? T_PO_HASLE : 0;
const T_OUTRO = +(TIKTOK ? T_PYTANIE + 2.8 : T_PO_HASLE).toFixed(2);
const DUR_OUTRO = 3.0;
const DUR = +(T_OUTRO + DUR_OUTRO).toFixed(2);

function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) { const c = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; try { fs.copyFileSync(adres, c); return ok(c); } catch (e) { return ok(''); } }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        const c = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(c, b); ok(c); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const skrot = n => String(n || '').replace(/\b(FC|SC|AC|CF|SK|FK|BK|IF|SV|VfL|VfB|TSV|KS|AS|US|CD|UD|RC|SL|1\.)\b/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?';

/* ── dźwięk: WAV mono 16 bit 44,1 kHz ── */
const SR = 44100;
function czytajWav(plik) {
  try {
    const b = fs.readFileSync(plik);
    if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') return null;
    let p = 12, kan = 1, bity = 16, sr = SR, dane = null;
    while (p + 8 <= b.length) {
      const id = b.toString('latin1', p, p + 4), dl = b.readUInt32LE(p + 4);
      if (id === 'fmt ') { kan = b.readUInt16LE(p + 10); sr = b.readUInt32LE(p + 12); bity = b.readUInt16LE(p + 22); }
      if (id === 'data') { dane = b.slice(p + 8, Math.min(b.length, p + 8 + dl)); break; }
      p += 8 + dl + (dl % 2);
    }
    if (!dane || bity !== 16) return null;
    const n = Math.floor(dane.length / 2 / kan), out = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < kan; k++) s += dane.readInt16LE((i * kan + k) * 2); out[i] = s / kan / 32768; }
    return { sr, probki: out };
  } catch (e) { return null; }
}
function dzwiek(cel) {
  const n = Math.ceil(DUR * SR), m = new Float32Array(n);
  const pod = czytajWav('assets/podklad.wav');
  if (pod && pod.probki.length) { const kr = pod.sr / SR; for (let i = 0; i < n; i++) { const t = i / SR; m[i] += 0.45 * Math.min(1, (DUR - t) / 0.8) * Math.min(1, t / 0.15) * (pod.probki[Math.floor(i * kr) % pod.probki.length] || 0); } }
  const dodaj = (t0, fn, dl) => { const a = Math.floor(t0 * SR), b = Math.min(n, a + Math.floor(dl * SR)); for (let i = a; i < b; i++) m[i] += fn((i - a) / SR); };
  const sin = (f, t) => Math.sin(2 * Math.PI * f * t), atak = t => Math.min(1, t / 0.004);
  CZASY.forEach((t0, k) => dodaj(t0, t => 0.3 * atak(t) * Math.exp(-t * 42) * (0.8 * sin(600 + k * 30, t) + 0.3 * sin(300 + k * 15, t)), 0.12));
  dodaj(T_HASLO, t => 0.4 * Math.min(1, t / 0.006) * Math.exp(-t * 2.8) * (sin(784, t) + 0.45 * sin(1175, t) + 0.25 * sin(392, t)) / 1.7, 1.6);
  FAKTY_CZASY.forEach(t0 => dodaj(t0, t => 0.28 * atak(t) * Math.exp(-t * 14) * (sin(523, t) + 0.4 * sin(262, t)), 0.3));
  ODL_CZASY.forEach(t0 => dodaj(t0, t => 0.26 * atak(t) * Math.exp(-t * 18) * (sin(440, t) + 0.3 * sin(220, t)), 0.25));   /* 16.45 — odliczanie */
  if (TIKTOK) { dodaj(T_PYTANIE, t => 0.34 * atak(t) * Math.exp(-t * 6) * sin(523, t), 0.5); dodaj(T_PYTANIE + 0.28, t => 0.34 * atak(t) * Math.exp(-t * 5) * sin(659, t), 0.7); }
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0, 'latin1'); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8, 'latin1'); buf.write('fmt ', 12, 'latin1');
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'latin1'); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, m[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(cel, buf);
  return !!pod;
}

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const n = Math.max(3, SLOWO.length);
  const GAP = n > 9 ? 6 : 10, KW = Math.min(80, Math.floor((660 - (n - 1) * GAP) / n)), KH = Math.round(KW * 1.2), KF = Math.round(KW * 0.76);
  const KRATKI_TOP = 566, KARTA_TOP = KRATKI_TOP + KH + 22, FAKTY_TOP = KARTA_TOP + 150;
  const kratki = SLOWO.split('').map((L, i) => `<div class="kr"><span class="nr">${i + 1}</span><b>${esc(L)}</b></div>`).join('');
  const herb = await pobierz(D.herb, 'assets/herb.png');
  const karta = `<div class="h">${herb ? `<img src="${herb}" alt="" />` : `<div class="tar">${esc(skrot(D.klub))}</div>`}</div>` +
    `<div class="os"><div class="im">${esc(D.nazwa || '')}</div><div class="kl">${esc(D.klub || '')}</div><div class="lg">${esc([D.liga, D.kraj].filter(Boolean).join(' · '))}</div></div>`;
  const fakty = FAKTY.map(f => `<div class="fk"><i>${esc(String(f.etykieta || '').toLocaleUpperCase('pl').slice(0, 24))}</i>${esc(String(f.tekst).slice(0, 64))}</div>`).join('');
  const pytanie = TIKTOK ? `<div id="pytanie"><div class="duzy">ZNAŁEŚ JEGO<br><span class="cz">HISTORIĘ?</span></div><div class="pisz">Pisz w komentarzu ↓</div></div>` : '';
  const socLista = (Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice();
  socLista.sort((a, b) => TIKTOK ? (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok') : (b && b.siec === 'instagram') - (a && a.siec === 'instagram'));
  const map = { DUR: String(DUR), T_OUTRO: String(T_OUTRO), DUR_OUTRO: String(DUR_OUTRO), T_HASLO: String(T_HASLO), T_PYTANIE: String(T_PYTANIE),
    CZASY: JSON.stringify(CZASY), FAKTY_CZASY: JSON.stringify(FAKTY_CZASY), ODL_CZASY: JSON.stringify(ODL_CZASY), KRATKI: kratki, GAP: String(GAP), KW: String(KW), KH: String(KH), KF: String(KF),
    KRATKI_TOP: String(KRATKI_TOP), KARTA_TOP: String(KARTA_TOP), FAKTY_TOP: String(FAKTY_TOP), KARTA: karta, FAKTY: fakty, PYTANIE: pytanie,
    OUTRO_POD: TIKTOK ? 'zagraj w krzyżówkę · codziennie o 6:00' : 'codziennie o 6:00 · ranking i seria dni', SOCIALE: SOC.html(socLista, esc), AUDIO: LP.audio(fs, DUR) };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_0-9]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_0-9]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  /* lektor (tylko z głosem Gemini): hasło, nazwisko z klubem, każdy fakt w chwili, gdy wchodzi, pytanie (TikTok), zaproszenie */
  if (plikLektora && LP.jestGlos(D)) {
    const kto = String(D.nazwa || '').trim();
    LP.zapisz(fs, plikLektora, [
      { t: 0.1, tekst: 'Hasło dnia. Kto to?' }
    ].concat(FAKTY.map((f, k) => ({ t: FAKTY_CZASY[k] + 0.1, tekst: String(f.mow || f.tekst).replace(/\s*→\s*/g, ', ') + '.', napis: napisFaktu(f) }))   /* 15.85 — napis: zapis z planszy */, [
      { t: T_HASLO, tekst: kto ? kto + (D.klub ? ', ' + D.klub + '.' : '.') : '' },   /* 16.45 — nazwisko dopiero po podpowiedziach */
      TIKTOK ? { t: T_PYTANIE + 0.2, tekst: 'Znałeś jego historię? Pisz w komentarzu.' } : null,
      { t: T_OUTRO + 0.3, tekst: 'Krzyżówka dnia na stranieri kropka com kropka pe el.', napis: false }
    ]), DUR);
  }
  dzwiek('assets/dzwiek.wav');
  console.log('wersja: ' + (TIKTOK ? 'TikTok' : 'Stories') + ', liter: ' + SLOWO.length + ', faktów: ' + FAKTY.length + ', długość: ' + DUR + ' s');
})();
