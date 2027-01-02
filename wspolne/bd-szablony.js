// STRANIERI — wspólne szablony Hybrydy B + D 85/15 (17.57):
// gol/asysta, kto dziś gra, polacy dnia / po meczach, urodziny oraz 4 gry Areny.
'use strict';
const fs = require('fs');
const BD = require('./bd-silnik.js');
const LP = require('./lektorpl.js');
const KR = require('./kraje.js');
const KUR = require('./kurator.js');
const { esc, r2, skrot, odm, pobierz, buduj } = BD;

const herbBox = (p, n) => p ? `<img src="${esc(p)}" alt="">` : `<div class="tar">${esc(skrot(n))}</div>`;
const normF = x => x ? String(x).replace(/\\/g, '/') : '';

/** 1. Gol / Asysta w standardzie 85/15 (B + D) */
async function golAsystaBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const asy = D.typ === 'asysta' || /asysta/.test(String(D.rodzaj || ''));
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const krajInfo = KR.kraj(D);
  const krajNazwa = krajInfo ? krajInfo.nazwa : String(D.kraj || '');
  const nazwa = String(z.nazwa || [z.imie, z.nazwisko].filter(Boolean).join(' ') || z.nazwisko || 'Polski zawodnik').trim();

  const [hHome, hAway, tlo1, tlo2, wiki] = await Promise.all([
    pobierz(m.homeHerb, 'assets/herb-home.png'),
    pobierz(m.awayHerb, 'assets/herb-away.png'),
    KUR.pobierzTloCC(krajNazwa || 'sanSiro', 'assets/bg-stadion.jpg', 0),
    KUR.pobierzTloCC(krajNazwa || 'portoNight', 'assets/bg-miasto.jpg', 1),
    KUR.szukajZdjeciaZawodnika(nazwa, z.klub || '', 'assets/foto-cc.jpg', { tryb: 'aktualne' })
  ]);

  const minuta = String(D.minuta || '').replace(/['′]/g, '');
  const ktory = +D.ktory || 1;
  const ma = (asy ? 'ASYSTA ' : ktory >= 3 ? 'HAT-TRICK ' : ktory === 2 ? 'DUBLET ' : 'GOL ') + (z.kobieta ? 'POLKI' : 'POLAKA');
  const nr = s ? (asy ? +s.asysty || null : +s.gole || null) : null;
  const bilans = s && s.mecze ? [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']]
    .filter(q => q[0] != null).map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ') : '';

  const tiktok = /tiktok/.test(String(D.rodzaj || '')) || D.tiktok === true;
  const strzelec = D.strzelec ? String(D.strzelec) : '';
  const asystent = D.asystent && D.asystent.nazwa ? String(D.asystent.nazwa) : '';
  const klCSS = asy ? 'sky' : 'hl';
  const herbGlowny = m.nasz === 'away' ? herbBox(hAway, m.away) : herbBox(hHome, m.home);
  const herbyPary = herbBox(hHome, m.home) + herbBox(hAway, m.away);

  const schematHtml = asy ? `
    <div class="glass-panel" style="padding:22px 28px">
      <div style="display:flex;justify-content:space-between;font:800 20px SS;letter-spacing:.14em;color:#93C5FD;text-transform:uppercase;margin-bottom:10px">
        <span>SCHEMAT AKCJI · ${esc(minuta || '59')}′</span><span>ASYSTA POLAKA</span>
      </div>
      <svg viewBox="0 0 760 150" width="100%" height="150" xmlns="http://www.w3.org/2000/svg">
        <path d="M 85 112 Q 280 18 500 66" fill="none" stroke="#60A5FA" stroke-width="5" stroke-dasharray="12 8"/>
        <path d="M 500 66 L 690 42" fill="none" stroke="#FFFFFF" stroke-width="5"/>
        <circle cx="85" cy="112" r="14" fill="#2563EB" stroke="#fff" stroke-width="4"/>
        <circle cx="500" cy="66" r="12" fill="#060A18" stroke="#60A5FA" stroke-width="4"/>
        <rect x="684" y="20" width="26" height="44" fill="none" stroke="#F2C14E" stroke-width="4"/>
        <text x="85" y="144" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">${esc(z.nazwisko || nazwa).toUpperCase()}</text>
        <text x="500" y="106" text-anchor="middle" fill="#93C5FD" font-size="22" font-weight="800">${esc(strzelec || 'STRZELEC').toUpperCase()}</text>
        <text x="697" y="92" text-anchor="middle" fill="#F2C14E" font-size="22" font-weight="800">GOL</text>
      </svg>
    </div>` : '';

  const T1 = 0, D1 = 4.4, T2 = 4.4, D2 = 6.6, T3 = 11.0, D3 = 7.0, T_OUTRO = 16.5, DUR = 19.6;

  const shot2Img = normF((wiki && wiki.plik) || (tlo2 && tlo2.plik) || (tlo1 && tlo1.plik));
  const shots = [
    {
      t: T1, dur: D1,
      img: normF(tlo1 && tlo1.plik),
      pos: '50% 45%', zoomFrom: 1.05, zoomTo: 1.15, panX: -16,
      credit: (tlo1 && tlo1.credit) || 'B-ROLL CC · STADION',
      belka: {
        herbyHtml: herbyPary,
        kat: (m.liga || 'STRANIERI NA ŻYWO') + (minuta ? ' · ' + minuta + '′' : ''),
        tyt: (m.home || '') + ' ' + m.hg + ' : ' + m.ag + ' ' + (m.away || ''),
        podTyt: nazwa + (asy ? ' otwiera drogę do bramki' : ktory >= 3 ? ' kompletuje hat-tricka!' : ' trafia do siatki'),
        liczba: minuta ? minuta + '′' : (m.hg + ':' + m.ag),
        pod: asy ? 'asysta' : 'gol'
      }
    },
    {
      t: T2, dur: D2,
      img: shot2Img,
      pos: wiki ? '50% 18%' : '50% 42%', zoomFrom: 1.04, zoomTo: 1.12, panX: 14,
      credit: (wiki && wiki.credit) || (tlo2 && tlo2.credit) || 'STRANIERI.COM.PL',
      insertHtml: schematHtml || '',
      belka: {
        herbyHtml: herbGlowny,
        kat: nazwa + (z.klub ? ' · ' + z.klub : ''),
        tyt: (asy ? 'ASYSTA' : ktory >= 3 ? 'HAT-TRICK' : ktory === 2 ? 'DUBLET' : 'GOL POLAKA') + (D.karny ? ' (KARNY)' : ''),
        podTyt: (m.home || '') + ' ' + m.hg + ':' + m.ag + ' ' + (m.away || '') + (asystent ? ' · Asysta: ' + asystent : ''),
        liczba: m.hg + ':' + m.ag,
        pod: nr ? (nr + '. ' + (asy ? 'asysta' : 'gol')) : 'wynik'
      }
    },
    {
      t: T3, dur: D3,
      img: normF((tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)),
      pos: '50% 48%', zoomFrom: 1.12, zoomTo: 1.04, panX: -12,
      credit: (tlo2 && tlo2.credit) || 'DANE: STRANIERI.COM.PL',
      belka: {
        herbyHtml: herbGlowny,
        kat: 'SEZON ' + ((s && s.etykieta) || '2026/27'),
        tyt: nr ? (nr + '. ' + (asy ? 'ASYSTA' : 'GOL') + ' W SEZONIE') : (nazwa + ' w gazie'),
        podTyt: bilans || (z.klub || m.liga || 'Forma w lidze'),
        liczba: nr ? String(nr) : (m.hg + ':' + m.ag),
        pod: asy ? 'asysty' : 'gole'
      }
    }
  ];

  const hakTop = D.hak && (D.hak.l1 || D.hak.l2)
    ? `<span class="${klCSS}">${esc(D.hak.l1 || ma)}</span><br/>${esc(D.hak.l2 || '')}`
    : `${ma}<br/><span class="${klCSS}">${esc(krajInfo && krajInfo.w ? krajInfo.w.toUpperCase() : (z.klub || '').toUpperCase())}!</span>`;

  const subtitles = [
    { t: 0.15, html: hakTop },
    { t: 2.3, html: `${esc((z.nazwisko || nazwa).toUpperCase())}<br/><span class="${klCSS}">${minuta ? minuta + '. MINUTA' : 'W FORMIE!'}</span>` },
    { t: 4.7, html: asy ? `<span class="sky">IDEALNA PIŁKA</span><br/>W POLE KARNE` : `${ktory >= 3 ? '<span class="hl">HAT-TRICK</span>' : ktory === 2 ? '<span class="hl">DUBLET</span>' : '<span class="hl">GOL</span>'} POLAKA<br/>W ${esc((z.klub || '').toUpperCase())}` },
    { t: 8.0, html: `${esc((m.home || '').toUpperCase())} ${esc(m.hg)}:${esc(m.ag)}<br/>${esc((m.away || '').toUpperCase())}` },
    { t: 11.4, html: nr ? `TO JUŻ <span class="${klCSS}">${nr}. ${asy ? 'ASYSTA' : 'GOL'}</span><br/>W TYM SEZONIE` : `KOLEJNY MOCNY<br/><span class="${klCSS}">WYSTĘP POLAKA</span>` }
  ];

  const html = buduj({
    dur: DUR,
    nastroj: asy ? 'blekit' : 'newsroom',
    temat: (krajNazwa ? krajNazwa + ' · ' : '') + (asy ? 'ASYSTA NA ŻYWO' : 'GOL NA ŻYWO'),
    live: true,
    brollPreferowane: asy ? ['murawa.mp4', 'stadion.mp4'] : ['stadion.mp4', 'murawa.mp4'],
    kraj: krajNazwa,
    shots,
    subtitles,
    outro: {
      start: T_OUTRO,
      pytanie: asy ? 'Dobre podanie? Oceń w komentarzu!' : 'Jak oceniasz to trafienie?',
      pod: (m.home || '') + ' ' + m.hg + ':' + m.ag + ' ' + (m.away || '') + ' · /boisko',
      sociale: D.sociale,
      bezPlanszy: tiktok
    },
    akcentyDzwieku: [0.05, T2, T3, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    const naz = (z.nazwisko || nazwa).split(' ').slice(-1)[0];
    const mi = LP.minuta(D.minuta);
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: ma + (krajInfo && krajInfo.w ? ' ' + krajInfo.w : '') + '!' },
      { t: 4.5, tekst: nazwa + (mi ? ' w ' + mi + ' minucie.' : '.'), napis: nazwa + (minuta ? ', ' + minuta + '′.' : '.') },
      { t: 11.2, tekst: LP.wynik(m.hg, m.ag) + (nr && LP.ktory(nr, asy ? 'asysta' : 'gol') ? ' To ' + LP.ktory(nr, asy ? 'asysta' : 'gol') + ' w tym sezonie.' : ''), napis: false },
      { t: T_OUTRO + 0.1, tekst: 'Stranieri. Każdy mecz, każdy gol.', napis: false }
    ], DUR);
  }
  console.log((asy ? 'asysta' : 'gol') + '-bd-85: ' + nazwa + ' ' + m.hg + ':' + m.ag + ', ' + DUR + 's');
}

/** 2. „Kto dziś gra” w standardzie 85/15 (Mecz dnia VS + max 3 wiersze na szkle) */
async function ktoDzisBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const mecze = (Array.isArray(D.lista) ? D.lista : []).slice(0, 8);
  const herbyK = await Promise.all(mecze.map((x, i) => pobierz(x.herb, 'assets/k-h-' + i + '.png')));
  const herbyR = await Promise.all(mecze.map((x, i) => pobierz(x.herbRywala, 'assets/k-r-' + i + '.png')));
  const [tlo1, tlo2, tlo3] = await Promise.all([
    KUR.pobierzTloCC('sanSiro', 'assets/bg1.jpg', 0),
    KUR.pobierzTloCC('dragao', 'assets/bg2.jpg', 1),
    KUR.pobierzTloCC('portoNight', 'assets/bg3.jpg', 2)
  ]);

  const hit = mecze[0] || { klub: 'Atalanta', rywal: 'AC Milan', godz: '18:00' };
  const gr1 = mecze.slice(1, 4);
  const gr2 = mecze.slice(4, 7);
  const dz = String(D.data || 'Dziś');
  const T1 = 0, D1 = 5.4, T2 = 5.4, D2 = 6.2, T3 = 11.6, D3 = 5.8, T_OUTRO = 16.0, DUR = 19.2;

  const vsCard = `
    <div class="glass-panel" style="text-align:center;border-color:rgba(242,193,78,.45)">
      <div style="font:800 22px SS;letter-spacing:.18em;color:#F2C14E;text-transform:uppercase">★ MECZ DNIA · ${esc(hit.godz || '20:45')}</div>
      <div class="vs-row">
        <div class="vs-side">${herbBox(herbyK[0], hit.klub)}<span>${esc(hit.klub)}</span></div>
        <div class="vs-mid">VS</div>
        <div class="vs-side">${herbBox(herbyR[0], hit.rywal || '')}<span>${esc(hit.rywal || 'Rywal')}</span></div>
      </div>
    </div>`;

  const wierszeHtml = (arr, off) => arr.length ? `<div class="g-rows">${arr.map((x, idx) => `
    <div class="g-row${idx === 0 ? ' hi' : ''}">
      <div style="display:flex;align-items:center;gap:14px;min-width:0">
        ${herbyK[off + idx] ? `<img src="${esc(herbyK[off + idx])}" alt="">` : ''}
        <div style="min-width:0"><div class="gt">${esc(x.klub)}${x.rywal ? ' – ' + esc(x.rywal) : ''}</div><div class="gs">Mecz naszych za granicą</div></div>
      </div>
      <div class="gm">${esc(x.godz || 'Dziś')}</div>
    </div>`).join('')}</div>` : '';

  const shots = [
    {
      t: T1, dur: D1, img: normF(tlo1 && tlo1.plik), pos: '50% 45%', zoomFrom: 1.05, zoomTo: 1.14, panX: -12,
      credit: (tlo1 && tlo1.credit) || 'B-ROLL CC · ROZKŁAD DNIA',
      insertHtml: vsCard,
      belka: { herbyHtml: herbBox(herbyK[0], hit.klub), kat: dz + ' · HIT DNIA', tyt: hit.klub + (hit.rywal ? ' – ' + hit.rywal : ''), podTyt: 'Polski występ w najciekawszym meczu dnia', liczba: hit.godz || 'HIT', pod: 'start' }
    },
    {
      t: T2, dur: D2, img: normF((tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)), pos: '50% 44%', zoomFrom: 1.04, zoomTo: 1.12, panX: 10,
      credit: (tlo2 && tlo2.credit) || 'GODZINY POLSKIE · STRANIERI',
      insertHtml: wierszeHtml(gr1, 1),
      belka: { ikona: String(mecze.length), kat: 'WIECZÓR Z POLAKAMI · TOP ' + Math.max(gr1.length, 1), tyt: gr1.map(x => x.klub).join(' · ') || hit.klub, podTyt: 'Wszystkie mecze śledzisz na żywo w hubie', liczba: String(mecze.length), pod: 'hitów' }
    },
    {
      t: T3, dur: D3, img: normF((tlo3 && tlo3.plik) || (tlo1 && tlo1.plik)), pos: '50% 48%', zoomFrom: 1.12, zoomTo: 1.04, panX: -8,
      credit: (tlo3 && tlo3.credit) || 'STRANIERI.COM.PL/BOISKO',
      insertHtml: wierszeHtml(gr2.length ? gr2 : gr1, gr2.length ? 4 : 1),
      belka: { ikona: 'PL', kat: 'POLACY ZA GRANICĄ · ' + dz, tyt: 'PEŁNA ROZPISKA NA ŻYWO', podTyt: 'Składy, gole i noty w jednym miejscu', liczba: (hit.godz || 'LIVE'), pod: 'dziś' }
    }
  ];

  const subtitles = [
    { t: 0.15, html: `DZIŚ GRAJĄ<br/><span class="hl">POLACY W EUROPIE</span>` },
    { t: 2.5, html: `HIT DNIA:<br/><span class="hl">${esc(hit.klub.toUpperCase())}</span>` },
    { t: 5.6, html: gr1[0] ? `${esc((gr1[0].godz || '').toUpperCase())} <span class="hl">${esc(gr1[0].klub.toUpperCase())}</span>` : `WIECZÓR PEŁEN<br/><span class="hl">EMOCJI</span>` },
    { t: 8.8, html: `SPRAWDŹ<br/><span class="hl">NAJWAŻNIEJSZE MECZE</span>` },
    { t: 11.9, html: `PEŁNA ROZPISKA<br/>W <span class="hl">NASZYM HUBIE</span>` }
  ];

  const html = buduj({
    dur: DUR,
    nastroj: 'newsroom',
    temat: dz + ' · KTO DZIŚ GRA',
    brollPreferowane: ['stadion.mp4', 'murawa.mp4'],
    shots,
    subtitles,
    outro: { start: T_OUTRO, pytanie: 'Który mecz dzisiaj oglądasz?', pod: 'Wszystkie relacje na żywo · /boisko', sociale: D.sociale },
    akcentyDzwieku: [0.05, T2, T3, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: 'Kto dziś gra za granicą? Mecz dnia to ' + hit.klub + (hit.rywal ? ' przeciwko ' + hit.rywal : '') + '.' },
      { t: 5.5, tekst: 'Sprawdź kolejne godziny spotkań naszych zawodników.' },
      { t: T_OUTRO + 0.1, tekst: 'Który mecz oglądasz? Pełny rozkład na stranieri.', napis: false }
    ], DUR);
  }
  console.log('kto-dzis-bd-85: meczów=' + mecze.length + ', ' + DUR + 's');
}

