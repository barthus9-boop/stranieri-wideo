// STRANIERI — „Hasło → historia” w stylu E (16.51; decyzja bartka 14 XII: próbka E — „Tak, to wzór”).
// Wspólny układ: ../wspolne/zgadywanka-e.js. Zegar 8 s; fakty kariery po kolei w karcie (etykieta złotem) co 2 s;
// podpowiedzi: kraj z lotem z Polski (2,5 s), liga (4,5 s), „N liter · na »X«” i pierwsza litera (6,5 s) → 8,5 s „CZAS!”
// → koszulka z nazwiskiem i litery → pętla (12,5 s). Bez lektora i napisów (decyzja z 14 XII: rolka mówi obrazem).
// Wywołuje wypelnij.js, gdy dane.wersja = „e”.
'use strict';
const fs = require('fs'), path = require('path');
const ZE = require('../wspolne/zgadywanka-e.js'), KR = require('../wspolne/kraje.js'), MAPA = require('../wspolne/mapa.js'), LP = require('../wspolne/lektorpl.js');
const { esc } = ZE;

module.exports = async function wypelnijE(szablon, D, cel) {
  fs.mkdirSync('assets', { recursive: true });
  ZE.sfx(__dirname);
  const SEK = 8, TC = 8.5, DUR = 12.5;
  const TIKTOK = D.tiktok === true;
  const slowo = String(D.slowo || '').toLocaleUpperCase('pl').replace(/[^A-ZĄĆĘŁŃÓŚŹŻ]/g, '').slice(0, 12);
  const n = Math.max(3, [...slowo].length || 3);
  const pierwsza = [...slowo][0] || '';
  const [herb, koszulka] = await Promise.all([ZE.pobierz(D.herb, 'assets/herb-e.png'), ZE.pobierz(D.koszulka, 'assets/koszulka-e.png')]);
  const kraj = KR.kraj({ kraj: D.kraj });
  const mapa = kraj ? MAPA.mapa(kraj, path.join(__dirname, '..', 'wspolne', 'mapa.json')) : null;
  const FAKTY = (Array.isArray(D.fakty) ? D.fakty : []).filter(f => f && f.tekst).slice(0, 4);
  const defSeq = FAKTY.map((f, k) => ({ t: 0.5 + k * 2, et: String(f.etykieta || '') + ':', tekst: String(f.tekst).slice(0, 64) }));
  const chipy = [];
  if (D.kraj) chipy.push({ t: 2.5, html: ZE.chipKraju(KR, D.kraj) });
  if (D.liga) chipy.push({ t: 4.5, html: `<span>${esc(D.liga)}</span>` });
  if (pierwsza) chipy.push({ t: 6.5, html: `<span>${esc(n + ' ' + ZE.odm(n, 'litera', 'litery', 'liter') + ' · na „' + pierwsza + '”')}</span>` });
  const h = ZE.buduj({
    dur: DUR, tCzas: TC, kicker: 'NASZ ZA GRANICĄ · KTO TO?', tytul: ['HASŁO', 'HISTORIA'],
    def: 'Kto to? Jedna kariera w czterech zdaniach.', defEtykieta: 'ZGADNIJ PO HISTORII', defSeq, n, slowo,
    odkryte: pierwsza ? [{ i: 0, t: 6.5 }] : [], zegar: { start: 0.5, sekund: SEK },
    herb, skrot: ZE.skrot(D.klub), chipy, mapa, tLotu: 2.5, odslona: true, koszulka,
    podpis: String(D.nazwa || ''),
    cta: TIKTOK ? 'Znałeś jego historię? Pisz w komentarzu' : 'Zgadłeś? Napisz w komentarzu',
    audio: LP.audio(fs, DUR)
  });
  fs.writeFileSync(cel, h);
  console.log('styl E, liter: ' + n + ', faktów: ' + FAKTY.length + ', długość: ' + DUR + ' s');
};
