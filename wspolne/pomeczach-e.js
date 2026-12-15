// STRANIERI — „Polacy po meczach” i „Podsumowanie dnia” w stylu E (próbki 15 XII; decyzje bartka: hak = gwiazda bloku,
// do 8 osób, ok. 14 s, w pętli, bez planszy z socialami; podsumowanie dnia wieczorem ~23:30 — rolka E na IG i TikToka).
// Oś: 0 s hak (gwiazda: „2 GOLE · KOZAK · nota 8,8”, wynik, koszulka — widać od 1. klatki) → lista występów, jeden co 1 s
// (herb, nazwisko, mecz z wynikiem, gol/asysta/czerwona, nota) → zachęta do komentarza i znak → powrót do 1. klatki.
// Dane jak w po-meczach (wiersze: nazwa, klub, kraj, herb, nota, opis, gole, asysty, czerwona, kobieta, mecz{home, away, hg, ag, strona, wynik}).
// Tekst w strefie bezpiecznej (x 120–780, y 288–1248).
'use strict';
const fs = require('fs'), path = require('path');
const ZE = require('./zgadywanka-e.js'), LP = require('./lektorpl.js');
const { esc, odm } = ZE;
const r2 = x => Math.round(x * 100) / 100;
const px = (t, max, szer, em) => Math.max(28, Math.min(max, Math.floor(szer / (Math.max(1, String(t).length) * (em || 0.5)))));
const notaTxt = n => n == null || n === '' ? '' : (Math.round(+n * 10) / 10).toFixed(1).replace('.', ',');
const kolorNoty = n => n == null ? '#2C3F72' : +n >= 8 ? '#F2C14E' : +n >= 7 ? '#2FB36D' : +n >= 6 ? '#3A5088' : '#E11D34';
/** Hasło gwiazdy: „2 GOLE”, „GOL + ASYSTA”, „GOL!”, „ASYSTA”, „NOTA 8,8”. */
function haslo(w) {
  const g = +w.gole || 0, a = +w.asysty || 0;
  if (g >= 3) return 'HAT-TRICK!';
  if (g === 2) return a ? '2 GOLE + A' : '2 GOLE';
  if (g === 1) return a ? 'GOL + ASYSTA' : 'GOL!';
  if (a) return a > 1 ? a + ' ASYSTY' : 'ASYSTA';
  if (w.nota != null) return 'NOTA ' + notaTxt(w.nota);
  return 'PO MECZU';
}
/** Koszulka zapasowa (gdy serwer nie poda PNG): prosty rysunek z nazwiskiem i numerem, barwa klubu. */
function koszulkaSvg(nazwisko, numer, barwa) {
  const b = /^#[0-9a-fA-F]{6}$/.test(barwa || '') ? barwa : '#3A5088';
  const n = String(nazwisko || '').toUpperCase().slice(0, 12), fs1 = Math.min(30, Math.floor(150 / Math.max(4, n.length) * 1.6));
  return `<svg viewBox="0 0 240 240" width="240" height="240"><path d="M70 30 L100 20 Q120 34 140 20 L170 30 L220 70 L196 104 L176 92 L176 222 L64 222 L64 92 L44 104 L20 70 Z" fill="${b}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>` +
    `<text x="120" y="84" text-anchor="middle" font-family="SC" font-weight="800" font-size="${fs1}" fill="#fff">${esc(n)}</text>` +
    `<text x="120" y="176" text-anchor="middle" font-family="SC" font-weight="800" font-size="84" fill="#fff">${esc(numer || '')}</text></svg>`;
}

/**
 * D: { tryb: 'blok' | 'dzien', kicker, tytul, wiersze[], liczby: { wystepy, gole, asysty, polki } (dzien), tiktok, wiecej (liczba pozostałych) }
 * Zwraca Promise<{ html, DL }>; pliki pobiera do assets/.
 */