/** 3. „Polacy dnia / Po meczach” w standardzie 85/15 (odliczanie #3 → #2 → #1 MVP z portretami CC) */
async function polacyBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const poMeczach = D.rodzaj === 'po-meczach';
  const surowa = poMeczach ? (D.wiersze || []) : (D.top || []);
  const normW = surowa.slice(0, 6).map((x, i) => ({
    i,
    nazwa: String(x.nazwa || x.nazwisko || '').trim(),
    klub: String(x.klub || '').trim(),
    opis: String(x.opis || '').trim(),
    nota: x.nota != null ? +x.nota : null,
    herb: x.herb || (x.mecz && (x.mecz.strona === 'away' ? x.mecz.herbA : x.mecz.herbH)) || '',
    meczTxt: x.mecz ? `${x.mecz.home} ${x.mecz.hg}:${x.mecz.ag} ${x.mecz.away}` : ''
  }));

  const herby = await Promise.all(normW.map((x, i) => pobierz(x.herb, 'assets/p-h-' + i + '.png')));
  const top3 = normW.slice(0, 3); // [0]=#1, [1]=#2, [2]=#3
  const p3 = top3[2] || top3[0], p2 = top3[1] || top3[0], p1 = top3[0] || { nazwa: 'Lider dnia', klub: '', opis: '' };
  const hIdx = idx => Math.min(idx, Math.max(0, herby.length - 1));

  const [tlo0, z3, z2, z1, tloAlt] = await Promise.all([
    KUR.pobierzTloCC('dragao', 'assets/p-bg0.jpg', 0),
    p3 ? KUR.szukajZdjeciaZawodnika(p3.nazwa, p3.klub, 'assets/p-f3.jpg', { tryb: 'aktualne' }) : null,
    p2 ? KUR.szukajZdjeciaZawodnika(p2.nazwa, p2.klub, 'assets/p-f2.jpg', { tryb: 'aktualne' }) : null,
    p1 ? KUR.szukajZdjeciaZawodnika(p1.nazwa, p1.klub, 'assets/p-f1.jpg', { tryb: 'aktualne' }) : null,
    KUR.pobierzTloCC('sanSiro', 'assets/p-bg1.jpg', 1)
  ]);

  const ile = +(D.liczby && D.liczby.wystepy) || +D.naszych || normW.length;
  const goleL = D.liczby && D.liczby.gole != null ? D.liczby.gole : null;
  const asyL = D.liczby && D.liczby.asysty != null ? D.liczby.asysty : null;
  const bilans = goleL != null ? `${ile} WYSTĘPÓW · ${goleL} GOLI` : `${ile} WYSTĘPÓW POLAKÓW`;

  const T1 = 0, D1 = 3.8, T2 = 3.8, D2 = 5.0, T3 = 8.8, D3 = 5.0, T4 = 13.8, D4 = 5.2, T_OUTRO = 17.4, DUR = 20.6;
  const metryka = x => x.nota ? String(x.nota).replace('.', ',') : (x.opis ? x.opis.split('·')[0].trim().slice(0, 8) : 'TOP');
  const podMet = x => x.nota ? 'nota' : 'występ';

  const shots = [
    {
      t: T1, dur: D1, img: normF(tlo0 && tlo0.plik), pos: '50% 45%', zoomFrom: 1.07, zoomTo: 1.15, panX: 12,
      credit: (tlo0 && tlo0.credit) || 'B-ROLL CC · RAPORT DNIA',
      belka: { ikona: String(ile), kat: 'BILANS DNIA · POLACY ZA GRANICĄ', tyt: bilans, podTyt: 'Odliczamy TOP 3 najlepsze występy dnia', liczba: 'TOP 3', pod: 'noty' }
    },
    {
      t: T2, dur: D2, img: normF((z3 && z3.plik) || (tloAlt && tloAlt.plik) || (tlo0 && tlo0.plik)), pos: z3 ? '50% 16%' : '50% 42%', zoomFrom: 1.04, zoomTo: 1.12, panX: -10,
      credit: (z3 && z3.credit) || (tloAlt && tloAlt.credit) || 'STRANIERI.COM.PL',
      insertHtml: `<div class="podium-badge">#3</div>`,
      belka: { herbyHtml: herbBox(herby[hIdx(2)], p3.klub), kat: 'MIEJSCE #3 · ' + (p3.klub || 'ZAGRANICA'), tyt: p3.nazwa, podTyt: p3.meczTxt || p3.opis, liczba: metryka(p3), pod: podMet(p3) }
    },
    {
      t: T3, dur: D3, img: normF((z2 && z2.plik) || (tlo0 && tlo0.plik)), pos: z2 ? '50% 16%' : '50% 42%', zoomFrom: 1.04, zoomTo: 1.12, panX: 10,
      credit: (z2 && z2.credit) || (tlo0 && tlo0.credit) || 'STRANIERI.COM.PL',
      insertHtml: `<div class="podium-badge">#2</div>`,
      belka: { herbyHtml: herbBox(herby[hIdx(1)], p2.klub), kat: 'MIEJSCE #2 · ' + (p2.klub || 'ZAGRANICA'), tyt: p2.nazwa, podTyt: p2.meczTxt || p2.opis, liczba: metryka(p2), pod: podMet(p2) }
    },
    {
      t: T4, dur: D4, img: normF((z1 && z1.plik) || (tloAlt && tloAlt.plik) || (tlo0 && tlo0.plik)), pos: z1 ? '50% 16%' : '50% 42%', zoomFrom: 1.05, zoomTo: 1.14, panX: -8,
      credit: (z1 && z1.credit) || (tloAlt && tloAlt.credit) || 'STRANIERI.COM.PL',
      insertHtml: `<div class="podium-badge mvp">#1 MVP</div>`,
      belka: { herbyHtml: herbBox(herby[0], p1.klub), kat: 'MIEJSCE #1 · ZAWODNIK DNIA', tyt: p1.nazwa, podTyt: p1.meczTxt || p1.opis, liczba: metryka(p1), pod: podMet(p1) }
    }
  ];

  const subtitles = [
    { t: 0.15, html: `<span class="hl">${ile} WYSTĘPÓW</span>${goleL != null ? ` · <span class="hl">${goleL} GOLI</span>` : ''}<br/>ODLICZAMY TOP 3` },
    { t: 4.0, html: `NUMER TRZY:<br/><span class="hl">${esc(p3.nazwa.toUpperCase())}</span>` },
    { t: 6.4, html: `${esc((p3.opis || p3.klub).toUpperCase())}` },
    { t: 9.0, html: `NUMER DWA:<br/><span class="hl">${esc(p2.nazwa.toUpperCase())}</span>` },
    { t: 11.4, html: `${esc((p2.opis || p2.klub).toUpperCase())}` },
    { t: 14.0, html: `NUMER JEDEN:<br/><span class="hl">${esc(p1.nazwa.toUpperCase())}</span>` },
    { t: 15.8, html: `MVP DNIA:<br/><span class="hl">${esc((p1.opis || metryka(p1)).toUpperCase())}</span>` }
  ];

  const html = buduj({
    dur: DUR,
    nastroj: 'newsroom',
    temat: poMeczach ? 'PO MECZACH · TOP 3' : (D.wczoraj ? 'POLACY WCZORAJ · TOP 3' : 'POLACY DNIA · TOP 3'),
    brollPreferowane: ['stadion.mp4', 'murawa.mp4'],
    shots,
    subtitles,
    outro: { start: T_OUTRO, pytanie: 'Kto zasłużył na zawodnika dnia?', pod: 'Wszystkie noty i statystyki w hubie', sociale: D.sociale },
    akcentyDzwieku: [0.05, T2, T3, T4, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: 'Oto trójka Polaków, którzy wyróżnili się za granicą. Numer trzy: ' + p3.nazwa + '.' },
      { t: 8.8, tekst: 'Numer dwa: ' + p2.nazwa + '.' },
      { t: 13.8, tekst: 'I numer jeden dnia: ' + p1.nazwa + (p1.opis ? ' — ' + p1.opis : '') + '.' },
      { t: T_OUTRO + 0.1, tekst: 'Kto zagrał najlepiej? Komentuj na stranieri.', napis: false }
    ], DUR);
  }
  console.log((poMeczach ? 'po-meczach' : 'polacy') + '-bd-85: ' + normW.length + ' wierszy, ' + DUR + 's');
}

