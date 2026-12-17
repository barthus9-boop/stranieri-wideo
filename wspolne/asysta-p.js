// STRANIERI — film „Asysta Polaka”, układ „Podanie” (16.78; wybór bartka 17 XII z trzech propozycji na asyście Zwolińskiego:
// „A Podanie”). Kolory i pisma jak w stylu E (gol-e.js): granat, złoto #F2C14E, czerwień #E11D34, pasek biało-czerwony.
// Oś: 0 s hak (ASYSTA! + minuta + nazwisko od 1. klatki, błysk) → boisko z góry: nasz(a) z numerem, strzelec(-czyni),
//     podanie rysuje się złotą przerywaną, piłka leci, strzał, „GOL!” i błysk bramki → wynik (przed → po) → licznik sezonu
//     → znak STRANIERI → powrót do 1. klatki (pętla).
// Boisko jest SCHEMATEM (nie mamy współrzędnych akcji): pokazuje, kto komu podał i że padł gol — nie, skąd.
// Używa: asysta-polaka/wypelnij.js, gdy dane.wersja = „e” i dane.uklad = „podanie” (serwer: przełącznik „filmAsystyPodanie”).
'use strict';
const fs = require('fs');
const ZE = require('./zgadywanka-e.js'), KR = require('./kraje.js'), LP = require('./lektorpl.js');
const { esc, pobierz, odm } = ZE;
const r2 = x => Math.round(x * 100) / 100;
const px = (t, max, szer, em) => Math.max(28, Math.min(max, Math.floor(szer / (Math.max(1, String(t).length) * (em || 0.5)))));

function flaga(k) {
  if (!k) return '';
  if (k.wzor) return KR.svgFlagi(k);
  const n = k.barwy.length;
  return `<svg viewBox="0 0 3 2" preserveAspectRatio="none">${k.barwy.map((c, i) => k.uklad === 'v'
    ? `<rect x="${i * 3 / n}" width="${3 / n + 0.01}" height="2" fill="${c}"/>` : `<rect y="${i * 2 / n}" width="3" height="${2 / n + 0.01}" fill="${c}"/>`).join('')}</svg>`;
}
/** „Fernandes R.” (zapis z protokołu) → „R. Fernandes”; inne zapisy bez zmian. */
function strzelecCzytelny(n) {
  const t = String(n || '').trim().replace(/\s+/g, ' ');
  const m = /^(.+?) ((?:[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]?\.)+)$/.exec(t);
  return m ? m[2] + ' ' + m[1] : t;
}

/* boisko 860×460: połowa boiska, bramka po prawej; tor podania i strzału (schemat) */
const G1 = [300, 340], G2 = [660, 210], BR = [846, 228];
const POD = `M${G1[0]} ${G1[1]} C 430 372 560 300 ${G2[0]} ${G2[1]}`, STR = `M${G2[0]} ${G2[1]} L ${BR[0]} ${BR[1]}`;

