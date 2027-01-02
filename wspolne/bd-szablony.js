// STRANIERI — wspólne szablony B + D (17.57) korzystające z `bd-silnik.js`:
// gol/asysta, kto dziś gra, polacy dnia / po meczach, urodziny oraz 4 gry Areny.
'use strict';
const fs = require('fs');
const BD = require('./bd-silnik.js');
const LP = require('./lektorpl.js');
const KR = require('./kraje.js');
const { esc, r2, skrot, odm, pobierz, buduj } = BD;

const herbBox = (p, n) => p ? `<img src="${esc(p)}" alt="">` : `<div class="tar">${esc(skrot(n))}</div>`;

/** 1. Gol / Asysta w stylu B + D */
async function golAsystaBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const asy = D.typ === 'asysta' || /asysta/.test(String(D.rodzaj || ''));
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const [hHome, hAway, foto] = await Promise.all([
    pobierz(m.homeHerb, 'assets/herb-home.png'),
    pobierz(m.awayHerb, 'assets/herb-away.png'),
    pobierz(z.foto, 'assets/foto.jpg')
  ]);
  const krajInfo = KR.kraj(D);
  const kraj = krajInfo ? krajInfo.nazwa : '';
  const nazwa = String(z.nazwa || [z.imie, z.nazwisko].filter(Boolean).join(' ') || z.nazwisko || 'Polski zawodnik').trim();
  const minuta = String(D.minuta || '').replace(/['′]/g, '');
  const ktory = +D.ktory || 1;
  const ma = (asy ? 'ASYSTA ' : ktory >= 3 ? 'HAT-TRICK ' : ktory === 2 ? 'DUBLET ' : 'GOL ') + (z.kobieta ? 'POLKI' : 'POLAKA');
  const przed = m.przed || { hg: m.hg, ag: m.ag };
  const nr = s ? (asy ? +s.asysty || null : +s.gole || null) : null;
  const bilans = s && s.mecze ? [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']]
    .filter(q => q[0] != null).map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ') : '';

  const tiktok = /tiktok/.test(String(D.rodzaj || '')) || D.tiktok === true;
  const hook = D.hak && (D.hak.l1 || D.hak.l2)
    ? [D.hak.l1, D.hak.l2, D.hak.l3].filter(Boolean).join(' ')
    : (ma + (krajInfo && krajInfo.w ? ' ' + krajInfo.w.toUpperCase() : '') + (minuta ? ' · ' + minuta + '′' : '!'));
  const cta = asy ? 'Dobre podanie? Oceń w komentarzu!' : 'Jak oceniasz to trafienie?';

  const T_HAK_K = 3.2, T_PORT = 3.4, T_PORT_K = 8.4, T_WYN = 8.7, T_WYN_K = 14.8, T_OUTRO = 15.2, DUR = 19.6;
  const strzelec = D.strzelec ? String(D.strzelec) : '';
  const asystent = D.asystent && D.asystent.nazwa ? String(D.asystent.nazwa) : '';

  const schematAsysty = asy ? `
    <div style="margin-top:20px;padding:18px 22px;border-radius:22px;background:rgba(7,24,20,.88);border:2px solid rgba(56,189,248,.45)">
      <svg viewBox="0 0 800 220" width="100%" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="10" width="780" height="200" rx="14" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2"/>
        <line x1="400" y1="10" x2="400" y2="210" stroke="rgba(255,255,255,.2)" stroke-width="2"/>
        <rect x="700" y="55" width="90" height="110" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2"/>
        <path d="M 190 155 C 340 185 450 130 560 88" fill="none" stroke="#38BDF8" stroke-width="6" stroke-dasharray="14 8"/>
        <path d="M 560 88 L 775 110" fill="none" stroke="#F2C14E" stroke-width="6"/>
        <circle cx="190" cy="155" r="24" fill="#38BDF8" stroke="#fff" stroke-width="4"/>
        <text x="190" y="163" text-anchor="middle" font-size="22" font-weight="800" fill="#060A18">PL</text>
        <circle cx="560" cy="88" r="22" fill="#1E293B" stroke="#fff" stroke-width="4"/>
        <text x="560" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">GOL</text>
        <text x="190" y="198" text-anchor="middle" font-size="24" font-weight="700" fill="#CBD5E1">${esc(z.nazwisko || nazwa)}</text>
        <text x="560" y="50" text-anchor="middle" font-size="24" font-weight="800" fill="#F2C14E">${esc(strzelec || 'Strzelec')}</text>
      </svg>
    </div>` : '';

  const scenyHtml = `
    <div id="scHak" class="bd-hak">
      <div class="hk-k">${esc(m.liga || 'STRANIERI NA ŻYWO')}</div>
      <div class="hk-t">${esc(hook)}</div>
    </div>
    <div id="scPortret" class="bd-portret" style="opacity:0">
      ${foto ? `<img class="foto" src="${esc(foto)}" alt="">` : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:26px;background:radial-gradient(circle at 50% 42%,rgba(242,193,78,.16),transparent 70%)">${herbBox(hHome, m.home)}<div style="font:800 96px SC;color:var(--akcent)">${esc(przed.hg)}:${esc(przed.ag)} → ${esc(m.hg)}:${esc(m.ag)}</div>${herbBox(hAway, m.away)}</div>`}
      <div class="scrim"></div>
      <div class="os-pod">
        <div>
          <div class="os-naz">${esc(nazwa)}</div>
          <div class="os-klub">${esc(z.klub || '')}${z.instagram ? ' · @' + esc(z.instagram) : ''}</div>
        </div>
        ${minuta ? `<div class="os-nr">${esc(minuta)}′</div>` : ''}
      </div>
    </div>
    <div id="scWynik" class="bd-fakty" style="opacity:0">
      <div class="bd-fk"><i>WYNIK MECZU</i><b>${esc(m.home)} ${esc(m.hg)}:${esc(m.ag)} ${esc(m.away)}</b></div>
      ${nr ? `<div class="bd-fk"><i>SEZON</i><b>${esc(nr)}. ${asy ? 'asysta' : 'gol'} ${bilans ? '· ' + esc(bilans) : ''}</b></div>` : (bilans ? `<div class="bd-fk"><i>SEZON</i><b>${esc(bilans)}</b></div>` : '')}
      ${asystent ? `<div class="bd-fk"><i>POLSKA ASYSTA</i><b>${esc(asystent)}</b></div>` : ''}
      ${schematAsysty}
    </div>
  `;

  const gsapInit = `
tl.fromTo('#scHak', { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 0);
tl.to('#scHak', { opacity: 0, y: -24, duration: 0.25 }, ${r2(T_HAK_K - 0.22)});
tl.fromTo('#scPortret', { opacity: 0, y: 36 }, Object.assign({ opacity: 1, y: 0, duration: 0.42, ease: 'expo.out' }, IR), ${T_PORT});
${kraj ? `tl.to('#mapaw', { opacity: 0.42, duration: 0.4 }, ${T_PORT});
tl.to('#lot', { attr: { 'stroke-dashoffset': 0 }, duration: 0.9, ease: 'power2.inOut' }, ${r2(T_PORT + 0.15)});
tl.to('#mapaw', { opacity: 0.15, duration: 0.3 }, ${T_WYN});` : ''}
tl.to('#scPortret', { opacity: 0, duration: 0.25 }, ${r2(T_PORT_K - 0.22)});
tl.fromTo('#scWynik', { opacity: 0, y: 36 }, Object.assign({ opacity: 1, y: 0, duration: 0.42, ease: 'expo.out' }, IR), ${T_WYN});
`;

  const html = buduj({
    dur: DUR,
    nastroj: asy ? 'blekit' : 'zloto',
    temat: (asy ? 'ASYSTA' : 'GOL') + (minuta ? ' · ' + minuta + '′' : ''),
    brollPreferowane: asy ? ['murawa.mp4', 'stadion.mp4'] : ['stadion.mp4', 'tunel.mp4', 'murawa.mp4'],
    kraj,
    scenyHtml,
    gsapInit,
    belka: {
      herbyHtml: herbBox(hHome, m.home) + herbBox(hAway, m.away),
      kat: m.liga || (asy ? 'Asysta Polaka' : 'Gol Polaka'),
      tyt: m.home + ' ' + m.hg + ':' + m.ag + ' ' + m.away,
      liczba: minuta ? minuta + '′' : (m.hg + ':' + m.ag),
      pod: nr ? nr + '. ' + (asy ? 'asysta' : 'gol') : (asy ? 'ASYSTA' : 'GOL')
    },
    zrodlo: z.fotoPodpis ? 'Foto: ' + z.fotoPodpis : 'stranieri.com.pl',
    outro: {
      start: T_OUTRO,
      pytanie: cta,
      pod: nazwa + ' · ' + m.home + ' ' + m.hg + ':' + m.ag + ' ' + m.away,
      sociale: D.sociale,
      bezPlanszy: tiktok && !D.sociale
    },
    extraCss: `.bd-portret .tar{width:110px;height:122px;border-radius:18px 18px 54px 54px;background:#1F2D5A;border:3px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font:800 44px SC;color:#fff}.bd-portret img:not(.foto){width:120px;height:120px;object-fit:contain}`,
    akcentyDzwieku: [0.05, T_PORT, T_WYN, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    const mi = LP.minuta(D.minuta);
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: hook },
      { t: T_PORT + 0.1, tekst: nazwa + (mi ? ', w ' + mi : '') + '.', napis: nazwa + (minuta ? ', ' + minuta + '′' : '') },
      { t: T_WYN + 0.15, tekst: LP.wynik(m.hg, m.ag) + (nr && LP.ktory(nr, asy ? 'asysta' : 'gol') ? ' To ' + LP.ktory(nr, asy ? 'asysta' : 'gol') + '.' : ''), napis: 'Jest ' + m.hg + ':' + m.ag + '.' },
      { t: T_OUTRO + 0.15, tekst: cta + ' Stranieri.', napis: false }
    ], DUR);
  }
  console.log((asy ? 'asysta' : 'gol') + '-bd: ' + nazwa + ' (' + m.home + ' ' + m.hg + ':' + m.ag + ' ' + m.away + '), ' + DUR + 's');
}