/** 4. „Urodziny dnia” w standardzie 85/15 (pełnoekranowy portret CC + fakty) */
async function urodzinyBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const osoby = (Array.isArray(D.osoby) ? D.osoby : []).slice(0, 3);
  const herby = await Promise.all(osoby.map((o, i) => pobierz(o.herb, 'assets/u-h-' + i + '.png')));
  const o0 = osoby[0] || { nazwa: 'Polski piłkarz', klub: 'Europa', wiek: 25 };

  const [wiki, tlo1, tlo2] = await Promise.all([
    KUR.szukajZdjeciaZawodnika(o0.nazwa, o0.klub, 'assets/u-foto.jpg', { tryb: 'aktualne' }),
    KUR.pobierzTloCC(o0.liga || 'warsawNight', 'assets/u-bg1.jpg', 0),
    KUR.pobierzTloCC('portoNight', 'assets/u-bg2.jpg', 1)
  ]);

  const T1 = 0, D1 = 5.4, T2 = 5.4, D2 = 6.2, T_OUTRO = 11.4, DUR = 14.5;
  const karty = `
    <div class="bd-fakty" style="position:relative;left:auto;right:auto;top:auto;width:820px">
      ${osoby.map((x, i) => `<div class="bd-fk"><i>SOLENIZANT · ${esc(x.wiek ? x.wiek + ' LAT' : '')}</i><b>${esc(x.nazwa)} — ${esc(x.klub)}</b></div>`).join('')}
    </div>`;

  const shots = [
    {
      t: T1, dur: D1, img: normF((wiki && wiki.plik) || (tlo1 && tlo1.plik)), pos: wiki ? '50% 16%' : '50% 44%', zoomFrom: 1.04, zoomTo: 1.13, panX: 10,
      credit: (wiki && wiki.credit) || (tlo1 && tlo1.credit) || 'STRANIERI.COM.PL',
      belka: { herbyHtml: herbBox(herby[0], o0.klub), kat: 'URODZINY DNIA · ' + (D.data || 'DZIŚ'), tyt: o0.nazwa, podTyt: o0.klub + (o0.liga ? ' · ' + o0.liga : ''), liczba: o0.wiek ? String(o0.wiek) : '🎂', pod: 'lat' }
    },
    {
      t: T2, dur: D2, img: normF((tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)), pos: '50% 48%', zoomFrom: 1.12, zoomTo: 1.04, panX: -10,
      credit: (tlo2 && tlo2.credit) || 'BAZA STRANIERI.COM.PL',
      insertHtml: karty,
      belka: { herbyHtml: herbBox(herby[0], o0.klub), kat: 'ŚWIĘTO W KLUBIE', tyt: osoby.map(x => x.nazwa).join(', '), podTyt: 'Polacy za granicą · pełne profile w hubie', liczba: String(osoby.length), pod: odm(osoby.length, 'osoba', 'osoby', 'osób') }
    }
  ];

  const subtitles = [
    { t: 0.15, html: `URODZINY DNIA:<br/><span class="hl">${esc(o0.nazwa.toUpperCase())}</span>` },
    { t: 2.8, html: `KOŃCZY DZIŚ<br/><span class="hl">${esc(o0.wiek || '')} LAT</span>` },
    { t: 5.8, html: `GRA W BARWACH<br/><span class="hl">${esc(o0.klub.toUpperCase())}</span>` }
  ];

  const html = buduj({
    dur: DUR,
    nastroj: 'historia',
    temat: 'URODZINY · ' + (D.data || 'DZIŚ'),
    brollPreferowane: ['stadion.mp4', 'murawa.mp4'],
    shots,
    subtitles,
    outro: { start: T_OUTRO, pytanie: 'Złóż życzenia w komentarzu!', pod: o0.klub || 'Polacy za granicą', sociale: D.sociale },
    akcentyDzwieku: [0.05, T2, T_OUTRO]
  });

  fs.writeFileSync(cel, html);
  if (plikLektora) {
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: 'Urodziny dnia! ' + o0.nazwa + (o0.wiek ? ' kończy dziś ' + o0.wiek + ' lat.' : '.') },
      { t: T_OUTRO + 0.1, tekst: 'Wszystkiego najlepszego! Stranieri.', napis: false }
    ], DUR);
  }
  console.log('urodziny-bd-85: osób=' + osoby.length + ', ' + DUR + 's');
}

