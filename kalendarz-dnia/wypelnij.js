// STRANIERI — wypełnia szablon „Kalendarz dnia” (17.56) danymi z serwera → index.html projektu HyperFrames.
// Obsługuje oba nastroje (zloto | afera), mapę wektorową z wspolne/mapa.js (gdy dane.kraj pasuje),
// automatyczne klipy B-roll z assets/tla/*.mp4 (gdy są wgrane) oraz lektora Gemini + napisy.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
'use strict';
const fs = require('fs'), path = require('path');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;

const LP = require('../wspolne/lektorpl.js');
const SOC = require('../wspolne/sociale.js');
const KR = require('../wspolne/kraje.js');
const MP = require('../wspolne/mapa.js');

const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r2 = x => Math.round(x * 100) / 100;

const afera = String(D.nastroj || '').toLowerCase() === 'afera' || /afera/i.test(String(D.kategoria || ''));
const akcent = afera ? '#E11D34' : '#F2C14E';
const tloGrad = afera
  ? 'radial-gradient(90% 55% at 50% 40%, #262629 0%, #101114 60%, #050507 100%)'
  : 'radial-gradient(90% 55% at 50% 40%, #1B275A 0%, #0B1233 58%, #060A18 100%)';
const auraKolor = afera ? 'rgba(225,29,52,.55)' : 'rgba(242,193,78,.48)';

const hookTxt = String(D.hook || D.tytul || '').trim();
const hakPx = Math.max(54, Math.min(92, Math.floor(110 - hookTxt.length * 0.45)));
const fakty = (Array.isArray(D.fakty) ? D.fakty : []).filter(f => f && f.tekst).slice(0, 3);

/* Mapa (opcjonalnie, gdy kraj rozpoznany przez kraje.js) */
const krajInfo = D.kraj ? KR.kraj({ kraj: D.kraj }) : null;
const mapa = krajInfo ? MP.mapa(krajInfo, path.join(__dirname, '..', 'wspolne', 'mapa.json')) : null;
const sx = mapa ? (mapa.pl[0] + mapa.cel[0]) / 2 : 540;
const sy = mapa ? (mapa.pl[1] + mapa.cel[1]) / 2 : 540;
const mx = mapa ? Math.round(540 - sx) : 0;
const my = mapa ? Math.round(700 - sy) : 0;

/* Opcjonalny klip B-roll MP4 z assets/tla/ (lub ../wspolne/tla/) */
function znajdzBroll() {
  const kandydaci = afera
    ? ['afera.mp4', 'tunel.mp4', 'stadion.mp4']
    : [mapa ? 'lotnisko.mp4' : '', 'stadion.mp4', 'murawa.mp4', 'tunel.mp4'].filter(Boolean);
  for (const kat of ['assets/tla', path.join('..', 'wspolne', 'tla')]) {
    for (const f of kandydaci) {
      const p = path.join(kat, f);
      if (fs.existsSync(p)) return kat === 'assets/tla' ? 'assets/tla/' + f : '../wspolne/tla/' + f;
    }
  }
  return '';
}

/* Oś czasu (22–24.5 s w zależności od liczby faktów) */
const T_HAK_KONIEC = 3.8;
const T_ROK = 4.0;
const T_ROK_KONIEC = 9.6;
const T_FAKTY0 = 9.9;
const KROK_FAKTU = fakty.length === 1 ? 5.2 : fakty.length === 2 ? 4.0 : 3.2;
const T_FAKTY_KONIEC = r2(Math.max(17.5, T_FAKTY0 + Math.max(1, fakty.length) * KROK_FAKTU + 0.5));
const T_OUTRO = T_FAKTY_KONIEC;
const DUR = r2(T_OUTRO + 4.5);

/* Cichy, bezpiskowy dźwięk bazowy (WAV 44,1 kHz mono — miękki impuls niskotonowy przy wejściach) */
const SR = 44100;
function zrobDzwiek(celWav) {
  const n = Math.ceil(DUR * SR), m = new Float32Array(n);
  const impuls = (t0, f, amp, dl) => {
    const a = Math.floor(t0 * SR), b = Math.min(n, a + Math.floor(dl * SR));
    for (let i = a; i < b; i++) {
      const t = (i - a) / SR;
      m[i] += amp * Math.min(1, t / 0.008) * Math.exp(-t * 10) * Math.sin(2 * Math.PI * f * t);
    }
  };
  impuls(0.05, 110, 0.24, 0.35);
  impuls(T_ROK, 146, 0.2, 0.3);
  fakty.forEach((_, idx) => impuls(T_FAKTY0 + idx * KROK_FAKTU, 196, 0.16, 0.25));
  impuls(T_OUTRO, 130, 0.2, 0.35);

  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0, 'latin1'); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8, 'latin1'); buf.write('fmt ', 12, 'latin1');
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'latin1'); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, m[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(celWav, buf);
}

fs.mkdirSync('assets', { recursive: true });
zrobDzwiek('assets/dzwiek.wav');

const brollPlik = znajdzBroll();
const brollHtml = brollPlik
  ? `<video id="broll" class="clip" src="${esc(brollPlik)}" muted playsinline data-start="0" data-duration="${DUR}" data-track-index="0"></video>`
  : '';