/** 2. Kto dziś gra w stylu B + D */
async function ktoDzisBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const lista = (Array.isArray(D.lista) ? D.lista : []).slice(0, 6);
  const herby = await Promise.all(lista.map((x, i) => pobierz(x.herb, 'assets/h-' + i + '.png')));
  const tyt = [D.tytul1 || 'KTO DZIŚ', D.tytul2 || 'GRA?'].join(' ');
  const mDnia = D.meczDnia || lista[0] || {};
  const T_HAK_K = 3.2, T_LISTA = 3.4, T_OUTRO = 14.5, DUR = 18.8;

  const rowsHtml = lista.map((x, i) => {
    const nasi = (x.nasi || []).slice(0, 2).join(', ');
    return `<div class="bd-row${i === 0 ? ' hl' : ''}" id="row${i}">
      <div class="r-nr">${esc(x.godz || '?')}</div>
      <div class="r-hb">${herby[i] ? `<img src="${esc(herby[i])}" alt="">` : `<span>${esc(skrot(x.klub))}</span>`}</div>
      <div class="r-tx"><div class="r-t1">${esc(x.klub)}${x.rywal ? ' – ' + esc(x.rywal) : ''}</div><div class="r-t2">${esc(nasi || x.liga || '')}</div></div>
      <div class="r-bdg">${esc(String(x.liga || '').split(',')[0].slice(0, 12) || 'MECZ')}</div>
    </div>`;
  }).join('');

  const scenyHtml = `
    <div id="scHak" class="bd-hak">
      <div class="hk-k">${esc(D.data || 'DZIŚ NA BOISKACH')}</div>
      <div class="hk-t">${esc(mDnia.klub ? 'Mecz dnia: ' + mDnia.klub + (mDnia.rywal ? ' – ' + mDnia.rywal : '') : tyt)}</div>
    </div>
    <div id="scLista" class="bd-lista" style="opacity:0">${rowsHtml}</div>
  `;

  const gsapInit = `
tl.fromTo('#scHak', { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 0);
tl.to('#scHak', { opacity: 0, y: -22, duration: 0.25 }, ${r2(T_HAK_K - 0.22)});
tl.fromTo('#scLista', { opacity: 0 }, Object.assign({ opacity: 1, duration: 0.25 }, IR), ${T_LISTA});
${lista.map((_, i) => `tl.fromTo('#row${i}', { opacity: 0, x: 48 }, Object.assign({ opacity: 1, x: 0, duration: 0.32, ease: 'expo.out' }, IR), ${r2(T_LISTA + 0.1 + i * 0.45)});`).join('\n')}
`;

  const html = buduj({
    dur: DUR,
    nastroj: 'szmaragd',
    temat: 'KTO DZIŚ GRA',
    brollPreferowane: ['stadion.mp4', 'tunel.mp4', 'murawa.mp4'],
    scenyHtml,
    gsapInit,
    belka: {
      ikona: String(D.naszych || lista.length || '!'),
      kat: D.data || 'Dzień meczowy',
      tyt: D.liczbyTekst || ((D.meczow ? D.meczow + ' meczów · ' : '') + (D.naszych ? D.naszych + ' naszych w grze' : 'Rozkład jazdy')),
      liczba: String(D.meczow || lista.length),
      pod: 'meczów dziś'
    },
    zrodlo: 'Godziny polskie · stranieri.com.pl',
    outro: {
      start: T_OUTRO,
      pytanie: 'Który mecz dzisiaj oglądasz?',
      pod: 'Wszystkie relacje na żywo w hubie',
      sociale: D.sociale
    },
    akcentyDzwieku: [0.05, T_LISTA, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: 'Kto dziś gra? ' + (D.naszych ? LP.liczba(D.naszych) + ' naszych na boiskach.' : 'Sprawdź rozkład meczów.') },
      { t: T_LISTA + 0.3, tekst: lista[0] ? ('Najważniejszy mecz: ' + lista[0].klub + (lista[0].rywal ? ' kontra ' + lista[0].rywal : '') + '.') : 'Mecze od popołudnia do wieczora.' },
      { t: T_OUTRO + 0.15, tekst: 'Który mecz oglądasz? Stranieri.', napis: false }
    ], DUR);
  }
  console.log('kto-dzis-bd: meczów=' + lista.length + ', ' + DUR + 's');
}