/** 5. Wszystkie 4 zagadki Areny (5s, Litery, Hasło→historia, Ścieżka kariery) w standardzie 85/15 */
async function zagadkaBD(D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  const rodz = String(D.rodzaj || '');
  const odslona = D.odslona !== false;
  const herb = await pobierz(D.herb, 'assets/herb.png');

  const [tlo1, tlo2, tlo3] = await Promise.all([
    KUR.pobierzTloCC('warsawNight', 'assets/a-bg1.jpg', 0),
    KUR.pobierzTloCC('sanSiro', 'assets/a-bg2.jpg', 1),
    KUR.pobierzTloCC('runwayNight', 'assets/a-bg3.jpg', 2)
  ]);

  if (rodz === 'sciezka-kariery') {
    const kluby = (Array.isArray(D.kluby) ? D.kluby : []).slice(0, 6);
    const herby = await Promise.all(kluby.map((k, i) => pobierz(k.herb, 'assets/sk-' + i + '.png')));
    const T_ODL = 8.4, T_FIN = 11.8, DUR = 15.2;

    const shots = [
      { t: 0, dur: 4.5, img: normF(tlo1 && tlo1.plik), pos: '50% 45%', zoomFrom: 1.05, zoomTo: 1.14, panX: -12, credit: 'B-ROLL CC · ARENA STRANIERI' },
      { t: 4.5, dur: 7.3, img: normF((tlo2 && tlo2.plik) || (tlo1 && tlo1.plik)), pos: '50% 50%', zoomFrom: 1.12, zoomTo: 1.04, panX: 10, credit: 'ARENA · KTO TO? Pisz w komentarzu!' }
    ];

    const subtitles = [
      { t: 0.15, html: `ZGADNIESZ PO<br/><span class="hl">ŚCIEŻCE KARIERY?</span>` },
      { t: 4.6, html: odslona ? `PO KTÓRYM KLUBIE<br/><span class="hl">ZGADŁEŚ?</span>` : `WIESZ KTO TO?<br/><span class="red">PISZ W KOMENTARZU!</span>` },
      { t: T_ODL + 0.05, html: odslona ? `ODPOWIEDŹ:<br/><span class="hl">${esc((D.nazwa || '').toUpperCase())}</span>` : `PO KTÓRYM KLUBIE<br/><span class="hl">ZGADŁEŚ?</span>` }
    ];

    const scenyHtml = `
      <div class="bd-lista" id="scKluby" style="top:310px">
        ${kluby.map((k, i) => `<div class="bd-row" id="sk${i}" style="opacity:0">
          <div class="r-nr" style="font-size:32px">${esc(k.lata || '')}</div>
          <div class="r-hb">${herby[i] ? `<img src="${esc(herby[i])}" alt="">` : `<span>${esc(skrot(k.klub))}</span>`}</div>
          <div class="r-tx"><div class="r-t1">${esc(k.klub)}</div></div>
          <div class="r-bdg">KLUB ${i + 1}</div>
        </div>`).join('')}
      </div>
    `;
    const gsapInit = `
${kluby.map((_, i) => `tl.fromTo('#sk${i}', { opacity: 0, x: 46 }, Object.assign({ opacity: 1, x: 0, duration: 0.35, ease: 'expo.out' }, IR), ${r2(0.4 + i * 1.15)});`).join('\n')}
`;
    const html = buduj({
      dur: DUR,
      nastroj: 'arena',
      temat: 'ARENA · ŚCIEŻKA KARIERY',
      brollPreferowane: ['tunel.mp4', 'murawa.mp4', 'stadion.mp4'],
      shots,
      subtitles,
      scenyHtml,
      gsapInit,
      belka: {
        ikona: String(kluby.length),
        kat: [D.pozycja, D.wiek ? D.wiek + ' lat' : ''].filter(Boolean).join(' · ') || 'Zagadka dnia',
        tyt: 'Który Polak przeszedł tę drogę?',
        podTyt: 'Napisz nazwisko w komentarzu',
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
    return console.log('sciezka-bd-85: klubów=' + kluby.length + ', odslona=' + odslona + ', ' + DUR + 's');
  }

  /* krzyzowka-5s, litera-po-literze, haslo-historia */
  const n = Math.max(3, Math.min(12, +D.litery || String(D.slowo || '').length || 6));
  const L = Array.from({ length: n }, (_, i) => D.slowo ? [...String(D.slowo)][i] : (i === 0 ? (D.pierwsza || '') : ''));
  if (rodz === 'litera-po-literze' && Array.isArray(D.odkryte)) {
    D.odkryte.forEach(x => { if (x && x.i >= 0 && x.i < n) L[x.i] = x.l; });
  }
  const T_CZAS = rodz === 'krzyzowka-5s' ? 5.6 : 9.0;
  const T_OUTRO = rodz === 'haslo-historia' ? 17.0 : 10.6;
  const DUR = r2(T_OUTRO + 3.6);
  const fakty = Array.isArray(D.fakty) ? D.fakty.slice(0, 3) : (Array.isArray(D.podpowiedzi) ? D.podpowiedzi.map((p, i) => ({ etykieta: 'PODPOWIEDŹ ' + (i + 1), tekst: p })) : []);
  const GAP = n > 9 ? 6 : 8, KW = Math.min(78, Math.floor((880 - (n - 1) * GAP) / n)), KH = Math.round(KW * 1.25);

  const wiki = rodz === 'haslo-historia' && D.nazwa
    ? await KUR.szukajZdjeciaZawodnika(D.nazwa, D.klub || '', 'assets/h-foto.jpg', { tryb: 'historia' })
    : null;

  const shots = [
    { t: 0, dur: 5.2, img: normF((wiki && wiki.plik) || (tlo1 && tlo1.plik)), pos: wiki ? '50% 16%' : '50% 45%', zoomFrom: 1.05, zoomTo: 1.13, panX: -10, credit: (wiki && wiki.credit) || 'B-ROLL CC · ARENA STRANIERI' },
    { t: 5.2, dur: Math.max(4, DUR - 5.2), img: normF((tlo3 && tlo3.plik) || (tlo2 && tlo2.plik)), pos: '50% 50%', zoomFrom: 1.12, zoomTo: 1.04, panX: 8, credit: 'ARENA · STRANIERI.COM.PL' }
  ];

  const tilesHtml = `<div style="position:absolute;left:72px;right:72px;top:300px;display:flex;justify-content:center;gap:${GAP}px">
    ${L.map((ch, i) => {
      const startowa = rodz === 'haslo-historia' || (rodz === 'krzyzowka-5s' && (i === 0 || (D.ostatnia && i === n - 1)));
      const pokaz = rodz === 'krzyzowka-5s' && !odslona ? startowa : Boolean(ch);
      const cls = startowa ? '' : 'l-odl';
      const st = startowa ? '' : ' style="opacity:0;display:inline-block"';
      return `<div style="width:${KW}px;height:${KH}px;border-radius:14px;border:3px solid ${pokaz && startowa ? 'var(--akcent)' : ch && rodz !== 'krzyzowka-5s' ? 'var(--akcent)' : 'rgba(242,193,78,.55)'};background:rgba(6,10,24,.88);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;font:800 ${Math.round(KW * 0.72)}px SC;color:#fff" id="tl${i}">${pokaz ? `<span${cls ? ` class="${cls}"` : ''}${st}>${esc(ch)}</span>` : ''}</div>`;
    }).join('')}
  </div>`;

  const scenyHtml = `
    ${tilesHtml}
    <div class="bd-fakty" style="top:${300 + KH + 28}px">
      ${D.def ? `<div class="bd-fk"><i>DEFINICJA</i><b>${esc(D.def)}</b></div>` : ''}
      ${fakty.map((f, i) => `<div class="bd-fk" id="zfk${i}" style="opacity:0"><i>${esc(f.etykieta || '')}</i><b>${esc(f.tekst || '')}</b></div>`).join('')}
    </div>
  `;

  let literyAnim = '';
  if (rodz === 'krzyzowka-5s' && odslona) {
    literyAnim = `tl.fromTo('.l-odl', { opacity: 0, scale: 0.5 }, Object.assign({ opacity: 1, scale: 1, duration: 0.28, stagger: 0.04, ease: 'back.out(1.6)' }, IR), ${T_CZAS});`;
  } else if (rodz === 'litera-po-literze') {
    const od = Array.isArray(D.odkryte) ? D.odkryte.map(x => +x.i).filter(i => i >= 0 && i < n) : L.map((_, i) => i);
    const ileWczesniej = odslona ? Math.max(1, od.length - 2) : od.length;
    const krok = ileWczesniej > 1 ? (T_CZAS - 1.2) / ileWczesniej : 0.6;
    literyAnim = od.map((idx, pos) => {
      const czas = pos < ileWczesniej ? r2(0.5 + pos * krok) : r2(T_CZAS + (pos - ileWczesniej) * 0.08);
      return `tl.fromTo('#tl${idx} span', { opacity: 0, scale: 0.5 }, Object.assign({ opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(1.6)' }, IR), ${czas});`;
    }).join('\n');
  }

  const subtitles = rodz === 'haslo-historia'
    ? [
        { t: 0.15, html: `SYLWETKA:<br/><span class="hl">${esc((D.nazwa || '').toUpperCase())}</span>` },
        { t: 6.0, html: `${esc((D.klub || '').toUpperCase())} · <span class="hl">${esc((D.kraj || '').toUpperCase())}</span>` },
        { t: 11.5, html: `3 FAKTY Z BAZY<br/><span class="hl">STRANIERI</span>` }
      ]
    : [
        { t: 0.15, html: `<span class="hl">${n} LITER</span> · PIERWSZA <span class="hl">${esc(L[0] || '')}</span>` },
        { t: 2.8, html: `MASZ CHWILĘ…<br/><span class="hl">ZGADUJESZ?</span>` },
        { t: T_CZAS, html: odslona && D.nazwa ? `ODPOWIEDŹ:<br/><span class="hl">${esc(D.nazwa.toUpperCase())}</span>` : `WIESZ KTO TO?<br/><span class="red">PISZ W KOMENTARZU!</span>` }
      ];

  const gsapInit = `
${literyAnim}
${fakty.map((_, i) => `tl.fromTo('#zfk${i}', { opacity: 0, y: 24 }, Object.assign({ opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, IR), ${r2(1.0 + i * (rodz === 'haslo-historia' ? 3.2 : 2.0))});`).join('\n')}
`;

  const belkaTyt = rodz === 'haslo-historia'
    ? (D.nazwa || 'Hasło dnia')
    : (rodz === 'krzyzowka-5s' ? 'Masz 5 sekund — kto to?' : 'Litera po literze — zgadniesz?');
  const pytOutro = rodz === 'haslo-historia'
    ? 'Znasz tę historię? Napisz w komentarzu!'
    : (odslona ? 'Zgadłeś przed czasem?' : 'Kto to? Pisz w komentarzu!');

  const html = buduj({
    dur: DUR,
    nastroj: rodz === 'haslo-historia' ? 'historia' : 'arena',
    temat: rodz === 'krzyzowka-5s' ? 'ARENA · MASZ 5 SEKUND' : rodz === 'litera-po-literze' ? 'ARENA · LITERA PO LITERZE' : 'HASŁO → HISTORIA',
    brollPreferowane: ['murawa.mp4', 'stadion.mp4'],
    kraj: D.kraj || '',
    shots,
    subtitles,
    scenyHtml,
    gsapInit,
    belka: {
      herbyHtml: herb ? `<img src="${esc(herb)}" alt="">` : '',
      ikona: !herb ? String(n) : '',
      kat: [D.liga, D.kraj].filter(Boolean).join(' · ') || 'Krzyżówka dnia',
      tyt: belkaTyt,
      podTyt: rodz === 'haslo-historia' ? (D.klub || '') : 'Codzienna gra na stranieri.com.pl',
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
      { t: T_OUTRO + 0.15, tekst: 'Krzyżówka dnia na stranieri.', napis: false }
    ], DUR);
  }
  console.log(rodz + '-bd-85: liter=' + n + ', odslona=' + odslona + ', ' + DUR + 's');
}

module.exports = { golAsystaBD, ktoDzisBD, polacyBD, urodzinyBD, zagadkaBD };
