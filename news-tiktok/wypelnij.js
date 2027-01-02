// STRANIERI — rolka News / Afera w stylu B + D (17.57; przejmuje dawny news-tiktok z 15.25).
// Obsługuje nastrój 'zloto' (domyślny) oraz 'afera' (czerń i biel + czerwień #E11D34), lektora Gemini i napisy.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
'use strict';
const fs = require('fs');
const [, , , plikDanych, cel, plikLektora] = process.argv;
const BD = require('../wspolne/bd-silnik.js');
const LP = require('../wspolne/lektorpl.js');
const { esc, r2, skrot, pobierz, buduj } = BD;

const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
const rozsz = a => (/\.png(\?|$)/i.test(a || '') ? '.png' : /\.webp(\?|$)/i.test(a || '') ? '.webp' : '.jpg');

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const z = D.zawodnik || {};
  const [foto, herb] = await Promise.all([
    pobierz(D.foto || z.foto, 'assets/zdjecie' + rozsz(D.foto || z.foto)),
    pobierz(z.herb, 'assets/herb-zaw.png')
  ]);
  const afera = String(D.nastroj || '').toLowerCase() === 'afera';
  const tytul = String(D.tytul || 'News STRANIERI').trim().slice(0, 160);
  const lead = String(D.lead || '').trim().slice(0, 420);
  const zrodlo = String(D.zrodlo || 'stranieri.com.pl').trim();
  const nazwa = String(z.nazwa || [z.imie, z.nazwisko].filter(Boolean).join(' ') || z.klub || '').trim();
  const cta = String(D.cta || (afera ? 'Co o tym sądzisz? Napisz w komentarzu.' : 'Dobra decyzja? Pisz w komentarzu.')).trim();

  const T_HAK_K = 3.5, T_PORT = 3.7, T_LEAD = 8.8, T_OUTRO = 15.2, DUR = 19.4;

  const scenyHtml = `
    <div id="scHak" class="bd-hak">
      <div class="hk-k">${esc(afera ? 'GORĄCY TEMAT · NEWS' : 'STRANIERI NEWS')}</div>
      <div class="hk-t" style="font-size:${tytul.length > 75 ? 62 : 76}px">${esc(tytul)}</div>
    </div>
    <div id="scPortret" class="bd-portret" style="opacity:0">
      ${foto ? `<img class="foto" src="${esc(foto)}" alt="">` : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,rgba(242,193,78,.15),transparent 70%)">${herb ? `<img src="${esc(herb)}" style="width:200px;height:200px;object-fit:contain" alt="">` : `<div style="width:160px;height:180px;border-radius:24px 24px 80px 80px;background:#1F2D5A;border:3px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font:800 62px SC;color:#fff">${esc(skrot(z.klub || tytul))}</div>`}</div>`}
      <div class="scrim"></div>
      <div class="os-pod">
        <div>
          <div class="os-naz">${esc(nazwa || 'NEWS DNIA')}</div>
          <div class="os-klub">${esc(z.klub || zrodlo)}</div>
        </div>
        ${z.numer ? `<div class="os-nr">#${esc(z.numer)}</div>` : ''}
      </div>
    </div>
    <div id="scFakty" class="bd-fakty" style="opacity:0">
      <div class="bd-fk"><i>WEDŁUG: ${esc(zrodlo)}</i><b>${esc(lead || tytul)}</b></div>
    </div>
  `;

  const gsapInit = `
tl.fromTo('#scHak', { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.42, ease: 'expo.out' }, 0);
tl.to('#scHak', { opacity: 0, y: -22, duration: 0.25 }, ${r2(T_HAK_K - 0.22)});
tl.fromTo('#scPortret', { opacity: 0, y: 36 }, Object.assign({ opacity: 1, y: 0, duration: 0.42, ease: 'expo.out' }, IR), ${T_PORT});
tl.to('#scPortret', { opacity: 0, duration: 0.25 }, ${r2(T_LEAD - 0.22)});
tl.fromTo('#scFakty', { opacity: 0, y: 36 }, Object.assign({ opacity: 1, y: 0, duration: 0.42, ease: 'expo.out' }, IR), ${T_LEAD});
`;

  const html = buduj({
    dur: DUR,
    nastroj: afera ? 'afera' : 'zloto',
    temat: afera ? 'GORĄCY TEMAT' : 'NEWS DNIA',
    brollPreferowane: afera ? ['afera.mp4', 'tunel.mp4', 'stadion.mp4'] : ['tunel.mp4', 'stadion.mp4', 'murawa.mp4'],
    scenyHtml,
    gsapInit,
    belka: {
      herbyHtml: herb ? `<img src="${esc(herb)}" alt="">` : '',
      ikona: !herb ? (afera ? '!' : 'NEWS') : '',
      kat: zrodlo,
      tyt: tytul,
      liczba: afera ? 'NEWS' : (z.numer ? '#' + z.numer : 'INFO'),
      pod: z.klub || 'Stranieri'
    },
    zrodlo: D.fotoPodpis ? ('Źródło: ' + zrodlo + ' · Foto: ' + D.fotoPodpis) : ('Źródło: ' + zrodlo),
    outro: { start: T_OUTRO, pytanie: cta, pod: zrodlo, sociale: D.sociale },
    akcentyDzwieku: [0.05, T_PORT, T_LEAD, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: tytul },
      lead ? { t: T_LEAD + 0.15, tekst: lead } : null,
      { t: T_OUTRO + 0.15, tekst: cta + ' Stranieri.', napis: false }
    ], DUR);
  }
  console.log('news-tiktok: ' + tytul.slice(0, 48) + ', nastrój=' + (afera ? 'afera' : 'zloto') + ', ' + DUR + 's');
})();