module.exports = async function asystaP(szablon, D, cel, plikLektora) {
  fs.mkdirSync('assets', { recursive: true });
  ZE.sfx(process.cwd());
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const kob = !!z.kobieta;
  const [hHome, hAway] = await Promise.all([pobierz(m.homeHerb, 'assets/herb-home.png'), pobierz(m.awayHerb, 'assets/herb-away.png')]);
  const kraj = KR.kraj(D);
  const rozgr = KR.rozgrywki(m.liga);
  const GDZIE = { liga: 'w lidze', puchar: 'w pucharze', euro: 'w pucharach' };
  const gdzie = s && GDZIE[s.grupa] ? GDZIE[s.grupa] : 'w sezonie';
  const nr = s ? +s.asysty || null : null;
  const nrL = s && s.lacznie && GDZIE[s.grupa] ? +s.lacznie.asysty || null : null;
  const razem = s ? (nrL && nrL > nr ? `łącznie ${nrL}. asysta w sezonie`
    : [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']].filter(q => q[0] != null)
      .map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ')) : '';
  const nazwisko = String(z.nazwisko || z.nazwa || ''), imie = String(z.imie || '');
  const minuta = String(D.minuta || '').replace(/['′]/g, '');
  const strzelec = strzelecCzytelny(D.strzelec);
  const numer = String(z.numer || '').replace(/[^0-9]/g, '').slice(0, 2);
  const znakG1 = numer || String(z.inicjaly || nazwisko.slice(0, 2)).toUpperCase().slice(0, 2);
  const ma = 'ASYSTA ' + (kob ? 'POLKI' : 'POLAKA');
  const gdzieKraj = !kraj ? '' : kraj.zLigi ? kraj.nazwa.toUpperCase() : (rozgr.toUpperCase() || kraj.w);
  const nasz = m.nasz === 'away' ? 'away' : 'home';
  const przed = m.przed || { hg: m.hg, ag: m.ag };
  const zmH = +przed.hg !== +m.hg, zmA = +przed.ag !== +m.ag;
  const NAZ_PX = px(nazwisko.toUpperCase(), 124, 840, 0.5);
  const zachety = ['Każdy mecz, każdy gol', 'stranieri.com.pl'];

  /* oś czasu: z lektorem dłużej, żeby zdania się zmieściły */
  const k = String(D.glos || '').trim() ? 1.25 : 1;
  const T = { boisko: 0.5, gracze: 0.8, podanie: 1.45, strzal: 2.6, gol: 2.95, karta: 3.3 };
  T.flip = T.karta + 0.45;
  T.sezon = nr ? T.karta + 2.15 : 0;
  T.znak = (nr ? T.sezon : T.karta) + 2.05;
  T.koniec = T.znak + 1.8;
  Object.keys(T).forEach(x => { T[x] = r2(T[x] * k); });
  const DL = r2(Math.max(T.koniec, 8 * k));
  const R = r2(DL - 0.55);   /* powrót do 1. klatki */
  const CZ_POD = r2(1.0 * k), CZ_STR = 0.35;

  const img = p => p ? `<img src="${esc(p)}" alt="">` : '';
  const zespol = (nazwa, herb, czyNasz) => `<div class="zesp${czyNasz ? ' nasz' : ''}"><div class="hz">${herb ? img(herb) : `<span>${esc(ZE.skrot(nazwa))}</span>`}</div><div class="nz">${esc(String(nazwa || '').slice(0, 16))}</div></div>`;
  const wynikHtml = (p, n, zm, id) => zm ? `<span class="lw"><b id="${id}P">${esc(p)}</b><b id="${id}N" class="nowy">${esc(n)}</b></span>` : `<span class="lw"><b>${esc(n)}</b></span>`;
  const ileKropek = nr ? Math.min(nr, 12) : 0;
  const kropki = Array.from({ length: ileKropek }, (_, i) => `<i class="${i === ileKropek - 1 ? 'ten' : ''}"></i>`).join('');

  const sfx = [
    `<audio id="uderz" class="clip" src="assets/sfx/impact-bass-1.mp3" data-start="0" data-duration="2.1" data-track-index="6" data-volume="0.8"></audio>`,
    `<audio id="podDz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${T.podanie}" data-duration="0.55" data-track-index="5" data-volume="0.55"></audio>`,
    `<audio id="strDz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${T.strzal}" data-duration="0.55" data-track-index="7" data-volume="0.5"></audio>`,
    `<audio id="golDz" class="clip" src="assets/sfx/impact-bass-1.mp3" data-start="${T.gol}" data-duration="2.1" data-track-index="8" data-volume="0.85"></audio>`,
    `<audio id="flipDz" class="clip" src="assets/sfx/pop.mp3" data-start="${T.flip}" data-duration="0.6" data-track-index="9" data-volume="0.55"></audio>`,
    nr ? `<audio id="sezonDz" class="clip" src="assets/sfx/click.mp3" data-start="${T.sezon}" data-duration="0.37" data-track-index="5" data-volume="0.5"></audio>` : '',
    `<audio id="znakDz" class="clip" src="assets/sfx/click-soft.mp3" data-start="${T.znak}" data-duration="0.37" data-track-index="7" data-volume="0.5"></audio>`,
    `<audio id="wsz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(DL - 0.55)}" data-duration="0.55" data-track-index="5" data-volume="0.4"></audio>`
  ].filter(Boolean);
  const lektor = LP.audio(fs, DL);

  const js = `
var tl = gsap.timeline({ paused: true });
var IR = { immediateRender: false };
var pod = document.getElementById('podM'), str = document.getElementById('strzal');
var Lp = pod.getTotalLength(), Ls = str.getTotalLength();
/* tor piłki policzony raz — render HyperFrames przewija oś bez wywołań zwrotnych (onUpdate nie działa) */
function klatki(p, L, n, czas) { var w = []; for (var i = 1; i <= n; i++) { var q = p.getPointAtLength(L * i / n); w.push({ x: q.x, y: q.y, duration: czas / n, ease: 'none' }); } return w; }
gsap.set('#pilka', { x: ${G1[0]}, y: ${G1[1]}, opacity: 0 });
gsap.set(pod, { attr: { 'stroke-dasharray': Lp + ' ' + Lp, 'stroke-dashoffset': Lp } });
/* stan 1. klatki (= ostatniej, pętla): boisko jeszcze schowane */
gsap.set('#boisko, #g1, #e1, #g2, #e2', { opacity: 0 }); gsap.set(str, { attr: { 'stroke-dasharray': Ls, 'stroke-dashoffset': Ls } });
/* hak: wszystko widać w 1. klatce; uderzenie zaraz po starcie */
tl.fromTo('#blysk', { opacity: 0 }, Object.assign({ opacity: 0.32, duration: 0.04 }, IR), 0.04);
tl.to('#blysk', { opacity: 0, duration: 0.35 }, 0.1);
tl.fromTo('#slowo', { scale: 1 }, Object.assign({ scale: 1.08, duration: 0.06, ease: 'power2.out', transformOrigin: '0% 60%' }, IR), 0.04);
tl.to('#slowo', { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 0.1);
tl.fromTo('#min', { scale: 1 }, Object.assign({ scale: 1.15, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, IR), 0.35);
/* boisko: kto komu */
tl.fromTo('#boisko', { opacity: 0, y: 40 }, Object.assign({ opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, IR), ${T.boisko});
tl.fromTo('#g1, #e1', { scale: 0, opacity: 0 }, Object.assign({ scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)' }, IR), ${T.gracze});
tl.fromTo('#g2, #e2', { scale: 0, opacity: 0 }, Object.assign({ scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)' }, IR), ${r2(T.gracze + 0.2)});
/* podanie: złota przerywana rysuje się za piłką */
tl.to('#pilka', { opacity: 1, duration: 0.15 }, ${r2(T.podanie - 0.1)});
tl.to(pod, { attr: { 'stroke-dashoffset': 0 }, duration: ${CZ_POD}, ease: 'none' }, ${T.podanie});
tl.to('#pilka', { keyframes: klatki(pod, Lp, 24, ${CZ_POD}) }, ${T.podanie});
tl.fromTo('#g1', { boxShadow: '0 0 0 8px rgba(242,193,78,.25),0 12px 30px rgba(0,0,0,.5)' }, Object.assign({ boxShadow: '0 0 0 30px rgba(242,193,78,0),0 12px 30px rgba(0,0,0,.5)', duration: 0.8 }, IR), ${T.podanie});
/* strzał i gol */
tl.to(str, { attr: { 'stroke-dashoffset': 0 }, duration: ${CZ_STR}, ease: 'none' }, ${T.strzal});
tl.to('#pilka', { keyframes: klatki(str, Ls, 8, ${CZ_STR}) }, ${T.strzal});
tl.fromTo('#blysk', { opacity: 0 }, Object.assign({ opacity: 0.4, duration: 0.06 }, IR), ${T.gol});
tl.to('#blysk', { opacity: 0, duration: 0.5 }, ${r2(T.gol + 0.08)});
tl.fromTo('#golnap', { opacity: 0, scale: 0.6 }, Object.assign({ opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, IR), ${T.gol});
tl.fromTo('#bramka', { attr: { fill: '#F3F5F8' } }, Object.assign({ attr: { fill: '#F2C14E' }, duration: 0.2 }, IR), ${T.gol});
tl.fromTo('#boiskoW', { x: 0 }, Object.assign({ x: 12, duration: 0.04, repeat: 5, yoyo: true, ease: 'none' }, IR), ${T.gol});
tl.set('#boiskoW', { x: 0 }, ${r2(T.gol + 0.26)});
/* wynik: przed → po */
tl.fromTo('#karta', { opacity: 0, y: 60 }, Object.assign({ opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, IR), ${T.karta});
${zmH ? `tl.to('#hgP', { yPercent: -100, opacity: 0, duration: 0.2, ease: 'power2.in' }, ${T.flip});
tl.fromTo('#hgN', { yPercent: 100, opacity: 0 }, Object.assign({ yPercent: 0, opacity: 1, duration: 0.25, ease: 'back.out(2)' }, IR), ${r2(T.flip + 0.08)});` : ''}
${zmA ? `tl.to('#agP', { yPercent: -100, opacity: 0, duration: 0.2, ease: 'power2.in' }, ${T.flip});
tl.fromTo('#agN', { yPercent: 100, opacity: 0 }, Object.assign({ yPercent: 0, opacity: 1, duration: 0.25, ease: 'back.out(2)' }, IR), ${r2(T.flip + 0.08)});` : ''}
tl.fromTo('#karta .nasz .hz', { scale: 1 }, Object.assign({ scale: 1.18, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' }, IR), ${r2(T.flip + 0.1)});
${nr ? `/* licznik sezonu */
tl.to('#karta', { opacity: 0, y: -20, duration: 0.25 }, ${r2(T.sezon - 0.2)});
tl.fromTo('#sezon', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, IR), ${T.sezon});
tl.fromTo('#sezon i', { opacity: 0, scale: 0 }, Object.assign({ opacity: 1, scale: 1, duration: 0.15, stagger: ${r2(Math.min(0.06, 0.7 / Math.max(1, ileKropek)))}, ease: 'back.out(2)' }, IR), ${r2(T.sezon + 0.25)});
tl.to('#sezon', { opacity: 0, duration: 0.25 }, ${r2(T.znak - 0.25)});` : `tl.to('#karta', { opacity: 0, duration: 0.25 }, ${r2(T.znak - 0.25)});`}
/* znak na końcu (bez planszy z socialami) */
tl.fromTo('#znakK', { opacity: 0, y: 20 }, Object.assign({ opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, IR), ${T.znak});
/* powrót do 1. klatki (pętla) */
tl.to('#znakK, #boisko', { opacity: 0, duration: 0.25 }, ${R});
tl.set('#pilka', { x: ${G1[0]}, y: ${G1[1]}, opacity: 0 }, ${r2(R + 0.3)});
tl.set(pod, { attr: { 'stroke-dashoffset': Lp } }, ${r2(R + 0.3)}); tl.set(str, { attr: { 'stroke-dashoffset': Ls } }, ${r2(R + 0.3)});
tl.set('#golnap', { opacity: 0 }, ${r2(R + 0.3)}); tl.set('#bramka', { attr: { fill: '#F3F5F8' } }, ${r2(R + 0.3)});
${zmH ? `tl.set('#hgP', { yPercent: 0, opacity: 1 }, ${r2(R + 0.3)}); tl.set('#hgN', { opacity: 0 }, ${r2(R + 0.3)});` : ''}
${zmA ? `tl.set('#agP', { yPercent: 0, opacity: 1 }, ${r2(R + 0.3)}); tl.set('#agN', { opacity: 0 }, ${r2(R + 0.3)});` : ''}
tl.set({}, {}, ${DL});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
tl.seek(0);`;

  const h = `<!doctype html>
<html lang="pl" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<!-- STRANIERI — asysta, układ „Podanie” (16.78): ${esc(nazwisko)}. Układ: wspolne/asysta-p.js -->
<style>
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-ext-800-normal.woff2);font-weight:800;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-800-normal.woff2);font-weight:800;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-ext-wght-normal.woff2);font-weight:100 900;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-wght-normal.woff2);font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#060A18}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:SS;color:#F3F5F8}
#scena{position:absolute;inset:0}
#tlo{position:absolute;inset:0;background:radial-gradient(90% 55% at 50% 40%,#1A2556 0%,#0B1233 55%,#060A18 100%)}
#pasek{position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(90deg,#F3F5F8 50%,#E11D34 50%)}
#blysk{position:absolute;inset:0;background:radial-gradient(60% 40% at 50% 45%,rgba(242,193,78,.9),rgba(242,193,78,0));opacity:0}
.kicker{position:absolute;left:110px;top:236px;display:flex;align-items:center;gap:14px;font:700 28px SS;letter-spacing:.18em;color:#9FB3DA}
.kicker .fl{width:48px;height:32px;border-radius:4px;overflow:hidden;flex:none}.kicker .fl svg{width:48px;height:32px;display:block}
.kicker b{color:#fff}
#slowo{position:absolute;left:104px;top:276px;font:800 180px/.86 SC;color:#F2C14E;text-shadow:0 10px 40px rgba(242,193,78,.35);white-space:nowrap}
.wiersz{position:absolute;left:110px;top:448px;display:flex;align-items:center;gap:18px}
#min{display:inline-block;padding:6px 18px 8px;border-radius:14px;background:#E11D34;font:800 50px/1 SC;color:#fff}
.imie{font:700 44px SS;color:#C9D4EC}
#naz{position:absolute;left:110px;width:860px;top:512px;font:800 ${NAZ_PX}px/.9 SC;color:#fff;white-space:nowrap}
.klub{position:absolute;left:110px;top:${r2(512 + NAZ_PX * 0.9 + 12)}px;max-width:860px;font:700 32px SS;color:#9FB3DA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.klub b{color:#fff}
#boisko{position:absolute;left:110px;top:${r2(512 + NAZ_PX * 0.9 + 70)}px;width:860px;height:460px}
#boiskoW,#pole{position:absolute;left:0;top:0;width:860px;height:460px}
.gr{position:absolute;left:0;top:0;width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 44px SC}
#g1{left:${G1[0] - 48}px;top:${G1[1] - 48}px;background:#F2C14E;color:#0B1233;box-shadow:0 0 0 8px rgba(242,193,78,.25),0 12px 30px rgba(0,0,0,.5)}
#g2{left:${G2[0] - 48}px;top:${G2[1] - 48}px;background:#F3F5F8;color:#0B1233;box-shadow:0 12px 30px rgba(0,0,0,.5)}
#g2 svg{width:52px;height:52px}
.et{position:absolute;width:360px;text-align:center;font:800 30px/1 SC;white-space:nowrap;letter-spacing:.02em}
#e1{left:${G1[0] - 180}px;top:${G1[1] + 62}px;color:#F2C14E}
#e2{left:${G2[0] - 180}px;top:${G2[1] - 92}px;color:#fff}
#pilka{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff 0 40%,#cfd6e4 70%,#8b96ad);box-shadow:0 6px 14px rgba(0,0,0,.6)}
#golnap{position:absolute;left:560px;top:330px;width:280px;text-align:right;font:800 96px/1 SC;color:#F2C14E;text-shadow:0 0 30px rgba(242,193,78,.6);opacity:0}
.dol{position:absolute;left:110px;width:860px;top:${r2(512 + NAZ_PX * 0.9 + 560)}px}
#karta{height:170px;border-radius:26px;background:rgba(8,13,32,.93);border:2px solid rgba(159,179,218,.25);display:flex;align-items:center;justify-content:space-between;padding:0 30px;opacity:0}
.zesp{width:200px;display:flex;flex-direction:column;align-items:center;gap:8px}
.hz{width:80px;height:80px;display:flex;align-items:center;justify-content:center}
.hz img{max-width:80px;max-height:80px;object-fit:contain}
.hz span{width:70px;height:80px;border-radius:14px 14px 35px 35px;background:#22305F;display:flex;align-items:center;justify-content:center;font:800 36px SC;color:#fff}
.nz{font:700 28px/1 SS;color:#9FB3DA;white-space:nowrap;max-width:200px;overflow:hidden;text-overflow:ellipsis}
.zesp.nasz .nz{color:#F2C14E}
.wyn{display:flex;align-items:center;gap:10px;font:800 112px/1 SC;color:#fff}
.lw{position:relative;display:inline-block;width:64px;height:112px;overflow:hidden;text-align:center}
.lw b{position:absolute;left:0;right:0;top:0}
.lw b.nowy{opacity:0;color:#F2C14E}
#sezon{position:absolute;left:0;top:0;width:860px;height:170px;border-radius:26px;background:rgba(242,193,78,.12);border:2px solid rgba(242,193,78,.5);display:flex;align-items:center;gap:24px;padding:0 30px;opacity:0}
#sezon .nr{font:800 120px/1 SC;color:#F2C14E}
#sezon .co{display:block;font:800 46px/1 SC;color:#fff;white-space:nowrap}
#sezon small{display:block;font:650 30px SS;color:#C9D4EC;margin-top:8px;white-space:nowrap}
#sezon .kr{display:flex;gap:6px;margin-top:10px}
#sezon .kr i{width:14px;height:14px;border-radius:50%;background:#9FB3DA}
#sezon .kr i.ten{background:#F2C14E;box-shadow:0 0 12px #F2C14E}
#znakK{position:absolute;left:0;top:40px;display:flex;align-items:center;gap:22px;opacity:0}
#znakK img{height:70px}
#znakK b{display:block;font:800 44px/1.05 SC;color:#fff}
#znakK span{font:650 30px SS;color:#F2C14E}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DL}" data-width="1080" data-height="1920" data-napisy-dol="${Math.round(512 + NAZ_PX * 0.9 + 560 + 170 + 180)}">
<div id="scena" class="clip" data-start="0" data-duration="${DL}" data-track-index="0">
<div id="tlo"></div>
<div id="pasek"></div>
<div class="kicker">${kraj ? `<span class="fl">${flaga(kraj)}</span>` : ''}<span>${esc(ma)}${gdzieKraj ? ' · <b>' + esc(gdzieKraj) + '</b>' : ''}</span></div>
<div id="slowo">ASYSTA!</div>
<div class="wiersz">${minuta ? `<span id="min">${esc(minuta)}′</span>` : ''}<span class="imie">${esc(imie)}</span></div>
<div id="naz">${esc(nazwisko.toUpperCase())}</div>
<div class="klub"><b>${esc(z.klub || '')}</b>${strzelec ? ` · podanie do <b>${esc(strzelec)}</b>` : rozgr ? ' · ' + esc(rozgr) : ''}</div>
<div id="boisko"><div id="boiskoW">
<svg id="pole" viewBox="0 0 860 460" width="860" height="460" xmlns="http://www.w3.org/2000/svg">
<rect x="2" y="2" width="856" height="456" rx="22" fill="rgba(26,37,86,.55)" stroke="rgba(159,179,218,.35)" stroke-width="3"/>
<g fill="none" stroke="rgba(159,179,218,.35)" stroke-width="3"><line x1="120" y1="2" x2="120" y2="458"/><circle cx="120" cy="230" r="72"/>
<rect x="690" y="80" width="168" height="300"/><rect x="800" y="160" width="58" height="140"/><path d="M690 180a55 55 0 0 0 0 100"/></g>
<defs><mask id="podMaska" maskUnits="userSpaceOnUse" x="0" y="0" width="860" height="460"><path id="podM" d="${POD}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/></mask></defs>
<rect id="bramka" x="846" y="182" width="12" height="96" fill="#F3F5F8"/>
<path id="podanie" d="${POD}" mask="url(#podMaska)" fill="none" stroke="#F2C14E" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 16"/>
<path id="strzal" d="${STR}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
</svg>
<div class="gr" id="g1">${esc(znakG1)}</div><div class="et" id="e1">${esc(nazwisko.toUpperCase())}</div>
<div class="gr" id="g2"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#0B1233" stroke-width="2"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z" fill="#0B1233"/><path d="M12 2v5M16 10l5-2M14.5 14.5l3 4.5M9.5 14.5l-3 4.5M8 10L3 8" stroke="#0B1233" stroke-width="1.6" fill="none"/></svg></div>
<div class="et" id="e2">${esc(strzelec ? strzelec.toUpperCase() : 'GOL')}</div>
<div id="pilka"></div>
<div id="golnap">GOL!</div>
</div></div>
<div class="dol">
<div id="karta">${zespol(m.home, hHome, nasz === 'home')}<div class="wyn">${wynikHtml(przed.hg, m.hg, zmH, 'hg')}<span>:</span>${wynikHtml(przed.ag, m.ag, zmA, 'ag')}</div>${zespol(m.away, hAway, nasz === 'away')}</div>
${nr ? `<div id="sezon"><span class="nr">${nr}.</span><div><span class="co">${esc('ASYSTA ' + gdzie.toUpperCase())}</span>${razem ? `<small>${esc(razem)}</small>` : ''}${ileKropek > 1 ? `<div class="kr">${kropki}</div>` : ''}</div></div>` : ''}
<div id="znakK"><img src="assets/znak-stranieri-bialy.png" alt=""><div><b>${esc(zachety[0])}</b><span>${esc(zachety[1])}</span></div></div>
</div>
<div id="blysk"></div>
</div>
${sfx.join('\n')}
${lektor}
</div>
<script>${js}
</script>
</body>
</html>
`;
  fs.writeFileSync(cel, h);
  /* lektor / napisy: zdania pod tę oś (liczby słownie; napis z cyframi) */
  if (plikLektora) {
    const naz = nazwisko.split(' ').slice(-1)[0], mi = LP.minuta(D.minuta);
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: 'Asysta ' + (kob ? 'Polki' : 'Polaka') + '!' },
      { t: r2(T.boisko + 0.2), tekst: naz + (mi ? ', w ' + mi : '') + '.', napis: naz + (minuta ? ', ' + minuta + '′' : '') + '.' },
      strzelec ? { t: r2(T.podanie + 0.3), tekst: 'Gola ' + (kob ? 'strzeliła ' : 'strzelił ') + strzelec + '.' } : null,
      { t: r2(T.flip), tekst: LP.wynik(m.hg, m.ag), napis: 'Jest ' + (+m.hg) + ':' + (+m.ag) + '.' },
      nr && LP.ktory(nr, 'asysta') ? { t: T.sezon, tekst: 'To ' + LP.ktory(nr, 'asysta') + ' ' + gdzie + '.', napis: 'To ' + nr + '. asysta ' + gdzie + '.' } : null,
      { t: T.znak, tekst: 'Stranieri. Każdy mecz, każdy gol.', napis: false }
    ], DL);
  }
};
module.exports.strzelecCzytelny = strzelecCzytelny;