/** 3. Polacy dnia / wczoraj / po meczach w stylu B + D */
async function polacyBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const wcz = D.wczoraj === true;
  const wiersze = Array.isArray(D.wiersze) && D.wiersze.length ? D.wiersze.slice(0, 6).map(x => ({
    nazwa: x.nazwa, klub: x.klub || x.kraj || '', opis: x.opis || '', nota: x.nota, herb: x.herb || (x.mecz && (x.mecz.strona === 'away' ? x.mecz.herbA : x.mecz.herbH)) || ''
  })) : (Array.isArray(D.top) ? D.top : []).slice(0, 6).map(x => ({
    nazwa: x.nazwisko, klub: [x.klub, x.liga].filter(Boolean).join(' · '), opis: x.opis || '', nota: null, herb: x.herb || ''
  }));
  const herby = await Promise.all(wiersze.map((x, i) => pobierz(x.herb, 'assets/p-' + i + '.png')));
  const tyt = D.kicker || (wcz ? 'POLACY WCZORAJ' : 'POLACY DNIA');
  const T_HAK_K = 3.2, T_LISTA = 3.4, T_OUTRO = 16.0, DUR = 20.4;

  const rowsHtml = wiersze.map((x, i) => `<div class="bd-row${i === 0 ? ' hl' : ''}" id="prow${i}">
    <div class="r-nr">#${i + 1}</div>
    <div class="r-hb">${herby[i] ? `<img src="${esc(herby[i])}" alt="">` : `<span>${esc(skrot(x.klub))}</span>`}</div>
    <div class="r-tx"><div class="r-t1">${esc(x.nazwa)}</div><div class="r-t2">${esc(x.klub)}</div></div>
    <div class="r-bdg">${esc(x.nota != null ? String(x.nota).replace('.', ',') : (x.opis || '✓'))}</div>
  </div>`).join('');

  const scenyHtml = `
    <div id="scHak" class="bd-hak">
      <div class="hk-k">${esc(D.data || 'RAPORT DNIA')}</div>
      <div class="hk-t">${esc(wiersze[0] ? 'Lider: ' + wiersze[0].nazwa : tyt)}</div>
    </div>
    <div id="scLista" class="bd-lista" style="opacity:0">${rowsHtml}</div>
  `;

  const gsapInit = `
tl.fromTo('#scHak', { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 0);
tl.to('#scHak', { opacity: 0, y: -22, duration: 0.25 }, ${r2(T_HAK_K - 0.22)});
tl.fromTo('#scLista', { opacity: 0 }, Object.assign({ opacity: 1, duration: 0.25 }, IR), ${T_LISTA});
${wiersze.map((_, i) => `tl.fromTo('#prow${i}', { opacity: 0, x: 48 }, Object.assign({ opacity: 1, x: 0, duration: 0.34, ease: 'expo.out' }, IR), ${r2(T_LISTA + 0.1 + i * 0.5)});`).join('\n')}
`;

  const html = buduj({
    dur: DUR,
    nastroj: 'zloto',
    temat: wcz ? 'POLACY WCZORAJ' : 'PODSUMOWANIE DNIA',
    brollPreferowane: ['murawa.mp4', 'stadion.mp4', 'tunel.mp4'],
    scenyHtml,
    gsapInit,
    belka: {
      ikona: String(D.naszych || wiersze.length),
      kat: D.data || D.kicker || 'Polacy za granicą',
      tyt: (D.gole ? D.gole + ' ' + odm(D.gole, 'gol', 'gole', 'goli') + ' · ' : '') + (wiersze[0] ? 'TOP: ' + wiersze[0].nazwa : 'Najlepsze występy'),
      liczba: wiersze[0] && wiersze[0].nota != null ? String(wiersze[0].nota).replace('.', ',') : String(wiersze.length),
      pod: wiersze[0] && wiersze[0].nota != null ? 'najlepsza nota' : 'wyróżnionych'
    },
    zrodlo: 'Noty i raporty · stranieri.com.pl',
    outro: {
      start: T_OUTRO,
      pytanie: 'Kto był najlepszym Polakiem dnia?',
      pod: 'Wszystkie noty i statystyki w hubie',
      sociale: D.sociale
    },
    akcentyDzwieku: [0.05, T_LISTA, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: (wcz ? 'Polacy wczoraj. ' : 'Podsumowanie dnia. ') + (D.naszych ? 'Zagrało ' + D.naszych + ' naszych.' : '') },
      { t: T_LISTA + 0.3, tekst: wiersze[0] ? ('Numer jeden: ' + wiersze[0].nazwa + (wiersze[0].opis ? ', ' + wiersze[0].opis : '') + '.') : 'Najlepsze występy Polaków i Polek.' },
      { t: T_OUTRO + 0.15, tekst: 'Kto był najlepszy? Pisz w komentarzu.', napis: false }
    ], DUR);
  }
  console.log('polacy-bd: wierszy=' + wiersze.length + ', ' + DUR + 's');
}