const gsapJs = `
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
tl.to('#progFill', { width: '100%', duration: ${DUR}, ease: 'none' }, 0);
tl.fromTo('#swiat', { scale: 1 }, { scale: 1.05, duration: ${DUR}, ease: 'none', transformOrigin: '50% 45%' }, 0);
tl.fromTo('#hak', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, 0);
tl.to('#hak', { opacity: 0, y: -30, duration: 0.3, ease: 'power2.in' }, ${r2(T_HAK_KONIEC - 0.3)});
${mapa ? `
tl.to('#mapaw', { opacity: 0.92, duration: 0.45 }, ${T_ROK});
tl.to('#lot', { attr: { 'stroke-dashoffset': 0 }, duration: 1.1, ease: 'power2.inOut' }, ${r2(T_ROK + 0.25)});
tl.fromTo('#pinIn', { opacity: 0, scale: 0, transformOrigin: '50% 100%' }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, ${r2(T_ROK + 1.1)});
tl.fromTo('#krajTag', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, ${r2(T_ROK + 0.3)});
tl.to('#krajTag', { opacity: 0, duration: 0.25 }, ${r2(T_ROK_KONIEC - 0.25)});
tl.to('#mapaw', { opacity: 0.16, duration: 0.4 }, ${r2(T_ROK_KONIEC - 0.1)});
` : `
tl.fromTo('#rokScena', { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' }, ${T_ROK});
tl.to('#rokScena', { opacity: 0, y: -26, duration: 0.3 }, ${r2(T_ROK_KONIEC - 0.3)});
`}
${fakty.map((_, idx) => {
  const t = r2(T_FAKTY0 + idx * KROK_FAKTU);
  return `tl.fromTo('#fk${idx}', { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, ${t});`;
}).join('\n')}
tl.to('#fakty, #belka, #zrodlo', { opacity: 0, duration: 0.3 }, ${r2(T_OUTRO - 0.25)});
tl.fromTo('#outro', { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, ${T_OUTRO});
window.__timelines["main"] = tl;
tl.seek(0);
`;

const socLista = (Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice();
const faktyHtml = fakty.map((f, idx) => `<div class="fk" id="fk${idx}"><i>${esc(f.etykieta || '')}</i><b>${esc(f.tekst || '')}</b></div>`).join('');

const map = {
  AKCENT: akcent,
  TLO_GRAD: tloGrad,
  AURA_KOLOR: auraKolor,
  BROLL_FILTR: afera ? ';filter:grayscale(1) contrast(1.2)' : '',
  MX: String(mx),
  MY: String(my),
  SX: String(r2(sx)),
  SY: String(r2(sy)),
  HAK_PX: String(hakPx),
  ROOT_KLASA: afera ? 'afera' : '',
  DUR: String(DUR),
  BROLL_VIDEO: brollHtml,
  MAPA_HTML: mapa ? `<div id="mapaw">${mapa.svg}</div>` : '',
  AUDIO: LP.audio(fs, DUR),
  TEMAT: esc((D.hit ? '★ HIT · ' : 'TEGO DNIA · ') + (D.dataKrotka || D.dzien || '')),
  HAK_KICKER: esc((D.dataPL || D.dzien || 'HISTORIA') + (D.kategoria ? ' · ' + D.kategoria : '')),
  HOOK: esc(hookTxt),
  ROK_DUZY: esc(D.rok || D.dataKrotka || 'HISTORIA'),
  ROK_POD: esc(D.tytul || D.kategoria || ''),
  KRAJ_TAG: esc(krajInfo ? (krajInfo.w || krajInfo.nazwa.toUpperCase()) : ''),
  FAKTY: faktyHtml,
  BELKA_IKONA: esc(D.rok || D.dataKrotka || 'STR'),
  BELKA_KAT: esc([D.kategoria, D.dataPL].filter(Boolean).join(' · ')),
  BELKA_TYT: esc(D.tytul || ''),
  BELKA_LICZBA: esc(D.rok || D.dataKrotka || 'HIT'),
  BELKA_POD: esc(D.hit ? 'FLAGOWA ROCZNICA' : (D.kraj || 'ARCHIWUM')),
  ZRODLO: esc(D.zrodlo ? 'Źródło: ' + D.zrodlo : 'Kalendarz historyczny · stranieri.com.pl'),
  CTA: esc(D.cta || 'Znałeś tę historię?'),
  SOCIALE: SOC.html(socLista, esc),
  GSAP_JS: gsapJs
};

let h = fs.readFileSync(szablon, 'utf8');
Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
if (/\{\{[A-Z_0-9]+\}\}/.test(h)) {
  console.error('Niewypełnione pola:', h.match(/\{\{[A-Z_0-9]+\}\}/g).join(', '));
  process.exit(1);
}
fs.writeFileSync(cel, h);

if (plikLektora) {
  const zdania = [
    { t: 0.15, tekst: String(D.hookMow || D.hook || D.tytul || ''), napis: hookTxt },
    { t: T_ROK + 0.1, tekst: (D.dataPL ? D.dataPL + ' w historii piłki. ' : '') + (D.tytul || ''), napis: (D.dataPL ? D.dataPL + ': ' : '') + (D.tytul || '') }
  ].concat(fakty.map((f, idx) => ({
    t: r2(T_FAKTY0 + idx * KROK_FAKTU + 0.1),
    tekst: String(f.mow || f.tekst || ''),
    napis: String(f.tekst || '')
  })), [
    { t: T_OUTRO + 0.15, tekst: String(D.cta || 'Znałeś tę historię? Pisz w komentarzu.') + ' Obserwuj Stranieri.', napis: false }
  ]);
  LP.zapisz(fs, plikLektora, zdania, DUR);
}

console.log('kalendarz-dnia: ' + (D.dzien || '') + ', nastrój=' + (afera ? 'afera' : 'zloto') + ', mapa=' + (mapa ? krajInfo.kod : 'brak') + ', długość=' + DUR + 's');
