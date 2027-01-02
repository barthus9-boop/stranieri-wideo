// STRANIERI — „Kto to? Ścieżka kariery” (16.66; decyzja bartka 16 XII: seria z gry „Kto to?”, pn / śr / pt, zamiast jednej Story).
// Kluby z latami wjeżdżają od najstarszego (co 0,9 s), potem zegar 3-2-1 i „CZAS!” (błysk, wstrząs).
// Stories / siatka / FB: odsłona — koszulka z nazwiskiem, pozycja i klub; TikTok (dane.odslona = false): „KTO TO? Pisz w komentarzu”.
// Styl E jak zgadywanki (wspolne/zgadywanka-e.js): te same czcionki, tło, kolory, efekty (wspolne/sfx), krótko i w pętli.
// Tekst w strefie bezpiecznej (x 120–780, y 288–1252). Herby i koszulka WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie).
// Użycie: node wypelnij.js szablon.html dane.json index.html
'use strict';
const fs = require('fs');
const ZE = require('../wspolne/zgadywanka-e.js');
const { esc } = ZE;
const [, , , plikDanych, cel, plikLektora] = process.argv;
const r2 = x => Math.round(x * 100) / 100;

(async () => {
  const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
  if (String(D.styl || '').toLowerCase() !== 'stary') { return require('../wspolne/bd-szablony.js').zagadkaBD(D, cel, plikLektora); }
  fs.mkdirSync('assets', { recursive: true });
  ZE.sfx(__dirname);
  const ODSLONA = D.odslona !== false;
  const kluby = (Array.isArray(D.kluby) ? D.kluby : []).slice(-6);
  const N = kluby.length;
  const KROK = 0.9, T0 = 0.5, tOst = T0 + (N - 1) * KROK;
  const ZS = r2(tOst + 0.9), TC = r2(ZS + 3), DUR = r2(TC + (ODSLONA ? 3.4 : 2.8)), R = r2(DUR - 0.6);
  const herby = await Promise.all(kluby.map((k, i) => ZE.pobierz(k.herb, 'assets/herb-' + i + '.png')));
  const koszulka = ODSLONA ? await ZE.pobierz(D.koszulka, 'assets/koszulka-e.png') : '';
  const GAP = 14, TOP = 680, RH = Math.min(118, Math.floor((1252 - TOP) / Math.max(N, 1)) - GAP);
  const wiersze = kluby.map((k, i) => {
    const h = herby[i] ? `<img src="${esc(herby[i])}" alt="">` : `<div class="tar">${esc(ZE.skrot(k.klub))}</div>`;
    const nz = String(k.klub || ''), duzy = RH >= 100, px = nz.length > 22 ? (duzy ? 42 : 36) : nz.length > 17 ? (duzy ? 48 : 42) : (duzy ? 58 : 48);
    return `<div class="w${i === N - 1 ? ' teraz' : ''}" id="w${i}" style="top:${TOP + i * (RH + GAP)}px"><b>${esc(k.lata || '')}</b><span class="h">${h}</span><span class="n" style="font-size:${px}px">${esc(nz)}</span></div>`;
  }).join('\n');
  const cz = String(D.nazwa || '').trim().split(/\s+/), nazwisko = cz.length > 1 ? cz[cz.length - 1] : cz[0] || '', imie = cz.length > 1 ? cz.slice(0, -1).join(' ') : '';
  const info = [D.pozycja, D.klub].filter(Boolean).join(' · ');
  /* 16.90 — styl „Po meczach” (bartek 18 XII): kicker „ŚCIEŻKA KARIERY · PIĄTEK”, żetony „5 klubów” / „od 2016”, wiersze w ramkach,
     obecny klub (ostatni) wyróżniony złotem jak najlepszy występ na planszy „Po meczach” */
  const DNI = ['NIEDZIELA', 'PONIEDZIAŁEK', 'WTOREK', 'ŚRODA', 'CZWARTEK', 'PIĄTEK', 'SOBOTA'];
  const dzTyg = /^\d{4}-\d{2}-\d{2}$/.test(String(D.dzien || '')) ? DNI[new Date(D.dzien + 'T12:00:00Z').getUTCDay()] : '';
  const odRoku = ((String((kluby[0] || {}).lata || '').match(/\d{4}/) || [])[0]) || '';
  const klubow = N === 1 ? 'klub' : (N % 10 >= 2 && N % 10 <= 4 && !(N % 100 >= 12 && N % 100 <= 14)) ? 'kluby' : 'klubów';
  const sfx = [];
  kluby.forEach((k, i) => sfx.push(`<audio id="pyk${i}" class="clip" src="assets/sfx/click-soft.mp3" data-start="${r2(T0 + i * KROK)}" data-duration="0.37" data-track-index="5" data-volume="0.45"></audio>`));
  [3, 2, 1].forEach((c, i) => sfx.push(`<audio id="tik${i}" class="clip" src="assets/sfx/${i % 2 ? 'click-soft' : 'click'}.mp3" data-start="${r2(ZS + i)}" data-duration="0.37" data-track-index="6" data-volume="0.5"></audio>`));
  sfx.push(`<audio id="uderz" class="clip" src="assets/sfx/impact-bass-1.mp3" data-start="${r2(TC - 0.03)}" data-duration="2.1" data-track-index="7" data-volume="0.9"></audio>`);
  if (ODSLONA) sfx.push(`<audio id="wjazd" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(TC + 0.45)}" data-duration="0.55" data-track-index="5" data-volume="0.45"></audio>`);
  sfx.push(`<audio id="wsz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(DUR - 0.55)}" data-duration="0.55" data-track-index="8" data-volume="0.4"></audio>`);
  const js = `
const tl = gsap.timeline({ paused: true });
const IR = { immediateRender: false };
const N = ${N};
for (let i = 0; i < N; i++) { tl.set('#w' + i, { opacity: 0 }, 0);
  tl.fromTo('#w' + i, { opacity: 0, x: 90 }, Object.assign({ opacity: 1, x: 0, duration: 0.35, ease: 'expo.out' }, IR), ${T0} + i * ${KROK});
  tl.fromTo('#w' + i + ' b', { color: '#FFFFFF' }, Object.assign({ color: '#F2C14E', duration: 0.5 }, IR), ${T0} + i * ${KROK} + 0.1); }
tl.set('#zegar', { opacity: 0 }, 0);
tl.fromTo('#zegar', { opacity: 0, scale: 0.7 }, Object.assign({ opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(2)' }, IR), ${r2(ZS - 0.2)});
tl.fromTo('#luk', { attr: { 'stroke-dashoffset': 0 } }, Object.assign({ attr: { 'stroke-dashoffset': 503 }, duration: 3, ease: 'none' }, IR), ${ZS});
[3, 2, 1].forEach((c, i) => { const t = ${ZS} + i;
  if (i) tl.fromTo('#c' + c, { opacity: 0, scale: 1.6 }, Object.assign({ opacity: 1, scale: 1, duration: 0.2, ease: 'power3.out' }, IR), t);
  tl.to('#c' + c, { opacity: 0, scale: 0.6, duration: 0.15, ease: 'power2.in' }, t + 0.82); });
tl.to('#zegar', { opacity: 0, duration: 0.1 }, ${r2(TC - 0.05)});
tl.fromTo('#blysk', { opacity: 0 }, Object.assign({ opacity: 0.85, duration: 0.05 }, IR), ${TC});
tl.fromTo('#czas', { opacity: 0, scale: 1.9 }, Object.assign({ opacity: 1, scale: 1, duration: 0.14, ease: 'power4.out' }, IR), ${TC});
tl.fromTo('#swiat', { x: -16 }, Object.assign({ x: 16, duration: 0.05, repeat: 5, yoyo: true, ease: 'none' }, IR), ${TC});
tl.set('#swiat', { x: 0 }, ${r2(TC + 0.3)});
tl.to('#czas', { opacity: 0, scale: 0.8, duration: 0.12, ease: 'power2.in' }, ${r2(TC + 0.35)});
tl.to('#blysk', { opacity: 0, duration: 0.2 }, ${r2(TC + 0.35)});
tl.to('.w, .pod', { opacity: ${ODSLONA ? 0 : 0.15}, duration: 0.3 }, ${r2(TC + 0.3)});   /* 16.90 — żetony też znikają przy odsłonie */
${ODSLONA ? `tl.fromTo('#kosz', { opacity: 0, y: 200 }, Object.assign({ opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, IR), ${r2(TC + 0.45)});
tl.fromTo('#odp', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' }, IR), ${r2(TC + 0.75)});
tl.fromTo('#cta', { opacity: 0 }, Object.assign({ opacity: 1, duration: 0.25 }, IR), ${r2(TC + 1.2)});
tl.to('#kosz, #odp, #cta', { opacity: 0, duration: 0.25, ease: 'power2.in' }, ${R});` : `tl.fromTo('#ktoto', { opacity: 0, scale: 1.3 }, Object.assign({ opacity: 1, scale: 1, duration: 0.3, ease: 'power4.out' }, IR), ${r2(TC + 0.45)});
tl.to('#ktoto', { opacity: 0, duration: 0.2 }, ${R});`}
tl.to('.w', { opacity: 0, duration: 0.2 }, ${R});
tl.set('#luk', { attr: { 'stroke-dashoffset': 0 } }, ${r2(R + 0.1)});
tl.set('#c3', { opacity: 1, scale: 1 }, ${r2(R + 0.1)});
window.__timelines["main"] = tl;
tl.seek(0);`;
  const h = `<!doctype html>
<html lang="pl" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<!-- STRANIERI — „Kto to? Ścieżka kariery” (16.66), styl E -->
<style>
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-ext-800-normal.woff2);font-weight:800;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-800-normal.woff2);font-weight:800;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-ext-wght-normal.woff2);font-weight:100 900;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-wght-normal.woff2);font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#060A18}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:SS;color:#F3F5F8}
#scena{position:absolute;inset:0}
#swiat{position:absolute;inset:0}
#tlo{position:absolute;inset:0;background:radial-gradient(90% 55% at 50% 58%,#1A2556 0%,#0B1233 55%,#060A18 100%)}
#pasek{position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(90deg,#F3F5F8 50%,#E11D34 50%)}
#blysk{position:absolute;inset:0;background:#F2C14E;opacity:0}
.kicker{position:absolute;left:120px;top:300px;font:700 24px SS;letter-spacing:.14em;color:#9FB3DA;white-space:nowrap}
.znak{position:absolute;left:660px;top:292px;height:62px}
.tytul{position:absolute;left:120px;top:342px;font:800 150px/.84 SC}
.tytul i{font-style:normal;color:#F2C14E}
.pod{position:absolute;left:120px;top:606px;display:flex;gap:12px;align-items:center}
.zet{height:58px;padding:0 18px;border-radius:16px;background:rgba(255,255,255,.07);border:2px solid rgba(159,179,218,.22);display:flex;align-items:baseline;gap:10px;padding-top:6px}
.zet.t{align-items:center;padding-top:0}
.zet b{font:800 42px SC;color:#fff}.zet.z b{color:#F2C14E}.zet span{font:700 25px SS;color:#C8D3EA}
.kicker .d{color:#fff}
.w{position:absolute;left:120px;width:660px;height:${RH}px;border-radius:18px;border:2px solid rgba(159,179,218,.20);background:rgba(8,13,32,.82);box-shadow:0 10px 26px rgba(0,0,0,.35);display:flex;align-items:center;padding:0 22px;gap:18px;opacity:0}
.w.teraz{border-color:rgba(242,193,78,.85);background:linear-gradient(90deg,rgba(242,193,78,.16),rgba(242,193,78,.05))}
.w b{flex:none;width:${RH >= 100 ? 180 : 150}px;font:800 ${RH >= 100 ? 48 : 40}px SC;color:#F2C14E}
.w .h{flex:none;width:${RH >= 100 ? 70 : 56}px;height:${RH >= 100 ? 70 : 56}px;display:flex;align-items:center;justify-content:center}
.w .h img{max-width:${RH >= 100 ? 70 : 56}px;max-height:${RH >= 100 ? 70 : 56}px;object-fit:contain}
.w .h .tar{width:46px;height:54px;border-radius:8px 8px 23px 23px;background:#22305F;display:flex;align-items:center;justify-content:center;font:800 24px SC;color:#fff}
.w .n{flex:1;min-width:0;font-family:SC;font-weight:800;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zegar{position:absolute;left:600px;top:400px;width:180px;height:180px;opacity:0}
#zegar svg{position:absolute;inset:0;transform:rotate(-90deg)}
.cyf{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 110px SC;color:#fff;opacity:0}
#c3{opacity:1}#c1{color:#F2C14E}
#czas{position:absolute;left:120px;width:660px;top:860px;text-align:center;font:800 210px/1 SC;color:#0b1020;opacity:0;z-index:3}
#kosz{position:absolute;left:390px;top:650px;width:300px;height:300px;opacity:0;display:flex;align-items:center;justify-content:center}
#kosz img{width:300px;height:300px;object-fit:contain}
#kosz .kosz-z{width:260px;height:290px;border-radius:60px 60px 40px 40px;background:linear-gradient(#d22035,#a3101f);display:flex;align-items:center;justify-content:center;font:800 48px SC;color:#fff;text-align:center;padding:10px}
#odp{position:absolute;left:120px;width:660px;top:975px;text-align:center;opacity:0}
#odp .i{font:800 60px/1 SC;color:#fff}
#odp .z{font:800 100px/1 SC;color:#F2C14E}
#odp .x{margin-top:12px;font:650 34px SS;color:#9FB3DA}
#cta{position:absolute;left:120px;width:660px;top:1196px;text-align:center;font:800 40px SC;color:#F2C14E;opacity:0}
#ktoto{position:absolute;left:120px;width:660px;top:800px;padding:34px 0 30px;border-radius:30px;background:rgba(6,10,24,.9);text-align:center;opacity:0}
#ktoto .d{font:800 170px/1 SC;color:#fff}#ktoto .d i{font-style:normal;color:#E11D34}
#ktoto .p{margin-top:16px;font:800 46px SC;color:#F2C14E}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
<div id="scena" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0">
<div id="swiat">
<div id="tlo"></div>
<div id="pasek"></div>
<div class="kicker">ŚCIEŻKA KARIERY${dzTyg ? ` · <span class="d">${esc(dzTyg)}</span>` : ''}</div>
<img class="znak" src="assets/znak-stranieri-bialy.png" alt="">
<div class="tytul">KTO<br><i>TO?</i></div>
<div class="pod"><div class="zet"><b>${N}</b><span>${klubow}</span></div>${odRoku ? `<div class="zet z"><span>od</span><b>${esc(odRoku)}</b></div>` : ''}<div class="zet t"><span>zgadniesz?</span></div></div>
${wiersze}
<div id="zegar"><svg viewBox="0 0 180 180" width="180" height="180"><circle cx="90" cy="90" r="80" fill="rgba(10,17,48,.92)" stroke="rgba(255,255,255,.12)" stroke-width="12"/><circle id="luk" cx="90" cy="90" r="80" fill="none" stroke="#F2C14E" stroke-width="12" stroke-linecap="round" stroke-dasharray="503" stroke-dashoffset="0"/></svg>
<div class="cyf" id="c3">3</div><div class="cyf" id="c2">2</div><div class="cyf" id="c1">1</div></div>
${ODSLONA ? `<div id="kosz">${koszulka ? `<img src="${esc(koszulka)}" alt="">` : `<div class="kosz-z">${esc(nazwisko.toLocaleUpperCase('pl'))}</div>`}</div>
<div id="odp">${imie ? `<div class="i">${esc(imie.toLocaleUpperCase('pl'))}</div>` : ''}<div class="z">${esc(nazwisko.toLocaleUpperCase('pl'))}</div>${info ? `<div class="x">${esc(info)}</div>` : ''}</div>
<div id="cta">Po ilu klubach wiedziałeś? Pisz w komentarzu</div>` : `<div id="ktoto"><div class="d">KTO <i>TO?</i></div><div class="p">Pisz w komentarzu</div></div>`}
</div>
<div id="blysk"></div>
<div id="czas">CZAS!</div>
</div>
${sfx.join('\n')}
</div>
<script>${js}
</script>
</body>
</html>
`;
  fs.writeFileSync(cel, h);
  console.log('ścieżka kariery, klubów: ' + N + ', odsłona: ' + (ODSLONA ? 'tak' : 'nie') + ', długość: ' + DUR + ' s');
})().catch(e => { console.error(e); process.exit(1); });
