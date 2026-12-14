// STRANIERI — „Litera po literze” w stylu E (16.51; decyzja bartka 14 XII: próbka E — „Tak, to wzór”).
// Wspólny układ: ../wspolne/zgadywanka-e.js. Litery co sekundę w kolejności od serwera (najwyżej 10), zegar tyle sekund,
// ile liter; podpowiedzi: kraj z lotem z Polski, liga · pozycja, sezon → „CZAS!” → Stories: koszulka z nazwiskiem i reszta liter;
// TikTok (bez 2 ostatnich liter, serwer ich nie wysyła): „KTO TO? Pisz w komentarzu” → pętla.
// Wywołuje wypelnij.js, gdy dane.wersja = „e”. Lektor (głos Gemini) jak dotąd: lektor.json pod tę oś.
'use strict';
const fs = require('fs'), path = require('path');
const ZE = require('../wspolne/zgadywanka-e.js'), KR = require('../wspolne/kraje.js'), MAPA = require('../wspolne/mapa.js'), LP = require('../wspolne/lektorpl.js');
const { esc } = ZE;

module.exports = async function wypelnijE(szablon, D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  ZE.sfx(__dirname);
  const ODSLONA = D.odslona !== false;
  const n = Math.max(3, Math.min(12, +D.litery || 0));
  const ODK = (Array.isArray(D.odkryte) ? D.odkryte : []).filter(x => x && x.i >= 0 && x.i < n && x.l).slice(0, 12);
  const kroki = Math.min(10, ODK.length), T0 = 0.5;
  const TC = T0 + Math.max(3, kroki), DUR = TC + 4;
  const L = Array.from({ length: n }, () => '');
  ODK.forEach(x => { L[x.i] = String(x.l).toLocaleUpperCase('pl'); });
  const odkryte = ODK.slice(0, kroki).map((x, k) => ({ i: x.i, t: T0 + k }));
  const slowo = ODSLONA ? L.join('') : '';
  const [herb, koszulka] = await Promise.all([ZE.pobierz(D.herb, 'assets/herb-e.png'), ODSLONA ? ZE.pobierz(D.koszulka, 'assets/koszulka-e.png') : Promise.resolve('')]);
  const kraj = KR.kraj({ kraj: D.kraj });
  const mapa = kraj ? MAPA.mapa(kraj, path.join(__dirname, '..', 'wspolne', 'mapa.json')) : null;
  const s = D.sezon || null;
  const chipy = [];
  if (D.kraj) chipy.push({ t: T0 + 1, html: ZE.chipKraju(KR, D.kraj) });
  const lp = [D.liga, D.pozycja].filter(Boolean).join(' · ');
  if (lp) chipy.push({ t: T0 + 3, html: `<span>${esc(lp)}</span>` });
  if (s && s.mecze != null) chipy.push({ t: T0 + 5, html: `<span>${esc(s.mecze + ' ' + ZE.odm(+s.mecze, 'mecz', 'mecze', 'meczów') + ' · ' + (+s.gole || 0) + ' ' + ZE.odm(+s.gole || 0, 'gol', 'gole', 'goli'))}</span>` });
  const ch = chipy.filter(c => c.t < TC - 0.4);
  const h = ZE.buduj({
    dur: DUR, tCzas: TC, kicker: 'ZGADNIJ NASZEGO', tytul: ['LITERA', 'PO LITERZE'],
    def: 'Co sekundę jedna litera. Zgadniesz przed końcem?', defEtykieta: 'KTO TO? · NASZ ZA GRANICĄ', n, slowo, litery: L,
    odkryte, zegar: { start: T0, sekund: Math.max(3, kroki) },
    herb, skrot: ZE.skrot(D.klub), chipy: ch, mapa, tLotu: T0 + 1, odslona: ODSLONA, koszulka,
    podpis: ODSLONA ? String(D.nazwa || '') : '',
    cta: ODSLONA ? 'Zgadłeś? Napisz w komentarzu' : 'Odpowiedź w przypiętym komentarzu',
    audio: LP.audio(fs, DUR)
  });
  fs.writeFileSync(cel, h);
  if (plikLektora && LP.jestGlos(D)) {
    const kto = String(D.nazwa || '').trim();
    LP.zapisz(fs, plikLektora, [
      { t: 0.1, tekst: 'Litera po literze. Zgadnij, kto to.' },
      { t: TC, tekst: ODSLONA ? (kto ? 'Czas! To ' + kto + '.' : 'Czas!') : 'Czas! Dokończysz? Pisz w komentarzu.' }
    ], DUR);
  }
  console.log('styl E, odsłona: ' + (ODSLONA ? 'tak' : 'nie') + ', liter: ' + n + ', odkrywanych: ' + kroki + ', długość: ' + DUR + ' s');
};
