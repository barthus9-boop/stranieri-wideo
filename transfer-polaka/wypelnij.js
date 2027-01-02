// STRANIERI — „Transfer Polaka” (17.57, styl B + D): uniwersalny szablon transferowy.
// Obsługuje trzy kierunki: 'pl-zagr' (wyjazd z Polski), 'zagr-zagr' (zmiana za granicą), 'zagr-pl' (powrót do Polski).
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
'use strict';
const fs = require('fs');
const [, , , plikDanych, cel, plikLektora] = process.argv;

const BD = require('../wspolne/bd-silnik.js');
const LP = require('../wspolne/lektorpl.js');
const { esc, r2, skrot, odm, pobierz, buduj } = BD;

const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const z = D.zawodnik || {};
  const zHerb = await pobierz(D.zHerb, 'assets/herb-z.png');
  const doHerb = await pobierz(D.doHerb, 'assets/herb-do.png');
  const foto = await pobierz(z.foto, 'assets/foto.jpg');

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

  const hook = String(D.hook || (wyjazd ? 'Kolejny Polak wyjeżdża z Polski za granicę!' : powrot ? 'Powrót z zagranicy prosto do Polski!' : 'Oficjalny ruch Polaka na zagranicznym rynku!')).trim();
  const cta = String(D.cta || (powrot ? 'Odbuduje formę po powrocie do kraju?' : 'Dobra decyzja na ten etap kariery?')).trim();

  const T_HAK_KONIEC = 3.6;
  const T_PORTRET = 3.8;
  const T_PORTRET_KONIEC = 9.2;
  const T_MAPA = 9.5;
  const T_MAPA_KONIEC = 14.8;
  const T_FAKTY = 15.1;
  const T_OUTRO = 20.3;
  const DUR = 24.5;

  const fakty = [];
  if (kwota || umowa) {
    fakty.push({ e: typOpis.toUpperCase(), v: [kwota ? 'Kwota: ' + kwota : '', umowa ? 'Umowa do ' + umowa : ''].filter(Boolean).join(' · ') });
  } else {
    fakty.push({ e: 'KIERUNEK RUCHU', v: zKlub + ' → ' + doKlub });
  }
  if (s && s.mecze) {
    fakty.push({
      e: 'OSTATNI BILANS',
      v: [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']]
        .filter(q => q[0] != null).map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ')
    });
  } else if (z.pozycja || z.wiek) {
    fakty.push({ e: 'SYLWETKA', v: [z.pozycja, z.wiek ? z.wiek + ' lat' : ''].filter(Boolean).join(' · ') });
  }

  const herbBox = (p, n) => p ? `<img src="${esc(p)}" alt="">` : `<div class="tar">${esc(skrot(n))}</div>`;
  const scenyHtml = `
    <div id="scHak" class="bd-hak">
      <div class="hk-k">${esc(powrot ? 'POWRÓT DO POLSKI' : wyjazd ? 'Z POLSKI W ŚWIAT' : 'TRANSFER ZAGRANICZNY')}</div>
      <div class="hk-t">${esc(hook)}</div>
    </div>
    <div id="scPortret" class="bd-portret" style="opacity:0">
      ${foto ? `<img class="foto" src="${esc(foto)}" alt="">` : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:28px;background:radial-gradient(circle at 50% 40%,rgba(242,193,78,.16),transparent 70%)">${herbBox(zHerb, zKlub)}<div style="font-size:64px;font-weight:800;color:var(--akcent)">→</div>${herbBox(doHerb, doKlub)}</div>`}
      <div class="scrim"></div>
      <div class="os-pod">
        <div>
          <div class="os-naz">${esc(nazwa)}</div>
          <div class="os-klub">${esc(zKlub)} → ${esc(doKlub)}</div>
        </div>
        ${z.pozycja ? `<div class="os-nr">${esc(String(z.pozycja).slice(0, 3).toUpperCase())}</div>` : ''}
      </div>
    </div>
    <div id="scFakty" class="bd-fakty" style="opacity:0">
      ${fakty.map((f, i) => `<div class="bd-fk" id="tfk${i}"><i>${esc(f.e)}</i><b>${esc(f.v)}</b></div>`).join('')}
    </div>
  `;

  const gsapInit = `
