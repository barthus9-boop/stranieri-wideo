// STRANIERI — wypełnia szablon „Litera po literze” (15.74) danymi z serwera → index.html projektu HyperFrames.
// Dwie wersje (pole `odslona`): Stories — do ostatniej litery + karta; TikTok — bez 2 ostatnich liter (serwer ich nawet nie wysyła).
// Dźwięk: assets/dzwiek.wav = nasz podkład (od 15.21 cisza) + miękkie „pyk” przy każdej literze + dzwonek na końcu (synteza,
// bez wysokich tonów — 15.21: bartek nie chciał „piszczącego dźwięku”).
// Herb pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie); bez herbu — tarcza ze skrótem.
// Użycie: node wypelnij.js szablon.html dane.json index.html
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
const LP = require('../wspolne/lektorpl.js');   /* 15.75 — lektor głosem Gemini (gdy serwer poda głos) */
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').zagadkaBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
/* 16.51 — styl E (decyzja bartka 14 XII: próbka E — „Tak, to wzór”): wspólny układ wspolne/zgadywanka-e.js */
if (String(D.wersja || '').toLowerCase() === 'e') { require('./wypelnij-e.js')(szablon, D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;
const SOC = require('../wspolne/sociale.js');

/* ── czas (s) ── */
const ODSLONA = D.odslona !== false;
const T0 = 1.0, KROK = 1.5;
const ODK = (Array.isArray(D.odkryte) ? D.odkryte : []).filter(x => x && x.i >= 0 && x.l).slice(0, 12);
const CZASY = ODK.map((_, k) => +(T0 + k * KROK).toFixed(2));
const T_KONIEC = +((CZASY.length ? CZASY[CZASY.length - 1] : T0) + 0.9).toFixed(2);
const T_OUTRO = +(T_KONIEC + (ODSLONA ? 3.4 : 3.0)).toFixed(2);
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
  /* „pyk” przy literze: 600–950 Hz, coraz wyżej (napięcie), miękki zanik */
  CZASY.forEach((t0, k) => dodaj(t0, t => 0.42 * atak(t) * Math.exp(-t * 38) * (0.8 * sin(600 + k * 40, t) + 0.3 * sin(300 + k * 20, t)), 0.14));
  /* koniec: dzwonek G5 + D6 (Stories) albo dwa niższe tony „?” (TikTok) */
  if (ODSLONA) dodaj(T_KONIEC, t => 0.42 * Math.min(1, t / 0.006) * Math.exp(-t * 2.6) * (sin(784, t) + 0.45 * sin(1175, t) + 0.25 * sin(392, t)) / 1.7, 1.8);
  else { dodaj(T_KONIEC, t => 0.36 * atak(t) * Math.exp(-t * 6) * sin(523, t), 0.5); dodaj(T_KONIEC + 0.28, t => 0.36 * atak(t) * Math.exp(-t * 5) * sin(659, t), 0.7); }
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
  const n = Math.max(3, Math.min(12, +D.litery || 0));
  const GAP = n > 9 ? 6 : 10, KW = Math.min(84, Math.floor((660 - (n - 1) * GAP) / n)), KH = Math.round(KW * 1.22), KF = Math.round(KW * 0.78);
  const naPoz = {}; ODK.forEach((x, k) => { naPoz[x.i] = { l: String(x.l).toLocaleUpperCase('pl').slice(0, 1), t: CZASY[k] }; });
  const kratki = Array.from({ length: n }, (_, i) => { const x = naPoz[i];
    return x ? `<div class="kr" data-t="${x.t}"><span class="nr">${i + 1}</span><b>${esc(x.l)}</b></div>` : `<div class="kr${ODSLONA ? '' : ' brak'}"><span class="nr">${i + 1}</span><b></b></div>`; }).join('');
  const ILE_TOP = 636 + KH + 12, PODP_TOP = ILE_TOP + 46;
  /* podpowiedzi: pierwsza od 0 s, druga po 2. literze, trzecia po 4. (gdy liter mniej — przed końcem) */
  const P = (Array.isArray(D.podpowiedzi) ? D.podpowiedzi : []).filter(Boolean).slice(0, 3);
  const pc = P.map((_, k) => k === 0 ? 0 : +Math.min(T_KONIEC - 0.8, (CZASY[Math.min(CZASY.length - 1, k * 2)] || T0) + 0.6).toFixed(2));
  const ET = ['PODPOWIEDŹ 1', 'PODPOWIEDŹ 2', 'PODPOWIEDŹ 3'];
  const podp = P.map((x, k) => `<div class="pd${k === 0 ? ' p0' : ''}"><i>${ET[k]}</i>${esc(String(x).slice(0, 70))}</div>`).join('');
  let koniec = '';
  if (ODSLONA) {
    const herb = await pobierz(D.herb, 'assets/herb.png');
    const s = D.sezon || {}, me = +s.mecze || 0, go = +s.gole || 0, as = +s.asysty || 0;
    const sez = [me ? `<b>${me}</b> ${odm(me, 'mecz', 'mecze', 'meczów')}` : '', go ? `<b>${go}</b> ${odm(go, 'gol', 'gole', 'goli')}` : '', as ? `<b>${as}</b> ${odm(as, 'asysta', 'asysty', 'asyst')}` : ''].filter(Boolean).join(' · ');
    koniec = `<div id="karta"><div class="h">${herb ? `<img src="${herb}" alt="" />` : `<div class="tar">${esc(skrot(D.klub))}</div>`}</div>` +
      `<div class="os"><div class="im">${esc(D.nazwa || '')}</div><div class="kl">${esc(D.klub || '')}</div><div class="lg">${esc([D.liga, D.kraj].filter(Boolean).join(' · '))}</div>` +
      (sez ? `<div class="sz">w sezonie: ${sez}</div>` : '') + `</div></div><div id="ktoto"></div>`;
  } else {
    koniec = `<div id="ktoto"><div class="duzy">DOKOŃCZYSZ<span class="cz">?</span></div><div class="pisz">Pisz w komentarzu ↓</div><div class="male">brakuje ${n - ODK.length} ${odm(n - ODK.length, 'litery', 'liter', 'liter')} · odpowiedź w przypiętym komentarzu</div></div><div id="karta"></div>`;
  }
  const socLista = (Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice();
  if (!ODSLONA) socLista.sort((a, b) => (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok'));
  else socLista.sort((a, b) => (b && b.siec === 'instagram') - (a && a.siec === 'instagram'));
  const map = { DUR: String(DUR), T_OUTRO: String(T_OUTRO), DUR_OUTRO: String(DUR_OUTRO), T_KONIEC: String(T_KONIEC), ODSLONA: ODSLONA ? 'true' : 'false',
    CZASY: JSON.stringify(CZASY), PODP_CZASY: JSON.stringify(pc), KRATKI: kratki, GAP: String(GAP), KW: String(KW), KH: String(KH), KF: String(KF),
    ILE_TOP: String(ILE_TOP), PODP_TOP: String(PODP_TOP), ILE: n + ' ' + odm(n, 'litera', 'litery', 'liter') + ' · nazwisko', PODPOWIEDZI: podp, KONIEC_SCENY: koniec,
    OUTRO_POD: ODSLONA ? 'codziennie o 6:00 · ranking i seria dni' : 'odpowiedź w komentarzu · krzyżówka codziennie o 6:00', SOCIALE: SOC.html(socLista, esc), AUDIO: LP.audio(fs, DUR) };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_0-9]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_0-9]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  /* 15.75 — lektor (tylko z głosem Gemini): wstęp, podpowiedzi w chwili, gdy wchodzą, odpowiedź (Stories) albo zaproszenie (TikTok) */
  if (plikLektora && LP.jestGlos(D)) {
    const kto = String(D.nazwa || '').trim();
    LP.zapisz(fs, plikLektora, [
      { t: 0.1, tekst: 'Litera po literze. Zgadnij, kto to.' }
    ].concat(P.map((x, k) => ({ t: k === 0 ? 2.0 : pc[k] + 0.1, tekst: String(x).replace(/:\s*/, ': ') + '.' })), [
      { t: T_KONIEC, tekst: ODSLONA ? (kto ? 'To ' + kto + '!' : '') : 'Dokończysz? Pisz w komentarzu.' },
      { t: T_OUTRO + 0.3, tekst: 'Krzyżówka dnia na stranieri kropka com kropka pe el.' }
    ]), DUR);
  }
  dzwiek('assets/dzwiek.wav');
  console.log('odsłona: ' + (ODSLONA ? 'tak' : 'nie') + ', liter: ' + n + ', odkrytych: ' + ODK.length + ', długość: ' + DUR + ' s');
})();