/** 4. Urodziny dnia w stylu B + D */
async function urodzinyBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const osoby = (Array.isArray(D.osoby) ? D.osoby : []).slice(0, 3);
  const herby = await Promise.all(osoby.map((o, i) => pobierz(o.herb, 'assets/u-' + i + '.png')));
  const o0 = osoby[0] || { nazwa: 'Nasz zawodnik', klub: '', wiek: '' };
  const T_HAK_K = 3.0, T_KARTA = 3.2, T_OUTRO = 10.5, DUR = 14.5;

  const scenyHtml = `
    <div id="scHak" class="bd-hak">
      <div class="hk-k">URODZINY DNIA · ${esc(D.data || '')}</div>
      <div class="hk-t">${esc(o0.nazwa)}${o0.wiek ? ' kończy ' + esc(o0.wiek) + ' lat!' : ''}</div>
    </div>
    <div id="scLista" class="bd-lista" style="opacity:0">
      ${osoby.map((o, i) => `<div class="bd-row hl" id="ur${i}">
        <div class="r-nr">${esc(o.wiek)}</div>
        <div class="r-hb">${herby[i] ? `<img src="${esc(herby[i])}" alt="">` : `<span>${esc(skrot(o.klub))}</span>`}</div>
        <div class="r-tx"><div class="r-t1">${esc(o.nazwa)}</div><div class="r-t2">${esc([o.klub, o.liga].filter(Boolean).join(' · '))}</div></div>
        <div class="r-bdg">LAT</div>
      </div>`).join('')}
    </div>
  `;

  const gsapInit = `
tl.fromTo('#scHak', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 0);
tl.to('#scHak', { opacity: 0, y: -20, duration: 0.25 }, ${r2(T_HAK_K - 0.2)});
tl.fromTo('#scLista', { opacity: 0 }, Object.assign({ opacity: 1, duration: 0.25 }, IR), ${T_KARTA});
${osoby.map((_, i) => `tl.fromTo('#ur${i}', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, IR), ${r2(T_KARTA + 0.1 + i * 0.4)});`).join('\n')}
`;

  const html = buduj({
    dur: DUR,
    nastroj: 'szmaragd',
    temat: 'URODZINY · ' + (D.data || ''),
    brollPreferowane: ['stadion.mp4', 'tunel.mp4'],
    scenyHtml,
    gsapInit,
    belka: {
      herbyHtml: herby[0] ? `<img src="${esc(herby[0])}" alt="">` : '',
      ikona: !herby[0] ? (D.data || '18+') : '',
      kat: [o0.klub, o0.liga].filter(Boolean).join(' · ') || 'Polacy za granicą',
      tyt: osoby.map(x => x.nazwa).join(', '),
      liczba: o0.wiek ? String(o0.wiek) : '100',
      pod: 'lat'
    },
    zrodlo: 'stranieri.com.pl',
    outro: { start: T_OUTRO, pytanie: 'Złóż życzenia w komentarzu!', pod: o0.klub || 'Polacy za granicą', sociale: D.sociale },
    akcentyDzwieku: [0.05, T_KARTA, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: 'Urodziny dnia! ' + o0.nazwa + (o0.wiek ? ' kończy ' + o0.wiek + ' lat.' : '.') },
      { t: T_OUTRO + 0.15, tekst: 'Wszystkiego najlepszego! Stranieri.', napis: false }
    ], DUR);
  }
  console.log('urodziny-bd: osób=' + osoby.length + ', ' + DUR + 's');
}

