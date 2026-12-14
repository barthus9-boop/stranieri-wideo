// STRANIERI — „Masz 5 sekund” w stylu E (16.51; decyzja bartka 14 XII: próbka E — „Tak, to wzór”).
// Wspólny układ: ../wspolne/zgadywanka-e.js. Oś: 0,5 s zegar 5 s (herb wyostrza się co sekundę) → podpowiedzi co sekundę
// (1,5 s kraj z lotem z Polski, 2,5 s liga · pozycja, 3,5 s wiek i pierwsza litera) → 5,5 s „CZAS!” (błysk, wstrząs)
// → Stories: koszulka z nazwiskiem i litery; TikTok (bez odsłony): „KTO TO? Pisz w komentarzu” → pętla (9,5 s).
// Wywołuje wypelnij.js, gdy dane.wersja = „e”. Lektor (głos Gemini) jak dotąd: lektor.json pod tę oś.
'use strict';
const fs = require('fs'), path = require('path');
const ZE = require('../wspolne/zgadywanka-e.js'), KR = require('../wspolne/kraje.js'), MAPA = require('../wspolne/mapa.js'), LP = require('../wspolne/lektorpl.js');
const { esc } = ZE;

module.exports = async function wypelnijE(szablon, D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  ZE.sfx(__dirname);
  const ODSLONA = D.odslona !== false;
  const DUR = 9.5, TC = 5.5;
  const slowo = ODSLONA ? String(D.slowo || '').toLocaleUpperCase('pl') : '';
  const n = Math.max(3, Math.min(12, +D.litery || [...slowo].length || 0));
  const [herb, koszulka] = await Promise.all([ZE.pobierz(D.herb, 'assets/herb-e.png'), ODSLONA ? ZE.pobierz(D.koszulka, 'assets/koszulka-e.png') : Promise.resolve('')]);
  const kraj = KR.kraj({ kraj: D.kraj });
  const mapa = kraj ? MAPA.mapa(kraj, path.join(__dirname, '..', 'wspolne', 'mapa.json')) : null;
  const chipy = [];
  if (D.kraj) chipy.push({ t: 1.5, html: ZE.chipKraju(KR, D.kraj) });
  const lp = [D.liga, D.pozycja].filter(Boolean).join(' · ');
  if (lp) chipy.push({ t: 2.5, html: `<span>${esc(lp)}</span>` });
  if (+D.wiek > 0) chipy.push({ t: 3.5, html: `<span>${esc(+D.wiek + ' ' + ZE.lat(+D.wiek))}</span>` });
  const pierwsza = String(D.pierwsza || [...slowo][0] || '').toLocaleUpperCase('pl');
  const litery = Array.from({ length: n }, (_, i) => ODSLONA ? [...slowo][i] || '' : i === 0 ? pierwsza : '');
  const h = ZE.buduj({
    dur: DUR, tCzas: TC, kicker: 'KRZYŻÓWKA STRANIERI', tytul: ['MASZ', '5 SEKUND'],
    def: D.def, defEtykieta: 'KTO TO? · NASZ ZA GRANICĄ', n, slowo, litery, pierwsza,
    odkryte: pierwsza ? [{ i: 0, t: 3.5 }] : [], zegar: { start: 0.5, sekund: 5 },
    herb, skrot: ZE.skrot(D.klub), chipy, mapa, tLotu: 1.5, odslona: ODSLONA, koszulka,
    podpis: ODSLONA ? String(D.nazwa || '') : '',
    cta: ODSLONA ? 'Zgadłeś? Napisz w komentarzu' : 'Odpowiedź w przypiętym komentarzu',
    audio: LP.audio(fs, DUR)
  });
  fs.writeFileSync(cel, h);
  if (plikLektora && LP.jestGlos(D)) {
    const kto = String(D.nazwa || '').trim();
    LP.zapisz(fs, plikLektora, [
      { t: 0.1, tekst: 'Masz pięć sekund. Kto to?' },
      { t: TC, tekst: ODSLONA ? (kto ? 'Czas! To ' + kto + '.' : 'Czas!') : 'Czas! Kto to? Pisz w komentarzu.' }
    ], DUR);
  }
  console.log('styl E, odsłona: ' + (ODSLONA ? 'tak' : 'nie') + ', liter: ' + n + ', długość: ' + DUR + ' s');
};