tl.fromTo('#scHak', { opacity: 0, y: 38 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, 0);
tl.to('#scHak', { opacity: 0, y: -24, duration: 0.28 }, ${r2(T_HAK_KONIEC - 0.25)});
tl.fromTo('#scPortret', { opacity: 0, y: 40, scale: 0.96 }, Object.assign({ opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'expo.out' }, IR), ${T_PORTRET});
tl.to('#scPortret', { opacity: 0, y: -24, duration: 0.28 }, ${r2(T_PORTRET_KONIEC - 0.25)});
${krajMapy ? `
tl.to('#mapaw', { opacity: 0.92, duration: 0.4 }, ${T_MAPA});
tl.to('#lot', { attr: { 'stroke-dashoffset': 0 }, duration: 1.0, ease: 'power2.inOut' }, ${r2(T_MAPA + 0.2)});
tl.fromTo('#pinIn', { opacity: 0, scale: 0, transformOrigin: '50% 100%' }, Object.assign({ opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, IR), ${r2(T_MAPA + 1.05)});
tl.to('#mapaw', { opacity: 0.16, duration: 0.35 }, ${r2(T_MAPA_KONIEC - 0.15)});
` : `
tl.to('#scPortret', { opacity: 0.95, duration: 0.35 }, ${T_MAPA});
tl.to('#scPortret', { opacity: 0, duration: 0.25 }, ${r2(T_MAPA_KONIEC - 0.2)});
`}
tl.fromTo('#scFakty', { opacity: 0, y: 32 }, Object.assign({ opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, IR), ${T_FAKTY});
`;

  const html = buduj({
    dur: DUR,
    nastroj: powrot ? 'powrot' : 'zloto',
    powrot,
    temat: powrot ? 'POWRÓT DO POLSKI' : 'OFICJALNY TRANSFER',
    brollPreferowane: ['lotnisko.mp4', 'tunel.mp4', 'stadion.mp4'],
    kraj: krajMapy,
    scenyHtml,
    gsapInit,
    belka: {
      herbyHtml: herbBox(zHerb, zKlub) + herbBox(doHerb, doKlub),
      kat: [typOpis, D.doLiga || D.doKraj].filter(Boolean).join(' · '),
      tyt: zKlub + ' → ' + doKlub,
      liczba: kwota || (umowa ? String(umowa).slice(0, 8) : (D.doKraj ? String(D.doKraj).slice(0, 8).toUpperCase() : 'OFICJ.')),
      pod: umowa ? 'do ' + umowa : typOpis
    },
    zrodlo: D.zrodlo ? ('Źródło: ' + D.zrodlo + (z.fotoPodpis ? ' · Foto: ' + z.fotoPodpis : '')) : (z.fotoPodpis ? 'Foto: ' + z.fotoPodpis : 'stranieri.com.pl/transfery'),
    outro: {
      start: T_OUTRO,
      pytanie: cta,
      pod: nazwa + ' · ' + doKlub,
      sociale: D.sociale
    },
    extraCss: `.bd-portret .tar{width:130px;height:144px;border-radius:20px 20px 64px 64px;background:#1F2D5A;border:3px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font:800 52px SC;color:#fff}.bd-portret img:not(.foto){width:140px;height:140px;object-fit:contain}`,
    akcentyDzwieku: [0.05, T_PORTRET, T_MAPA, T_FAKTY, T_OUTRO]
  });

  fs.writeFileSync(cel, html);

  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: hook },
      { t: T_PORTRET + 0.1, tekst: nazwa + ' zmienia klub: ' + zKlub + ' na ' + doKlub + '.', napis: nazwa + ': ' + zKlub + ' → ' + doKlub },
      krajMapy ? { t: T_MAPA + 0.15, tekst: 'Kierunek: ' + krajMapy + '.', napis: 'Kierunek: ' + krajMapy } : null,
      { t: T_FAKTY + 0.15, tekst: (fakty[0] ? fakty[0].v + '. ' : '') + (fakty[1] ? fakty[1].v + '.' : ''), napis: fakty[0] ? fakty[0].v : typOpis },
      { t: T_OUTRO + 0.15, tekst: cta + ' Pisz w komentarzu. Stranieri.', napis: false }
    ], DUR);
  }
  console.log('transfer-polaka: ' + nazwa + ' (' + zKlub + ' → ' + doKlub + '), długość=' + DUR + 's');
})();
