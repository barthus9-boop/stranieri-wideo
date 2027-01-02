// STRANIERI — wypełnia szablon „Masz 5 sekund” (15.72, Krzyżówka STRANIERI) danymi z serwera → index.html projektu HyperFrames.
// Dwie wersje z jednego szablonu (pole `odslona`): Stories — z odsłoną nazwiska; TikTok — bez odsłony („Kto to? Pisz w komentarzu”).
// Dźwięk: assets/dzwiek.wav = nasz podkład (assets/podklad.wav, ciszej) + tykanie przy każdej sekundzie odliczania + „ding” na koniec
// i ciche „pyk” przy literach odsłony. Efekty liczone tutaj (syntezą), bez cudzych plików i licencji. Miękkie, bez wysokich
// tonów (15.21: bartek nie chciał „piszczącego dźwięku”; podkład od 15.21 to cisza — wtedy słychać same efekty).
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
const KR = require('../wspolne/kraje.js');   /* 16.20 — flaga we wskazówce (wersja B) */
const V2 = String(D.wersja || '').toLowerCase() === 'b';   /* 16.20 — test A/B (dane.wersja: "a" | "b"; brak = A) */

/* ── czas (s) ── */
const KROK_ODSLONY = V2 ? 0.06 : 0.09;   /* 16.20 — w wersji B litery wskakują szybciej */
const T0 = 0.9;                       /* „5” na zegarze; potem co sekundę */
const T_KONIEC = T0 + 5;              /* „CZAS!” */
const ODSLONA = D.odslona !== false;
const T_OUTRO = ODSLONA ? 10.5 : 9.0;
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
  if (pod && pod.probki.length) {
    const kr = pod.sr / SR;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      /* podkład ciszej w czasie odliczania (słychać zegar), wyciszenie na końcu */
      const g = (t >= T0 - 0.2 && t < T_KONIEC + 0.3 ? 0.32 : 0.55) * Math.min(1, (DUR - t) / 0.8) * Math.min(1, t / 0.15);
      m[i] += g * (pod.probki[Math.floor(i * kr) % pod.probki.length] || 0);
    }
  }
  const dodaj = (t0, fn, dl) => { const a = Math.floor(t0 * SR), b = Math.min(n, a + Math.floor(dl * SR)); for (let i = a; i < b; i++) m[i] += fn((i - a) / SR); };
  /* 15.21 — bartek: „piszczący dźwięk” → efekty MIĘKKIE: same niskie i średnie tony (bez szumu, nic powyżej ~1,2 kHz) */
  const sin = (f, t) => Math.sin(2 * Math.PI * f * t);
  const atak = t => Math.min(1, t / 0.003);
  /* tik-tak: drewienko (1 kHz + 500 Hz), krótki zanik; ostatnie dwa mocniejsze */
  for (let i = 0; i < 5; i++) {
    const g = i >= 3 ? 0.55 : 0.42;
    dodaj(T0 + i, t => g * atak(t) * Math.exp(-t * 70) * (0.7 * sin(1000, t) + 0.5 * sin(500, t)), 0.1);
    dodaj(T0 + i + 0.5, t => 0.22 * atak(t) * Math.exp(-t * 80) * (0.7 * sin(760, t) + 0.4 * sin(380, t)), 0.08);
  }
  /* ding: miękki dzwonek G5 + D6 (784 / 1175 Hz) z długim zanikiem */
  dodaj(T_KONIEC, t => 0.42 * Math.min(1, t / 0.006) * Math.exp(-t * 2.6) * (sin(784, t) + 0.45 * sin(1175, t) + 0.25 * sin(392, t)) / 1.7, 1.8);
  /* odsłona: ciche „pyk” przy każdej literze (550–900 Hz) */
  if (ODSLONA) for (let i = 0; i < (+D.litery || 0); i++) dodaj(T_KONIEC + 0.15 + i * KROK_ODSLONY, t => 0.22 * atak(t) * Math.exp(-t * 55) * sin(550 + i * 40, t), 0.08);
  /* 16.20 — wersja B: ostatnie 2 s tykanie przyspiesza (ćwierć sekundy) i „pyk” przy wskazówkach */
  if (V2) {
    for (let k = 0; k < 4; k++) dodaj(T0 + 3.25 + k * 0.5, t => 0.2 * atak(t) * Math.exp(-t * 85) * (0.7 * sin(900, t) + 0.4 * sin(450, t)), 0.07);
    [T0 + 1, T0 + 2].forEach(tw => dodaj(tw + 0.02, t => 0.26 * atak(t) * Math.exp(-t * 40) * (sin(660, t) + 0.5 * sin(990, t)) / 1.5, 0.15));
  }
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
  const n = Math.max(3, Math.min(12, +D.litery || String(D.slowo || '').length || 0));
  const slowo = ODSLONA ? String(D.slowo || '').toLocaleUpperCase('pl') : '';
  const pierwsza = String(D.pierwsza || slowo[0] || '').toLocaleUpperCase('pl').slice(0, 1);
  /* kratki: do 660 px szerokości, największe, jakie się zmieszczą (max 84 px) */
  const GAP = n > 9 ? 6 : 10, KW = Math.min(84, Math.floor((660 - (n - 1) * GAP) / n)), KH = Math.round(KW * 1.22), KF = Math.round(KW * 0.78);
  const ostatnia = String(D.ostatnia || (slowo ? slowo[slowo.length - 1] : '') || '').toLocaleUpperCase('pl').slice(0, 1);
  /* 16.20 — wersja B: kratki do 840 px (max 96 px), ostatnia litera przy „1” */
  const GAP2 = n > 9 ? 8 : 12, KW2 = Math.min(96, Math.floor((840 - (n - 1) * GAP2) / n)), KH2 = Math.round(KW2 * 1.22), KF2 = Math.round(KW2 * 0.78);
  const kw = V2 ? KW2 : KW, kh = V2 ? KH2 : KH;
  const kratki = Array.from({ length: n }, (_, i) => `<div class="kr${i === 0 ? ' p' : ''}${V2 && i === n - 1 && ostatnia ? ' o' : ''}"${V2 ? ` style="width:${KW2}px;height:${KH2}px"` : ''}><span class="nr">${i + 1}</span><b${V2 ? ` style="font-size:${KF2}px"` : ''}>${esc(i === 0 ? pierwsza : (slowo[i] || (V2 && i === n - 1 ? ostatnia : '')))}</b></div>`).join('');
  const KRATKI_TOP = 892, ILE_TOP = KRATKI_TOP + KH + 14;
  const def = String(D.def || '').slice(0, 160);
  const DEF_PX = def.length > 95 ? 38 : def.length > 65 ? 42 : 46;
  const DEF_PX2 = def.length > 95 ? 42 : def.length > 65 ? 46 : 52;
  /* 16.20 — wersja B: pionowy układ (def ~536, kratki, wskazówki, zegar) — środek kadru między paskami IG */
  const linieDef = Math.ceil(def.length / (DEF_PX2 > 46 ? 30 : DEF_PX2 > 42 ? 34 : 38));
  const KRATKI_TOP2 = 536 + 64 + linieDef * Math.round(DEF_PX2 * 1.18) + 60;
  const ILE_TOP2 = KRATKI_TOP2 + KH2 + 14, WSK_TOP = ILE_TOP2 + 60, ZEGAR_TOP = WSK_TOP + 132 + 54;
  const CZAS_TOP = ZEGAR_TOP + 70, KARTA_TOP = WSK_TOP - 10;
  let wskazowki = '', seria = '';
  if (V2) {
    const herbW = await pobierz(D.herb, 'assets/herb-w.png');
    const kr = KR.kraj({ kraj: D.kraj });
    const liga = String(D.liga || '').slice(0, 40);
    wskazowki = `<div class="wk" id="wk-herb"><span class="et">KLUB</span><span class="q">?</span><span class="co">${herbW ? `<img src="${herbW}" alt="" />` : `<span class="tar">${esc(skrot(D.klub))}</span>`}</span></div>` +
      `<div class="wk" id="wk-liga"><span class="et">LIGA</span><span class="q">?</span><span class="co">${kr ? `<span class="fl" style="background:${KR.gradient(kr).replace(/"/g, '&quot;')}"></span>` : ''}<span>${esc(liga || (kr ? kr.nazwa : ''))}</span></span></div>`;
    const nr = +D.nr || 0, poz = String(D.poziom || '').toLocaleUpperCase('pl').slice(0, 12);
    seria = [nr ? '<b>#' + nr + '</b>' : '', poz, 'KRZYŻÓWKA STRANIERI'].filter(Boolean).join(' · ');
  }
  let koniec = '';
  if (ODSLONA) {
    const herb = await pobierz(D.herb, 'assets/herb.png');
    const s = D.sezon || {}, me = +s.mecze || 0, go = +s.gole || 0, as = +s.asysty || 0;
    const sez = [me ? `<b>${me}</b> ${odm(me, 'mecz', 'mecze', 'meczów')}` : '', go ? `<b>${go}</b> ${odm(go, 'gol', 'gole', 'goli')}` : '', as ? `<b>${as}</b> ${odm(as, 'asysta', 'asysty', 'asyst')}` : ''].filter(Boolean).join(' · ');
    const imie = [D.imie, slowo ? slowo.charAt(0) + slowo.slice(1).toLocaleLowerCase('pl') : ''].filter(Boolean).join(' ');
    koniec = `<div id="karta"><div class="h">${herb ? `<img src="${herb}" alt="" />` : `<div class="tar">${esc(skrot(D.klub))}</div>`}</div>` +
      `<div class="os"><div class="im">${esc(D.nazwa || imie)}</div><div class="kl">${esc(D.klub || '')}</div><div class="lg">${esc([D.liga, D.kraj].filter(Boolean).join(' · '))}</div>` +
      (sez ? `<div class="sz">w sezonie: ${sez}</div>` : '') + `</div></div><div id="ktoto"></div>`;
  } else {
    koniec = `<div id="ktoto"><div class="duzy">KTO <span class="cz">TO?</span></div><div class="pisz">Pisz w komentarzu ↓</div><div class="male">odpowiedź w przypiętym komentarzu</div></div><div id="karta"></div>`;
  }
  const socLista = (Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice();
  if (!ODSLONA) socLista.sort((a, b) => (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok'));   /* TikTok pierwszy */
  else socLista.sort((a, b) => (b && b.siec === 'instagram') - (a && a.siec === 'instagram'));   /* Stories: Instagram pierwszy */
  const map = {
    DUR: String(DUR), T_OUTRO: String(T_OUTRO), DUR_OUTRO: String(DUR_OUTRO), T0: String(T0), T_KONIEC: String(T_KONIEC), ODSLONA: ODSLONA ? 'true' : 'false',
    DEF: esc(def), DEF_PX: String(DEF_PX),
    /* 16.20 — wersja B */ KLASA: V2 ? 'v2' : '', V2: V2 ? 'true' : 'false', SERIA: seria, WSKAZOWKI: wskazowki, DEF_PX2: String(DEF_PX2),
    KRATKI_TOP2: String(KRATKI_TOP2), GAP2: String(GAP2), ILE_TOP2: String(ILE_TOP2), WSK_TOP: String(WSK_TOP), ZEGAR_TOP: String(ZEGAR_TOP), CZAS_TOP: String(CZAS_TOP), KARTA_TOP: String(KARTA_TOP), KRATKI: kratki, KRATKI_TOP: String(KRATKI_TOP), ILE_TOP: String(ILE_TOP), GAP: String(GAP), KW: String(KW), KH: String(KH), KF: String(KF),
    ILE: n + ' ' + odm(n, 'litera', 'litery', 'liter') + ' · nazwisko',
    KONIEC_SCENY: koniec,
    OUTRO_1: 'KRZYŻÓWKA', OUTRO_2: 'DNIA',
    OUTRO_POD: ODSLONA ? 'codziennie o 6:00 · ranking i seria dni' : 'odpowiedź w komentarzu · krzyżówka codziennie o 6:00',
    SOCIALE: SOC.html(socLista, esc),
    AUDIO: LP.audio(fs, DUR)
  };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_0-9]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_0-9]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  /* 15.75 — lektor (tylko z głosem Gemini): zaproszenie, „Czas!”, odpowiedź (Stories) albo „pisz w komentarzu” (TikTok) */
  if (plikLektora && LP.jestGlos(D)) {
    const kto = String(D.nazwa || '').trim();
    LP.zapisz(fs, plikLektora, [
      { t: 0.1, tekst: 'Masz pięć sekund. Kto to?' },
      { t: T_KONIEC, tekst: ODSLONA ? (kto ? 'Czas! To ' + kto + '.' : 'Czas!') : 'Czas! Kto to? Pisz w komentarzu.' },
      { t: T_OUTRO + 0.3, tekst: 'Krzyżówka dnia na stranieri kropka com kropka pe el.' }
    ], DUR);
  }
  const zPodkladem = dzwiek('assets/dzwiek.wav');
  console.log('wersja: ' + (V2 ? 'B' : 'A') + ', odsłona: ' + (ODSLONA ? 'tak' : 'nie') + ', liter: ' + n + ', długość: ' + DUR + ' s, podkład: ' + (zPodkladem ? 'tak' : 'brak (same efekty)'));
})();
