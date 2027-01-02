// STRANIERI — rolka News / Afera w standardzie 85/15 B + D (17.57).
// Obsługuje nastrój 'zloto' oraz 'afera' (czerń i biel Noir + #E11D34), lektora Gemini i napisy.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
'use strict';
const fs = require('fs');
const [, , , plikDanych, cel, plikLektora] = process.argv;
const BD = require('../wspolne/bd-silnik.js');
const LP = require('../wspolne/lektorpl.js');
const KUR = require('../wspolne/kurator.js');
const { esc, r2, skrot, pobierz, buduj } = BD;
const normF = x => x ? String(x).replace(/\\/g, '/') : '';

const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const z = D.zawodnik || {};
  const afera = String(D.nastroj || '').toLowerCase() === 'afera';
  const tytul = String(D.tytul || 'News STRANIERI').trim().slice(0, 160);
  const lead = String(D.lead || '').trim().slice(0, 420);
  const zrodlo = String(D.zrodlo || 'stranieri.com.pl').trim();
  const nazwa = String(z.nazwa || [z.imie, z.nazwisko].filter(Boolean).join(' ') || z.klub || '').trim();
  const cta = String(D.cta || (afera ? 'Co o tym sądzisz? Napisz w komentarzu.' : 'Dobra decyzja? Pisz w komentarzu.')).trim();

  const [herb, tlo1, tlo2, wiki] = await Promise.all([
    pobierz(z.herb, 'assets/herb-zaw.png'),
    KUR.pobierzTloCC(afera ? 'warsawNight' : 'sanSiro', 'assets/nw-bg1.jpg', 0),
    KUR.pobierzTloCC(afera ? 'runwayNight' : 'portoNight', 'assets/nw-bg2.jpg', 1),
    nazwa ? KUR.szukajZdjeciaZawodnika(nazwa, z.klub || '', 'assets/nw-foto.jpg', { tryb: 'aktualne' }) : null
  ]);

  const T1 = 0, D1 = 4.2, T2 = 4.2, D2 = 5.4, T3 = 9.6, D3 = 6.2, T_OUTRO = 15.8, DUR = 19.4;
  const herbBox = herb ? `<img src="${esc(herb)}" alt="">` : '';
  const leadCard = lead ? `
    <div class="dossier" style="border-left-color:${afera ? '#E11D34' : '#F2C14E'}">
      <div class="dossier-k" style="color:${afera ? '#E11D34' : '#F2C14E'}">${esc(afera ? 'GORĄCY TEMAT · SZCZEGÓŁY' : 'WEDŁUG ' + zrodlo.toUpperCase())}</div>
      <div style="font:700 34px/1.24 SS;color:#fff">${esc(lead)}</div>
    </div>` : '';

  const shots = [
    {
      t: T1, dur: D1, img: normF(tlo1 && tlo1.plik), pos: '50% 45%', zoomFrom: 1.06, zoomTo: 1.15, panX: 14,
      credit: (tlo1 && tlo1.credit) || ('B-ROLL CC · ' + zrodlo.toUpperCase()),
      belka: { herbyHtml: herbBox, ikona: herbBox ? '' : 'NEWS', kat: afera ? 'PILNE · AFERA' : 'NEWS DNIA', tyt: tytul, podTyt: nazwa || zrodlo, liczba: afera ? 'ALERT' : 'NEWS', pod: z.klub || 'aktualności' }
    },
    {
      t: T2, dur: D2, img: normF((wiki && wiki.plik) || (tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)), pos: wiki ? '50% 18%' : '50% 46%', zoomFrom: 1.04, zoomTo: 1.12, panX: -10,
      credit: (wiki && wiki.credit) || (tlo2 && tlo2.credit) || zrodlo.toUpperCase(),
      belka: { herbyHtml: herbBox, ikona: herbBox ? '' : 'INFO', kat: nazwa || 'STRANIERI NEWS', tyt: tytul, podTyt: z.klub || zrodlo, liczba: 'INFO', pod: afera ? 'gorący temat' : 'redakcja' }
    },
    {
      t: T3, dur: D3, img: normF((tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)), pos: '50% 50%', zoomFrom: 1.12, zoomTo: 1.04, panX: 0,
      credit: 'ŹRÓDŁO: ' + zrodlo.toUpperCase(),
      insertHtml: leadCard,
      belka: { herbyHtml: herbBox, ikona: herbBox ? '' : 'NEWS', kat: zrodlo, tyt: tytul, podTyt: nazwa || 'Polacy za granicą', liczba: afera ? '!' : 'NEWS', pod: 'komentuj' }
    }
  ];

  const klCSS = afera ? 'red' : 'hl';
  const tw = tytul.split(/\s+/);
  const subtitles = [
    { t: 0.15, html: `${esc(tw.slice(0, 3).join(' ').toUpperCase())}<br/><span class="${klCSS}">${esc((tw.slice(3, 6).join(' ') || 'PILNE!').toUpperCase())}</span>` },
    { t: T2 + 0.1, html: nazwa ? `<span class="${klCSS}">${esc(nazwa.toUpperCase())}</span><br/>W CENTRUM UWAGI` : `<span class="${klCSS}">NOWE DONIESIENIA</span>` },
    { t: T3 + 0.15, html: lead ? `${esc(lead.split(/\s+/).slice(0, 4).join(' ').toUpperCase())}` : `CO O TYM<br/><span class="${klCSS}">SĄDZISZ?</span>` }
  ];

  const html = buduj({
    dur: DUR,
    nastroj: afera ? 'afera' : 'newsroom',
    temat: afera ? 'AFERA · GORĄCY TEMAT' : 'STRANIERI NEWS',
    brollPreferowane: afera ? ['afera.mp4', 'tunel.mp4', 'stadion.mp4'] : ['stadion.mp4', 'tunel.mp4'],
    shots,
    subtitles,
    zrodlo: 'Źródło: ' + zrodlo,
    outro: { start: T_OUTRO, pytanie: cta, pod: zrodlo, sociale: D.sociale },
    akcentyDzwieku: [0.05, T2, T3, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: tytul },
      lead ? { t: T3 + 0.1, tekst: lead } : null,
      { t: T_OUTRO + 0.1, tekst: cta + ' Stranieri.', napis: false }
    ].filter(Boolean), DUR);
  }
  console.log('news-tiktok: nastrój=' + (afera ? 'afera' : 'zloto') + ', długość=' + DUR + 's');
})();