async function buduj(D, katalogRolki) {
  fs.mkdirSync('assets', { recursive: true });
  ZE.sfx(katalogRolki || process.cwd());
  const W = (D.wiersze || []).filter(w => w && w.nazwa).slice(0, 8), N = W.length;
  if (!N) throw new Error('brak wierszy');
  const dzien = D.tryb === 'dzien';
  const herby = await Promise.all(W.map((w, i) => ZE.pobierz(w.herb, 'assets/herb-' + i + '.png')));
  const gw = W[0], cz = String(gw.nazwa).trim().split(/\s+/), nazwisko = cz.length > 1 ? cz[cz.length - 1] : gw.nazwa, imie = cz.length > 1 ? cz.slice(0, -1).join(' ') : '';
  const kosz = gw.koszulka ? await ZE.pobierz(gw.koszulka, 'assets/koszulka.png') : '';
  const HASLO = haslo(gw), H_PX = px(HASLO, 200, 430, 0.52), NAZ_PX = px(nazwisko.toUpperCase(), 128, 660, 0.5);
  const m = gw.mecz || {};
  const KROK = 1.0, T_LISTA = dzien ? 2.6 : 2.2, T_KON = r2(T_LISTA + 0.2 + N * KROK + 0.6), DL = r2(T_KON + 3.2), R = r2(DL - 0.55);
  const RZ = 84, TOP = 470;
  const wiersz = (w, i) => {
    const g = +w.gole || 0, a = +w.asysty || 0, mm = w.mecz || {};
    const tag = [g ? `<i class="tg g">${g > 1 ? g + ' GOLE' : 'GOL'}</i>` : '', a ? `<i class="tg a">${a > 1 ? a + ' AS.' : 'AS.'}</i>` : '', w.czerwona ? '<i class="tg c"></i>' : ''].join('');
    const meczTxt = mm.home ? `${mm.home} ${mm.hg}:${mm.ag} ${mm.away}` : (w.klub || '');
    return `<div class="rz${i === 0 ? ' gw' : ''}" id="rz${i}" style="top:${TOP + i * RZ}px"><div class="hz">${herby[i] ? `<img src="${esc(herby[i])}" alt="">` : `<span>${esc(ZE.skrot(w.klub))}</span>`}</div>` +
      `<div class="tx"><b>${esc(w.nazwa)}${w.kobieta ? ' <em>♀</em>' : ''}</b><small>${esc(meczTxt.slice(0, 44))}</small></div><div class="tg-w">${tag}</div>` +
      `<div class="nt" style="background:${kolorNoty(w.nota)};color:${+w.nota >= 8 ? '#0b1020' : '#fff'}">${esc(notaTxt(w.nota) || '–')}</div></div>`;
  };
  const L = D.liczby || {};
  const licznik = dzien ? `<div id="liczby">${[[L.wystepy, 'występ', 'występy', 'występów'], [L.gole, 'gol', 'gole', 'goli'], [L.asysty, 'asysta', 'asysty', 'asyst'], [L.polki, 'Polka', 'Polki', 'Polek']]
    .filter(q => q[0] != null).map(q => `<span><b>${q[0]}</b> ${odm(+q[0], q[1], q[2], q[3])}</span>`).join('')}</div>` : '';
  const zacheta = D.tiktok ? ['Kto zagrał najlepiej?', 'Pisz w komentarzu'] : ['Kto zagrał najlepiej?', 'Napisz w komentarzu · stranieri.com.pl'];
  const sfx = [`<audio id="uderz" class="clip" src="assets/sfx/impact-bass-1.mp3" data-start="0" data-duration="2.1" data-track-index="6" data-volume="0.9"></audio>`,
    `<audio id="wjazd" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(T_LISTA - 0.25)}" data-duration="0.55" data-track-index="5" data-volume="0.45"></audio>`]
    .concat(W.map((_, i) => `<audio id="tk${i}" class="clip" src="assets/sfx/${i % 2 ? 'click' : 'click-soft'}.mp3" data-start="${r2(T_LISTA + 0.2 + i * KROK)}" data-duration="0.37" data-track-index="7" data-volume="0.45"></audio>`))
    .concat([`<audio id="popK" class="clip" src="assets/sfx/pop.mp3" data-start="${T_KON}" data-duration="0.6" data-track-index="8" data-volume="0.55"></audio>`,
      `<audio id="wsz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${R}" data-duration="0.55" data-track-index="5" data-volume="0.4"></audio>`]);
  const js = `
const tl = gsap.timeline({ paused: true });
const IR = { immediateRender: false };
tl.fromTo('#blysk', { opacity: 0 }, Object.assign({ opacity: 0.3, duration: 0.04 }, IR), 0.04);
tl.to('#blysk', { opacity: 0, duration: 0.35 }, 0.1);
tl.fromTo('#haslo', { scale: 1 }, Object.assign({ scale: 1.08, duration: 0.06, transformOrigin: '0% 60%' }, IR), 0.04);
tl.to('#haslo', { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 0.1);
tl.fromTo('#swiat', { x: 0 }, Object.assign({ x: 14, duration: 0.04, repeat: 5, yoyo: true, ease: 'none' }, IR), 0.04);
tl.set('#swiat', { x: 0 }, 0.3);
${dzien ? `tl.fromTo('#liczby span', { opacity: 0, y: 20 }, Object.assign({ opacity: 1, y: 0, duration: 0.25, stagger: 0.18, ease: 'expo.out' }, IR), 0.6);` : ''}
/* hak → lista */
tl.to('#hak', { opacity: 0, y: -60, duration: 0.3, ease: 'power2.in' }, ${r2(T_LISTA - 0.3)});
tl.fromTo('#tytul', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' }, IR), ${T_LISTA});
${W.map((_, i) => `tl.fromTo('#rz${i}', { opacity: 0, x: 90 }, Object.assign({ opacity: 1, x: 0, duration: 0.35, ease: 'expo.out' }, IR), ${r2(T_LISTA + 0.2 + i * KROK)});`).join('\n')}
tl.fromTo('#kon', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, IR), ${T_KON});
/* powrót do 1. klatki */
tl.to('#tytul, .rz, #kon', { opacity: 0, duration: 0.25 }, ${R});
tl.fromTo('#hak', { opacity: 0, y: 0 }, Object.assign({ opacity: 1, y: 0, duration: 0.3 }, IR), ${r2(R + 0.2)});
window.__timelines["main"] = tl;
tl.seek(0);`;
  const html = `<!doctype html>
<html lang="pl" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<!-- STRANIERI — ${dzien ? 'podsumowanie dnia' : 'Polacy po meczach'} w stylu E. Układ: wspolne/pomeczach-e.js -->
<style>
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-ext-800-normal.woff2);font-weight:800;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-800-normal.woff2);font-weight:800;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-ext-wght-normal.woff2);font-weight:100 900;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-wght-normal.woff2);font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#060A18}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:SS;color:#F3F5F8}
#scena,#swiat,#hak{position:absolute;inset:0}
#tlo{position:absolute;inset:0;background:radial-gradient(90% 55% at 50% 40%,#1A2556 0%,#0B1233 55%,#060A18 100%)}
#pasek{position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(90deg,#F3F5F8 50%,#E11D34 50%)}
#blysk{position:absolute;inset:0;background:#F2C14E;opacity:0}
.kicker{position:absolute;left:120px;top:298px;font:700 28px SS;letter-spacing:.18em;color:#9FB3DA}
.kicker b{color:#fff}
.znak{position:absolute;left:660px;top:292px;height:62px}
#haslo{position:absolute;left:112px;top:350px;font:800 ${H_PX}px/.86 SC;color:#F2C14E;text-shadow:0 10px 40px rgba(242,193,78,.35);white-space:nowrap}
#portret{position:absolute;left:560px;top:360px;width:240px;height:240px}
#portret img{width:240px;height:240px;object-fit:contain;filter:drop-shadow(0 12px 28px rgba(0,0,0,.55))}
.wiersz{position:absolute;left:120px;top:${r2(350 + H_PX * 0.86 + 34)}px;display:flex;align-items:center;gap:18px}
.wiersz .nb{display:inline-block;padding:6px 16px 8px;border-radius:14px;font:800 46px/1 SC}
.wiersz .im{font:700 44px SS;color:#C9D4EC}
#naz{position:absolute;left:120px;width:680px;top:${r2(350 + H_PX * 0.86 + 104)}px;font:800 ${NAZ_PX}px/.9 SC;color:#fff;white-space:nowrap}
#klubG{position:absolute;left:120px;top:${r2(350 + H_PX * 0.86 + 112 + NAZ_PX * 0.9)}px;font:700 32px SS;color:#9FB3DA;white-space:nowrap;max-width:660px;overflow:hidden}
#klubG b{color:#fff}
#wynG{position:absolute;left:120px;width:660px;top:${r2(350 + H_PX * 0.86 + 170 + NAZ_PX * 0.9)}px;height:110px;border-radius:24px;background:rgba(8,13,32,.93);border:2px solid rgba(159,179,218,.25);display:flex;align-items:center;justify-content:center;gap:22px;font:800 40px SC;color:#fff}
#wynG .sc{font-size:72px;color:#F2C14E}
#liczby{position:absolute;left:120px;width:660px;top:1140px;display:flex;flex-wrap:wrap;gap:10px}
#liczby span{padding:8px 14px;border-radius:14px;background:rgba(8,13,32,.93);border:2px solid rgba(159,179,218,.25);font:650 28px SS;color:#C9D4EC}
#liczby b{font:800 34px SC;color:#F2C14E}
#zapowiedz{position:absolute;left:120px;top:${dzien ? 1210 : 1150}px;font:700 30px SS;color:#9FB3DA}
#tytul{position:absolute;left:120px;top:356px;opacity:0;font:800 88px/.9 SC;color:#fff;white-space:nowrap}
#tytul i{font-style:normal;color:#E11D34}
.rz{position:absolute;left:120px;width:660px;height:76px;border-radius:18px;background:rgba(8,13,32,.93);border:2px solid rgba(159,179,218,.2);display:flex;align-items:center;gap:14px;padding:0 14px;opacity:0}
.rz.gw{border-color:#F2C14E;box-shadow:0 0 24px rgba(242,193,78,.25)}
.rz .hz{flex:none;width:56px;height:56px;display:flex;align-items:center;justify-content:center}
.rz .hz img{max-width:56px;max-height:56px;object-fit:contain}
.rz .hz span{width:50px;height:56px;border-radius:10px 10px 25px 25px;background:#22305F;display:flex;align-items:center;justify-content:center;font:800 26px SC;color:#fff}
.rz .tx{flex:1;min-width:0}
.rz .tx b{display:block;font:800 32px/1 SC;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rz .tx b em{font-style:normal;color:#F49AC1}
.rz .tx small{display:block;margin-top:4px;font:600 28px/1 SS;color:#9FB3DA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tg-w{flex:none;display:flex;gap:6px}
.tg{display:inline-block;font:800 26px/1 SC;font-style:normal;padding:6px 8px;border-radius:8px}
.tg.g{background:#F2C14E;color:#0b1020}.tg.a{background:#3B82F6;color:#fff}.tg.c{width:22px;height:30px;background:#E11D34;padding:0;border-radius:4px}
.rz .nt{flex:none;width:72px;height:52px;border-radius:12px;display:flex;align-items:center;justify-content:center;font:800 36px SC}
#kon{position:absolute;left:120px;width:660px;top:${TOP + N * RZ + 18}px;display:flex;align-items:center;gap:18px;opacity:0}
#kon img{height:58px}
#kon b{display:block;font:800 40px/1.05 SC;color:#fff}
#kon span{font:650 28px SS;color:#F2C14E}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DL}" data-width="1080" data-height="1920">
<div id="scena" class="clip" data-start="0" data-duration="${DL}" data-track-index="0">
<div id="swiat">
<div id="tlo"></div>
<div id="pasek"></div>
<div class="kicker">${esc(D.kicker || '').replace(/&lt;(\/?)b&gt;/g, '<$1b>')}</div>
${String(D.kicker || '').replace(/<[^>]+>/g, '').length > 26 ? '' : '<img class="znak" src="assets/znak-stranieri-bialy.png" alt="">'}
<div id="hak">
<div id="haslo">${esc(HASLO)}</div>
<div id="portret">${kosz ? `<img src="${esc(kosz)}" alt="">` : koszulkaSvg(nazwisko, gw.numer, gw.barwa)}</div>
<div class="wiersz">${gw.nota != null ? `<span class="nb" style="background:${kolorNoty(gw.nota)};color:${+gw.nota >= 8 ? '#0b1020' : '#fff'}">${esc(notaTxt(gw.nota))}</span>` : ''}<span class="im">${esc(imie)}</span></div>
<div id="naz">${esc(nazwisko.toUpperCase())}</div>
<div id="klubG"><b>${esc(gw.klub || '')}</b>${gw.liga ? ' · ' + esc(gw.liga) : ''}</div>
${m.home ? `<div id="wynG"><span>${esc(m.home)}</span><span class="sc">${esc(m.hg)}:${esc(m.ag)}</span><span>${esc(m.away)}</span></div>` : ''}
${licznik}
${N > 1 ? `<div id="zapowiedz">+ ${N - 1} ${odm(N - 1, 'inny występ', 'inne występy', 'innych występów')}${D.wiecej ? ' i ' + D.wiecej + ' więcej na stranieri.com.pl' : ''} ↓</div>` : ''}
</div>
<div id="tytul">${esc(D.tytul && D.tytul[0] || 'PO MECZACH')} <i>${esc(D.tytul && D.tytul[1] || '')}</i></div>
${W.map(wiersz).join('\n')}
<div id="kon"><img src="assets/znak-stranieri-bialy.png" alt=""><div><b>${esc(zacheta[0])}</b><span>${esc(zacheta[1])}</span></div></div>
</div>
<div id="blysk"></div>
</div>
${sfx.join('\n')}
${LP.audio(fs, DL)}
</div>
<script>${js}
</script>
</body>
</html>
`;
  return { html, DL };
}
module.exports = { buduj, haslo, koszulkaSvg, notaTxt };
