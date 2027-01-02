// STRANIERI — „Transfer Polaka” (17.57, standard 85/15 B + D).
// Obsługuje kierunki: 'pl-zagr', 'zagr-zagr', 'zagr-pl' (biało-czerwony akcent powrotu).
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
'use strict';
const fs = require('fs');
const [, , , plikDanych, cel, plikLektora] = process.argv;

const BD = require('../wspolne/bd-silnik.js');
const LP = require('../wspolne/lektorpl.js');
const KUR = require('../wspolne/kurator.js');
const { esc, r2, skrot, odm, pobierz, buduj } = BD;
const normF = x => x ? String(x).replace(/\\/g, '/') : '';

const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const z = D.zawodnik || {};
  const powrot = D.kierunek === 'zagr-pl';
  const wyjazd = D.kierunek === 'pl-zagr';
  const krajMapy = powrot ? (D.zKraj || '') : (D.doKraj || '');
  const nazwa = String(z.nazwa || [z.imie, z.nazwisko].filter(Boolean).join(' ') || 'Polski zawodnik').trim();
  const zKlub = String(D.zKlubu || z.poprzedniKlub || '').trim() || 'Poprzedni klub';
  const doKlub = String(D.doKlubu || z.klub || '').trim() || 'Nowy klub';
  const typOpis = String(D.typOpis || 'Oficjalny transfer').trim();
  const kwota = String(D.kwota || '').trim();
  const umowa = String(D.umowaDo || '').trim();
  const s = D.sezon || null;

  const [zHerb, doHerb, tloLot, tloStadion, wiki] = await Promise.all([
    pobierz(D.zHerb, 'assets/herb-z.png'),
    pobierz(D.doHerb, 'assets/herb-do.png'),
    KUR.pobierzTloCC('runwayNight', 'assets/tr-lot.jpg', 0),
    KUR.pobierzTloCC(krajMapy || 'friuli', 'assets/tr-stadion.jpg', 1),
    KUR.szukajZdjeciaZawodnika(nazwa, zKlub + ' ' + doKlub, 'assets/tr-foto.jpg', { tryb: 'aktualne' })
  ]);

  const hook = String(D.hook || (wyjazd ? 'Kolejny Polak wyjeżdża z Polski za granicę!' : powrot ? 'Powrót z zagranicy prosto do Polski!' : 'Oficjalny ruch Polaka na zagranicznym rynku!')).trim();
  const cta = String(D.cta || (powrot ? 'Odbuduje formę po powrocie do kraju?' : 'Dobra decyzja na ten etap kariery?')).trim();

  const T1 = 0, D1 = 4.5, T2 = 4.5, D2 = 7.2, T3 = 11.7, D3 = 8.6, T_OUTRO = 20.3, DUR = 24.5;
  const herbBox = (p, n) => p ? `<img src="${esc(p)}" alt="">` : `<div class="tar">${esc(skrot(n))}</div>`;
  const herby = herbBox(zHerb, zKlub) + herbBox(doHerb, doKlub);

  const arcCard = `
    <div style="width:780px;text-align:center">
      <svg viewBox="0 0 600 155" width="100%" height="155" xmlns="http://www.w3.org/2000/svg">
        <path d="M70 112 Q300 8 530 112" fill="none" stroke="${powrot ? '#E11D34' : '#F2C14E'}" stroke-width="5" stroke-dasharray="12 10"/>
        <circle cx="70" cy="112" r="11" fill="#E11D34" stroke="#fff" stroke-width="3"/>
        <circle cx="530" cy="112" r="11" fill="#F2C14E" stroke="#fff" stroke-width="3"/>
        <text x="70" y="146" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">${esc(zKlub.slice(0, 20)).toUpperCase()}</text>
        <text x="530" y="146" text-anchor="middle" fill="#F2C14E" font-size="22" font-weight="800">${esc(doKlub.slice(0, 20)).toUpperCase()}</text>
      </svg>
    </div>`;

  const fakty = [];
  if (kwota || umowa) fakty.push({ e: typOpis.toUpperCase(), v: [kwota ? 'Kwota: ' + kwota : '', umowa ? 'Umowa do ' + umowa : ''].filter(Boolean).join(' · ') });
  else fakty.push({ e: 'KIERUNEK RUCHU', v: zKlub + ' → ' + doKlub });
  if (s && s.mecze) {
    fakty.push({ e: 'OSTATNI BILANS', v: [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']].filter(q => q[0] != null).map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ') });
  } else if (z.pozycja || z.wiek) {
    fakty.push({ e: 'SYLWETKA', v: [z.pozycja, z.wiek ? z.wiek + ' lat' : ''].filter(Boolean).join(' · ') });
  }
  const kartyHtml = `<div class="bd-fakty" style="position:relative;left:auto;right:auto;top:auto;width:820px">
    ${fakty.map(f => `<div class="bd-fk"><i>${esc(f.e)}</i><b>${esc(f.v)}</b></div>`).join('')}
  </div>`;

  const metryka = kwota || (umowa ? String(umowa).slice(0, 8) : (D.doKraj ? String(D.doKraj).slice(0, 8).toUpperCase() : 'OFICJ.'));
  const podMet = umowa ? 'do ' + umowa : typOpis;

  const shots = [
    {
      t: T1, dur: D1, img: normF(tloLot && tloLot.plik), pos: '50% 55%', zoomFrom: 1.05, zoomTo: 1.15, panX: 14,
      credit: (tloLot && tloLot.credit) || 'B-ROLL CC · LOTNISKO NOCĄ',
      insertHtml: arcCard,
      belka: { herbyHtml: herby, kat: 'OFICJALNIE · ' + (D.doLiga || D.doKraj || typOpis), tyt: zKlub + ' → ' + doKlub, podTyt: nazwa + ' zmienia barwy klubowe', liczba: metryka, pod: podMet }
    },
    {
      t: T2, dur: D2, img: normF((wiki && wiki.plik) || (tloStadion && tloStadion.plik)), pos: wiki ? '50% 16%' : '50% 45%', zoomFrom: 1.04, zoomTo: 1.12, panX: -10,
      credit: (wiki && wiki.credit) || (tloStadion && tloStadion.credit) || 'STRANIERI.COM.PL/TRANSFERY',
      belka: { herbyHtml: herby, kat: [nazwa, z.wiek ? z.wiek + ' lat' : '', z.pozycja].filter(Boolean).join(' · '), tyt: doKlub, podTyt: 'Nowy rozdział w ' + (D.doKraj || D.doLiga || 'zagranicy'), liczba: metryka, pod: podMet }
    },
    {
      t: T3, dur: D3, img: normF((tloStadion && tloStadion.plik) || (tloLot && tloLot.plik)), pos: '50% 48%', zoomFrom: 1.12, zoomTo: 1.04, panX: 10,
      credit: (tloStadion && tloStadion.credit) || 'DANE: STRANIERI.COM.PL/TRANSFERY',
      insertHtml: kartyHtml,
      belka: { herbyHtml: herby, kat: typOpis + (D.doLiga ? ' · ' + D.doLiga : ''), tyt: zKlub + ' → ' + doKlub, podTyt: D.zrodlo ? 'Źródło: ' + D.zrodlo : 'Oficjalne potwierdzenie', liczba: metryka, pod: podMet }
    }
  ];

  const subtitles = [
    { t: 0.15, html: `${wyjazd ? 'Z POLSKI PROSTO' : powrot ? 'POWRÓT POLAKA' : 'OFICJALNY TRANSFER'}<br/><span class="${powrot ? 'red' : 'hl'}">${esc((D.doKraj || doKlub).toUpperCase())}!</span>` },
    { t: 4.7, html: `<span class="hl">${esc(nazwa.toUpperCase())}</span><br/>W ${esc(doKlub.toUpperCase())}` },
    { t: 8.2, html: kwota ? `KWOTA TRANSFERU:<br/><span class="hl">${esc(kwota.toUpperCase())}</span>` : `${esc(typOpis.toUpperCase())}` },
    { t: 12.1, html: `${esc(zKlub.toUpperCase())} →<br/><span class="hl">${esc(doKlub.toUpperCase())}</span>` },
    { t: 16.0, html: `PRZEBIJE SIĘ DO<br/><span class="hl">PIERWSZEJ JEDENASTKI?</span>` }
  ];

  const html = buduj({
    dur: DUR,
    nastroj: powrot ? 'powrot' : 'transfer',
    powrot,
    temat: powrot ? 'POWRÓT DO POLSKI' : 'TRANSFER · Z POLSKI W ŚWIAT',
    brollPreferowane: ['lotnisko.mp4', 'tunel.mp4', 'stadion.mp4'],
    kraj: krajMapy,
    shots,
    subtitles,
    outro: { start: T_OUTRO, pytanie: cta, pod: nazwa + ' · ' + doKlub + ' · /transfery', sociale: D.sociale },
    akcentyDzwieku: [0.05, T2, T3, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: hook },
      { t: T2 + 0.1, tekst: nazwa + ' zamienia ' + zKlub + ' na ' + doKlub + '.', napis: nazwa + ': ' + zKlub + ' → ' + doKlub },
      { t: T3 + 0.15, tekst: (fakty[0] ? fakty[0].v + '. ' : '') + (fakty[1] ? fakty[1].v + '.' : ''), napis: fakty[0] ? fakty[0].v : typOpis },
      { t: T_OUTRO + 0.15, tekst: cta + ' Pisz w komentarzu. Stranieri.', napis: false }
    ], DUR);
  }
  console.log('transfer-polaka-85: ' + nazwa + ' (' + zKlub + ' → ' + doKlub + '), długość=' + DUR + 's');
})();