/** 5. Wszystkie 4 zagadki Areny (5s, Litery, Hasło→historia, Ścieżka kariery) w stylu B + D */
async function zagadkaBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const rodz = String(D.rodzaj || '');
  const odslona = D.odslona !== false;
  const herb = await pobierz(D.herb, 'assets/herb.png');

  if (rodz === 'sciezka-kariery') {
    const kluby = (Array.isArray(D.kluby) ? D.kluby : []).slice(0, 6);
    const herby = await Promise.all(kluby.map((k, i) => pobierz(k.herb, 'assets/sk-' + i + '.png')));
    const T_ODL = 8.2, T_FIN = 11.2, DUR = 15.0;
    const scenyHtml = `
      <div class="bd-lista" id="scKluby">
        ${kluby.map((k, i) => `<div class="bd-row" id="sk${i}" style="opacity:0">
          <div class="r-nr" style="font-size:32px">${esc(k.lata || '')}</div>
          <div class="r-hb">${herby[i] ? `<img src="${esc(herby[i])}" alt="">` : `<span>${esc(skrot(k.klub))}</span>`}</div>
          <div class="r-tx"><div class="r-t1">${esc(k.klub)}</div></div>
          <div class="r-bdg">KLUB ${i + 1}</div>
        </div>`).join('')}
      </div>
      <div id="scOdslona" class="bd-fakty" style="top:980px;opacity:0">
        <div class="bd-fk"><i>${odslona ? 'ODPOWIEDŹ' : 'KTO TO?'}</i><b>${esc(odslona ? D.nazwa : 'Po ilu klubach zgadłeś? Pisz w komentarzu!')}</b></div>
      </div>
    `;
    const gsapInit = `
${kluby.map((_, i) => `tl.fromTo('#sk${i}', { opacity: 0, x: 46 }, Object.assign({ opacity: 1, x: 0, duration: 0.35, ease: 'expo.out' }, IR), ${r2(0.4 + i * 1.15)});`).join('\n')}
tl.fromTo('#scOdslona', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, IR), ${T_ODL});
`;
    const html = buduj({
      dur: DUR,
      nastroj: 'zloto',
      temat: 'ŚCIEŻKA KARIERY',
      brollPreferowane: ['tunel.mp4', 'murawa.mp4', 'stadion.mp4'],
      scenyHtml,
      gsapInit,
      belka: {
        ikona: String(kluby.length),
        kat: [D.pozycja, D.wiek ? D.wiek + ' lat' : ''].filter(Boolean).join(' · ') || 'Kto to?',
        tyt: 'Który Polak przeszedł tę drogę?',
        liczba: String(kluby.length),
        pod: 'kluby'
      },
      zrodlo: 'Gra dnia · stranieri.com.pl',
      outro: { start: T_FIN, pytanie: 'Po którym klubie zgadłeś?', pod: 'Codzienna gra na stranieri.com.pl', sociale: D.sociale },
      akcentyDzwieku: [0.4, 1.55, 2.7, 3.85, T_ODL, T_FIN]
    });
    fs.writeFileSync(cel, html);
    if (plikLektora) {
      LP.zapisz(fs, plikLektora, [
        { t: 0.15, tekst: 'Kto to? Zgadnij po ścieżce kariery.' },
        { t: T_ODL + 0.1, tekst: odslona ? ('To ' + D.nazwa + '.') : 'Kto to? Pisz w komentarzu.' },
        { t: T_FIN + 0.15, tekst: 'Po którym klubie zgadłeś? Stranieri.', napis: false }
      ], DUR);
    }
    return console.log('sciezka-bd: klubów=' + kluby.length + ', odslona=' + odslona + ', ' + DUR + 's');
  }

  /* krzyzowka-5s, litera-po-literze, haslo-historia */
  const n = Math.max(3, Math.min(12, +D.litery || String(D.slowo || '').length || 6));
  const L = Array.from({ length: n }, (_, i) => D.slowo ? [...String(D.slowo)][i] : (i === 0 ? (D.pierwsza || '') : ''));
  if (rodz === 'litera-po-literze' && Array.isArray(D.odkryte)) {
    D.odkryte.forEach(x => { if (x && x.i >= 0 && x.i < n) L[x.i] = x.l; });
  }
  const T_CZAS = rodz === 'krzyzowka-5s' ? 5.6 : 9.0;
  const T_OUTRO = rodz === 'haslo-historia' ? 17.0 : 10.0;
  const DUR = r2(T_OUTRO + 3.8);
  const fakty = Array.isArray(D.fakty) ? D.fakty.slice(0, 3) : (Array.isArray(D.podpowiedzi) ? D.podpowiedzi.map((p, i) => ({ etykieta: 'PODPOWIEDŹ ' + (i + 1), tekst: p })) : []);
  const GAP = n > 9 ? 6 : 8, KW = Math.min(78, Math.floor((880 - (n - 1) * GAP) / n)), KH = Math.round(KW * 1.25);

  const tilesHtml = `<div style="position:absolute;left:72px;right:72px;top:375px;display:flex;justify-content:center;gap:${GAP}px">
    ${L.map((ch, i) => {
      const startowa = rodz === 'haslo-historia' || (rodz === 'krzyzowka-5s' && (i === 0 || (D.ostatnia && i === n - 1)));
      const pokaz = rodz === 'krzyzowka-5s' && !odslona ? startowa : Boolean(ch);
      const cls = startowa ? '' : 'l-odl';
      const st = startowa ? '' : ' style="opacity:0;display:inline-block"';
      return `<div style="width:${KW}px;height:${KH}px;border-radius:14px;border:3px solid ${pokaz && startowa ? 'var(--akcent)' : ch && rodz !== 'krzyzowka-5s' ? 'var(--akcent)' : 'rgba(242,193,78,.55)'};background:rgba(10,16,38,.92);display:flex;align-items:center;justify-content:center;font:800 ${Math.round(KW * 0.72)}px SC;color:#fff" id="tl${i}">${pokaz ? `<span${cls ? ` class="${cls}"` : ''}${st}>${esc(ch)}</span>` : ''}</div>`;
    }).join('')}
  </div>`;

  const scenyHtml = `
    ${tilesHtml}
    <div class="bd-fakty" style="top:${375 + KH + 34}px">
      ${D.def ? `<div class="bd-fk"><i>DEFINICJA</i><b>${esc(D.def)}</b></div>` : ''}
      ${fakty.map((f, i) => `<div class="bd-fk" id="zfk${i}" style="opacity:0"><i>${esc(f.etykieta || '')}</i><b>${esc(f.tekst || '')}</b></div>`).join('')}
      ${odslona && D.nazwa && rodz !== 'haslo-historia' ? `<div class="bd-fk" id="zOdp" style="opacity:0;border-color:var(--akcent)"><i>ODPOWIEDŹ</i><b>${esc(D.nazwa)}${D.klub ? ' · ' + esc(D.klub) : ''}</b></div>` : ''}
    </div>
  `;

  let literyAnim = '';
  if (rodz === 'krzyzowka-5s' && odslona) {
    literyAnim = `tl.fromTo('.l-odl', { opacity: 0, scale: 0.5 }, Object.assign({ opacity: 1, scale: 1, duration: 0.28, stagger: 0.04, ease: 'back.out(1.6)' }, IR), ${T_CZAS});`;
  } else if (rodz === 'litera-po-literze') {
    const od = Array.isArray(D.odkryte) ? D.odkryte.map(x => +x.i).filter(i => i >= 0 && i < n) : L.map((_, i) => i);
    const ileWczesniej = odslona ? Math.max(1, od.length - 2) : od.length;
    const krok = ileWczesniej > 1 ? (T_CZAS - 1.2) / ileWczesniej : 0.6;
    const linie = od.map((idx, pos) => {
      const czas = pos < ileWczesniej ? r2(0.5 + pos * krok) : r2(T_CZAS + (pos - ileWczesniej) * 0.08);
      return `tl.fromTo('#tl${idx} span', { opacity: 0, scale: 0.5 }, Object.assign({ opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(1.6)' }, IR), ${czas});`;
    });
    literyAnim = linie.join('\n');
  }

  const gsapInit = `
${literyAnim}
${fakty.map((_, i) => `tl.fromTo('#zfk${i}', { opacity: 0, y: 28 }, Object.assign({ opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, IR), ${r2(1.0 + i * (rodz === 'haslo-historia' ? 3.2 : 2.0))});`).join('\n')}
${odslona && D.nazwa && rodz !== 'haslo-historia' ? `tl.fromTo('#zOdp', { opacity: 0, scale: 0.94 }, Object.assign({ opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(1.6)' }, IR), ${T_CZAS});` : ''}
`;

  const belkaTyt = rodz === 'haslo-historia'
    ? (D.nazwa || 'Hasło dnia')
    : (rodz === 'krzyzowka-5s' ? 'Masz 5 sekund — kto to?' : 'Litera po literze — zgadniesz?');
  const pytOutro = rodz === 'haslo-historia'
    ? 'Znasz tę historię? Napisz w komentarzu!'
    : (odslona ? 'Zgadłeś przed czasem?' : 'Kto to? Pisz w komentarzu!');

  const html = buduj({
    dur: DUR,
    nastroj: 'zloto',
    temat: rodz === 'krzyzowka-5s' ? 'MASZ 5 SEKUND' : rodz === 'litera-po-literze' ? 'LITERA PO LITERZE' : 'HASŁO → HISTORIA',
    brollPreferowane: ['murawa.mp4', 'stadion.mp4'],
    kraj: D.kraj || '',
    scenyHtml,
    gsapInit,
    belka: {
      herbyHtml: herb ? `<img src="${esc(herb)}" alt="">` : '',
      ikona: !herb ? String(n) : '',
      kat: [D.liga, D.kraj].filter(Boolean).join(' · ') || 'Krzyżówka dnia',
      tyt: belkaTyt,
      liczba: rodz === 'krzyzowka-5s' ? '5s' : String(n),
      pod: rodz === 'krzyzowka-5s' ? 'czas' : 'liter'
    },
    zrodlo: 'Gra dnia · stranieri.com.pl',
    outro: { start: T_OUTRO, pytanie: pytOutro, pod: 'Codzienna krzyżówka na stranieri.com.pl', sociale: D.sociale },
    akcentyDzwieku: [0.05, 1.0, T_CZAS, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    const startT = rodz === 'krzyzowka-5s' ? 'Masz pięć sekund. Kto to?' : rodz === 'litera-po-literze' ? 'Litera po literze. Kto to?' : 'Hasło dnia. Kto to?';
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: startT },
      ...fakty.map((f, i) => ({ t: r2(1.1 + i * (rodz === 'haslo-historia' ? 3.2 : 2.0)), tekst: String(f.mow || f.tekst || ''), napis: String(f.tekst || '') })),
      { t: T_CZAS + 0.15, tekst: odslona && D.nazwa ? ('Czas! To ' + D.nazwa + '.') : 'Czas! Kto to? Pisz w komentarzu.' },
      { t: T_OUTRO + 0.15, tekst: 'Krzyżówka dnia na stranieri kropka com kropka pe el.', napis: false }
    ], DUR);
  }
  console.log(rodz + '-bd: liter=' + n + ', odslona=' + odslona + ', ' + DUR + 's');
}

module.exports = { golAsystaBD, ktoDzisBD, polacyBD, urodzinyBD, zagadkaBD };
