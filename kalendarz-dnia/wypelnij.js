// STRANIERI — „Kalendarz dnia” (17.56 / 17.57 w standardzie 85/15 B + D).
// Obsługuje oba nastroje (historia/zloto | afera Noir B&W + #E11D34), wycinek prasy / akta wyroków,
// mapę z wspolne/mapa.js, weryfikację zdjęć przez Wikidata ID Gate oraz lektora Gemini.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
'use strict';
const fs = require('fs');
const [, , , plikDanych, cel, plikLektora] = process.argv;

const BD = require('../wspolne/bd-silnik.js');
const LP = require('../wspolne/lektorpl.js');
const KUR = require('../wspolne/kurator.js');
const { esc, r2, buduj } = BD;
const normF = x => x ? String(x).replace(/\\/g, '/') : '';

const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const afera = String(D.nastroj || '').toLowerCase() === 'afera' || /afera/i.test(String(D.kategoria || ''));
  const hookTxt = String(D.hook || D.tytul || '').trim();
  const fakty = (Array.isArray(D.fakty) ? D.fakty : []).filter(f => f && f.tekst).slice(0, 3);
  const tyt = String(D.tytul || '').trim();

  // Spróbuj rozpoznać znaną postać z tytułu (np. Urban, Szczęsny, Boniek, Lewandowski, Pajor) pod Wikidata Gate
  const mOsoba = tyt.match(/([A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+\s+[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+)/);
  let szukana = mOsoba ? mOsoba[1] : '';
  if (/Szczęsn/i.test(tyt)) szukana = 'Wojciech Szczęsny';
  else if (/Lewandowsk/i.test(tyt)) szukana = 'Robert Lewandowski';
  else if (/Boni[e|k]/i.test(tyt)) szukana = 'Zbigniew Boniek';
  else if (/Urban/i.test(tyt)) szukana = 'Jan Urban';

  const [tlo1, tlo2, tlo3, wiki] = await Promise.all([
    KUR.pobierzTloCC(afera ? 'warsawNight' : (D.kraj || 'bernabeu1'), 'assets/kd-bg1.jpg', 0),
    KUR.pobierzTloCC(afera ? 'runwayNight' : 'bernabeu2', 'assets/kd-bg2.jpg', 1),
    KUR.pobierzTloCC('warsawNight', 'assets/kd-bg3.jpg', 2),
    szukana ? KUR.szukajZdjeciaZawodnika(szukana, '', 'assets/kd-foto.jpg', { tryb: 'historia' }) : null
  ]);

  const T1 = 0, D1 = 4.4, T2 = 4.4, D2 = 5.6, T3 = 10.0, D3 = 12.0;
  const T_OUTRO = 20.0;
  const DUR = r2(Math.max(22.5, T_OUTRO + 3.5));

  const pressHtml = `
    <div class="press-clipping">
      <div class="press-top"><span>ARCHIWUM PRASOWE</span><span>${esc(D.dataPL || D.dzien || '')}</span></div>
      <div class="press-hl">${esc(tyt)}</div>
      <div class="press-bot"><span>${esc(fakty[0] ? fakty[0].tekst.slice(0, 56) : (D.kategoria || 'STRANIERI'))}</span><b>${esc(D.rok || 'HISTORIA')}</b></div>
    </div>`;

  const dossierHtml = `
    <div class="dossier">
      <div class="dossier-k">AKTA HISTORYCZNE · ${esc(D.rok || D.dataPL || '')}</div>
      ${fakty.map(f => `<div class="dossier-r"><span>${esc(f.etykieta || 'FAKT')}</span><span style="color:#E11D34;font-size:26px;text-align:right;max-width:520px">${esc(f.tekst)}</span></div>`).join('')}
    </div>`;

  const shots = [
    {
      t: T1, dur: D1, img: normF(tlo1 && tlo1.plik), pos: '50% 45%', zoomFrom: 1.06, zoomTo: 1.15, panX: -12,
      credit: (tlo1 && tlo1.credit) || ('B-ROLL CC · ' + (D.kraj || 'ARCHIWUM')),
      belka: { ikona: String(D.rok || D.dataKrotka || 'STR'), kat: [D.dataPL || D.dzien, D.kategoria].filter(Boolean).join(' · '), tyt: tyt, podTyt: hookTxt.slice(0, 72), liczba: String(D.rok || D.dataKrotka || 'HIT'), pod: D.hit ? '★ HIT' : (D.kraj || 'historia') }
    },
    {
      t: T2, dur: D2, img: normF((wiki && wiki.plik) || (tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)), pos: wiki ? '50% 18%' : '50% 45%', zoomFrom: 1.04, zoomTo: 1.12, panX: 10,
      credit: (wiki && wiki.credit) || (tlo2 && tlo2.credit) || 'ARCHIWUM STRANIERI',
      belka: { ikona: String(D.rok || D.dataKrotka || 'STR'), kat: (D.rok ? 'ROK ' + D.rok + ' · ' : '') + (D.kraj || D.kategoria || ''), tyt: tyt, podTyt: fakty[0] ? fakty[0].tekst : hookTxt, liczba: String(D.rok || D.dataKrotka || 'HIT'), pod: D.kraj || 'archiwum' }
    },
    {
      t: T3, dur: D3, img: normF((tlo3 && tlo3.plik) || (tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)), pos: '50% 50%', zoomFrom: 1.12, zoomTo: 1.04, panX: 0,
      credit: D.zrodlo ? 'ŹRÓDŁO: ' + D.zrodlo : 'KALENDARZ HISTORYCZNY · STRANIERI.COM.PL',
      insertHtml: afera ? dossierHtml : pressHtml,
      belka: { ikona: String(D.rok || D.dataKrotka || 'STR'), kat: afera ? 'DECYZJE I KONSEKWENCJE' : 'WSPOMNIENIA PRASY', tyt: tyt, podTyt: (fakty[1] && fakty[1].tekst) || (fakty[0] && fakty[0].tekst) || '', liczba: String(D.rok || 'HIST'), pod: afera ? 'afera' : 'cytat' }
    }
  ];

  const klCSS = afera ? 'red' : 'hl';
  const slowaHak = hookTxt.split(/\s+/);
  const h1 = slowaHak.slice(0, 3).join(' '), h2 = slowaHak.slice(3, 7).join(' ');
  const subtitles = [
    { t: 0.15, html: `${esc(h1.toUpperCase())}<br/><span class="${klCSS}">${esc((h2 || D.rok || 'HISTORIA').toUpperCase())}</span>` },
    { t: T2 + 0.1, html: `${esc((D.dataPL || '').toUpperCase())}<br/><span class="${klCSS}">${esc((D.rok || tyt).toUpperCase())}</span>` },
    { t: T3 + 0.15, html: fakty[0] ? `${esc(fakty[0].tekst.split(/\s+/).slice(0, 5).join(' ').toUpperCase())}` : `<span class="${klCSS}">${esc(tyt.toUpperCase())}</span>` },
    fakty[1] ? { t: r2(T3 + 4.8), html: `<span class="${klCSS}">${esc(fakty[1].tekst.split(/\s+/).slice(0, 5).join(' ').toUpperCase())}</span>` } : null
  ].filter(Boolean);

  const html = buduj({
    dur: DUR,
    nastroj: afera ? 'afera' : 'historia',
    temat: (D.hit ? '★ HIT · ' : 'TEGO DNIA · ') + (D.dataPL || D.dataKrotka || D.dzien || ''),
    brollPreferowane: afera ? ['afera.mp4', 'tunel.mp4', 'stadion.mp4'] : ['stadion.mp4', 'murawa.mp4'],
    kraj: D.kraj || '',
    shots,
    subtitles,
    zrodlo: D.zrodlo ? 'Źródło: ' + D.zrodlo : 'Kalendarz historyczny · stranieri.com.pl',
    outro: { start: T_OUTRO, pytanie: D.cta || 'Znałeś tę historię? Napisz w komentarzu!', pod: '382 dni historii · codziennie nowy odcinek', sociale: D.sociale },
    akcentyDzwieku: [0.05, T2, T3, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    const zdania = [
      { t: 0.15, tekst: String(D.hookMow || hookTxt || tyt), napis: hookTxt },
      { t: T2 + 0.1, tekst: (D.dataPL ? D.dataPL + ' w historii piłki. ' : '') + tyt, napis: tyt }
    ].concat(fakty.map((f, idx) => ({
      t: r2(T3 + idx * 3.5 + 0.1),
      tekst: String(f.mow || f.tekst || ''),
      napis: String(f.tekst || '')
    })), [
      { t: T_OUTRO + 0.15, tekst: String(D.cta || 'Znałeś tę historię? Pisz w komentarzu.') + ' Obserwuj Stranieri.', napis: false }
    ]);
    LP.zapisz(fs, plikLektora, zdania, DUR);
  }
  console.log('kalendarz-dnia (znajdzBroll()): ' + (D.dzien || '') + ', nastrój=' + (afera ? 'afera' : 'historia') + ', długość=' + DUR + 's');
})();
