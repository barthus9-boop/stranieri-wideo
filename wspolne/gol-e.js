// STRANIERI — rolka gola / asysty w stylu „E” (16.51; decyzje bartka 14 XII: próbka E to wzór — „obecny styl, większy”,
// fakt od pierwszej klatki, lot z Polski na mapie, błysk i wstrząs, krótko (8–10 s) i w pętli, bez planszy z socialami).
// Używają: gol-polaka, gol-tiktok, asysta-polaka, asysta-tiktok (wypelnij.js → dane.wersja = „e”).
// Oś: 0 s hak (GOL! + nazwisko + minuta, widoczne od 1. klatki) → lot z Polski do kraju gola → wynik (przed → po)
//     → licznik sezonu → znak STRANIERI → powrót do 1. klatki (pętla).
// Tekst w strefie bezpiecznej (x 120–780, y 288–1248); pas y 1080–1240 zostaje wolny na napisy (lektor/napisy.js).
// Zdania lektora (lektor.json) i długość (dlugosc.txt) — jak dotąd, pod lektor/sklej.js i lektor/napisy*.js.
'use strict';
const fs = require('fs'), path = require('path');
const ZE = require('./zgadywanka-e.js'), KR = require('./kraje.js'), MAPA = require('./mapa.js'), LP = require('./lektorpl.js');
const { esc, pobierz, odm } = ZE;
const r2 = x => Math.round(x * 100) / 100;
/** Rozmiar czcionki, by tekst zmieścił się w szerokości (SC ≈ 0,5 em na znak). */
const px = (t, max, szer, em) => Math.max(28, Math.min(max, Math.floor(szer / (Math.max(1, String(t).length) * (em || 0.5)))));

function flaga(k) {
  if (!k) return '';
  if (k.wzor) return KR.svgFlagi(k);
  const n = k.barwy.length;
  return `<svg viewBox="0 0 3 2" preserveAspectRatio="none">${k.barwy.map((c, i) => k.uklad === 'v'
    ? `<rect x="${i * 3 / n}" width="${3 / n + 0.01}" height="2" fill="${c}"/>` : `<rect y="${i * 2 / n}" width="3" height="${2 / n + 0.01}" fill="${c}"/>`).join('')}</svg>`;
}

/**
 * Wypełnia rolkę E. o: { tiktok: bool } — TikTok: inna zachęta na końcu (bez adresu strony).
 * Zwraca Promise; zapisuje `cel` (index.html), a z `plikLektora` — lektor.json i dlugosc.txt.
 */
module.exports = async function golE(szablon, D, cel, plikLektora, o) {
  o = o || {};
  fs.mkdirSync('assets', { recursive: true });
  ZE.sfx(process.cwd());
  const m = D.mecz || {}, z = D.zawodnik || {}, s = D.sezon || null;
  const asy = D.typ === 'asysta';
  const ktory = Math.max(1, +D.ktory || 1);
  const slowo = asy ? 'ASYSTA!' : ktory === 2 ? 'DUBLET!' : ktory >= 3 ? 'HAT-TRICK!' : 'GOL!';
  const kob = !!z.kobieta;
  const [hHome, hAway, hZaw, foto] = await Promise.all([pobierz(m.homeHerb, 'assets/herb-home.png'), pobierz(m.awayHerb, 'assets/herb-away.png'),
    pobierz(z.herb, 'assets/herb-zaw.png'), pobierz(z.foto, /\.png(\?|$)/i.test(z.foto || '') ? 'assets/foto.png' : 'assets/foto.jpg')]);
  const kraj = KR.kraj(D);
  const mp = kraj ? MAPA.mapa(kraj, path.join(__dirname, 'mapa.json')) : null;
  const GDZIE = { liga: 'w lidze', puchar: 'w pucharze', euro: 'w pucharach' };
  const gdzie = s && GDZIE[s.grupa] ? GDZIE[s.grupa] : 'w sezonie';
  const nr = s ? (asy ? s.asysty : s.gole) || null : null;
  const nrL = s && s.lacznie && GDZIE[s.grupa] ? (asy ? s.lacznie.asysty : s.lacznie.gole) || null : null;
  const razem = s ? (nrL && nrL > nr ? `łącznie ${nrL}. ${asy ? 'asysta' : 'gol'} w sezonie`
    : [[s.mecze, 'mecz', 'mecze', 'meczów'], [s.gole, 'gol', 'gole', 'goli'], [s.asysty, 'asysta', 'asysty', 'asyst']].filter(q => q[0] != null)
      .map(q => q[0] + ' ' + odm(+q[0], q[1], q[2], q[3])).join(' · ')) : '';
  const nazwisko = String(z.nazwisko || z.nazwa || '');
  const imie = String(z.imie || '');
  const minuta = String(D.minuta || '').replace(/['′]/g, '');
  const strzelec = asy ? String(D.strzelec || '').trim() : '';
  /* 16.73 — gol z asystą naszego(-ej) (bartek 16 XII: „Polka Polce podaje… jedna plansza i jedna rolka”) */
  const asystent = !asy && D.asystent ? String(D.asystent.nazwisko || D.asystent.nazwa || '').trim() : '';   // nazwisko — wiersz klubu ma 660 px
  const rozgr = KR.rozgrywki(m.liga);
  const ma = (asy ? 'ASYSTA ' : ktory === 2 ? 'DUBLET ' : ktory >= 3 ? 'HAT-TRICK ' : 'GOL ') + (kob ? 'POLKI' : 'POLAKA');
  /* w pucharach nie piszemy „we Włoszech” (mecz mógł być gdzie indziej): rozgrywki */
  const gdzieKraj = !kraj ? '' : kraj.zLigi ? kraj.w : (rozgr.toUpperCase() || kraj.w);
  const nasz = m.nasz === 'away' ? 'away' : 'home';

  /* oś czasu: z lektorem (dane.glos) dłużej, żeby zdania się zmieściły */
  const k = String(D.glos || '').trim() ? 1.3 : 1;
  const T = { mapa: 1.1, nap: 1.8, karta: 2.6 };
  T.flip = T.karta + 0.45;
  T.sezon = nr ? T.karta + 1.4 : 0;
  T.znak = (nr ? T.sezon : T.karta) + 1.8;
  T.koniec = T.znak + 2.0;
  Object.keys(T).forEach(x => { T[x] = r2(T[x] * k); });
  const DL = r2(Math.max(T.koniec, 7.5 * k));
  const R = r2(DL - 0.55);   /* powrót do 1. klatki */

  const SLOWO_PX = px(slowo, 230, foto || hZaw ? 430 : 660, 0.52);
  const NAZ_PX = px(nazwisko.toUpperCase(), 132, 660, 0.5);
  const img = (p, id) => p ? `<img${id ? ' id="' + id + '"' : ''} src="${esc(p)}" alt="">` : '';
  const zespol = (nazwa, herb, nasz) => `<div class="zesp${nasz ? ' nasz' : ''}"><div class="hz">${herb ? img(herb) : `<span>${esc(ZE.skrot(nazwa))}</span>`}</div><div class="nz">${esc(String(nazwa || '').slice(0, 16))}</div></div>`;
  const przed = m.przed || { hg: m.hg, ag: m.ag };
  const zmH = +przed.hg !== +m.hg, zmA = +przed.ag !== +m.ag;
  const ileKropek = nr ? Math.min(nr, 12) : 0;
  const kropki = Array.from({ length: ileKropek }, (_, i) => `<i class="${i === ileKropek - 1 ? 'ten' : ''}"></i>`).join('');
  const zachety = o.tiktok ? ['Obserwuj — każdy gol Polaków za granicą', 'STRANIERI'] : ['Każdy mecz, każdy gol', 'stranieri.com.pl'];
  /* mapa: środek lotu na (450, 1100) — tło pod kartami, które wchodzą po locie */
  const sx = mp ? (mp.pl[0] + mp.cel[0]) / 2 : 0, sy = mp ? (mp.pl[1] + mp.cel[1]) / 2 : 0;
  const mx = mp ? r2(450 - sx) : 0, my = mp ? r2(1100 - sy) : 0;
  /* 16.83 — decyzja bartka 17 XII („E1 bierzemy”): wersja E „wyśrodkowana” na Instagram / Facebook — wszystko na środku kadru,
     koszulka (portret) mała u góry, szersza karta wyniku, powolny najazd kamery i złoty błysk karty przy zmianie wyniku.
     Napisy tuż pod treścią. Od 16.84 także TikTok. */
  const SR = true;   /* 16.84 — decyzja bartka 17 XII („TikTok też E1”): wyśrodkowana wersja także w rolkach na TikToka */
  let srCss = '', napisyDol = 1240;
  if (SR) {
    const jestPortret = !!(foto || hZaw), c = [];
    let y = jestPortret ? 380 : 500;
    if (jestPortret) { c.push('#portret{left:440px;top:' + y + 'px;width:200px;height:200px}#portret img{max-width:200px;max-height:200px}#portret img.foto{width:184px;height:184px}'); y += 224; }
    c.push('.kicker{left:0;right:0;justify-content:center;top:' + y + 'px}'); y += 46;
    c.push('#slowo{left:0;width:1080px;text-align:center;top:' + y + 'px}'); y = r2(y + SLOWO_PX * 0.86 + 26);
    c.push('.wiersz{left:0;right:0;justify-content:center;top:' + y + 'px}'); y += 70;
    c.push('#naz{left:0;width:1080px;text-align:center;top:' + y + 'px}'); y = r2(y + NAZ_PX * 0.9 + 14);
    c.push('.klub{left:0;right:0;max-width:none;justify-content:center;top:' + y + 'px}'); y += 74;
    c.push('#karta{left:150px;width:780px;top:' + y + 'px;height:190px}');
    c.push('#gdzie{left:0;right:0;text-align:center;top:' + r2(y + 40) + 'px}');
    c.push('#sezon{left:150px;width:780px;justify-content:center;top:' + r2(y + 214) + 'px}#znakK{left:150px;width:780px;justify-content:center;top:' + r2(y + 214) + 'px}');
    if (mp) c.push('#mapaw{left:' + r2(mx + 90) + 'px;top:' + r2(my + 120) + 'px}');
    srCss = c.join('\n');
    napisyDol = Math.round(y + 214 + 64 + 200);
  }

  const sfx = [
    `<audio id="uderz" class="clip" src="assets/sfx/impact-bass-1.mp3" data-start="0" data-duration="2.1" data-track-index="6" data-volume="0.9"></audio>`,
    mp ? `<audio id="lotDz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(T.mapa + 0.05)}" data-duration="0.55" data-track-index="5" data-volume="0.45"></audio>` : '',
    `<audio id="kartaDz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(T.karta - 0.05)}" data-duration="0.55" data-track-index="7" data-volume="0.35"></audio>`,
    `<audio id="flipDz" class="clip" src="assets/sfx/pop.mp3" data-start="${T.flip}" data-duration="0.6" data-track-index="8" data-volume="0.6"></audio>`,
    nr ? `<audio id="sezonDz" class="clip" src="assets/sfx/click.mp3" data-start="${T.sezon}" data-duration="0.37" data-track-index="5" data-volume="0.5"></audio>` : '',
    `<audio id="znakDz" class="clip" src="assets/sfx/click-soft.mp3" data-start="${T.znak}" data-duration="0.37" data-track-index="7" data-volume="0.5"></audio>`,
    `<audio id="wsz" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="${r2(DL - 0.55)}" data-duration="0.55" data-track-index="5" data-volume="0.4"></audio>`
  ].filter(Boolean);
  const lektor = LP.audio(fs, DL);

  const js = `
const tl = gsap.timeline({ paused: true });
const IR = { immediateRender: false };
/* hak: wszystko widać w 1. klatce; uderzenie zaraz po starcie (błysk + wstrząs + dociśnięcie słowa) */
tl.fromTo('#blysk', { opacity: 0 }, Object.assign({ opacity: 0.32, duration: 0.04 }, IR), 0.04);
tl.to('#blysk', { opacity: 0, duration: 0.35 }, 0.1);
tl.fromTo('#slowo', { scale: 1 }, Object.assign({ scale: 1.08, duration: 0.06, ease: 'power2.out', transformOrigin: '${SR ? '50% 60%' : '0% 60%'}' }, IR), 0.04);
tl.to('#slowo', { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 0.1);
tl.fromTo('#swiat', { x: 0 }, Object.assign({ x: 14, duration: 0.04, repeat: 5, yoyo: true, ease: 'none' }, IR), 0.04);
tl.set('#swiat', { x: 0 }, 0.3);
tl.fromTo('#min', { scale: 1 }, Object.assign({ scale: 1.15, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, IR), 0.35);
${mp ? `/* lot z Polski */
tl.set('#pinIn, #mapaCel', { opacity: 0 }, 0);
tl.fromTo('#mapaw', { opacity: 0 }, Object.assign({ opacity: 0.9, duration: 0.3 }, IR), ${T.mapa});
tl.to('#lot', { attr: { 'stroke-dashoffset': 0 }, duration: 0.8, ease: 'power2.inOut' }, ${r2(T.mapa + 0.15)});
tl.to('#mapaCel', { opacity: 1, duration: 0.25 }, ${r2(T.mapa + 0.75)});
tl.fromTo('#pinIn', { opacity: 0, scale: 0, transformOrigin: '50% 100%' }, Object.assign({ opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, IR), ${r2(T.mapa + 0.85)});
tl.fromTo('#gdzie', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' }, IR), ${T.nap});
tl.to('#gdzie', { opacity: 0, duration: 0.2 }, ${r2(T.karta - 0.2)});
tl.to('#mapaw', { opacity: 0.18, duration: 0.3 }, ${r2(T.karta - 0.15)});` : ''}
/* wynik: przed → po */
tl.fromTo('#karta', { opacity: 0, y: 80 }, Object.assign({ opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, IR), ${T.karta});
${zmH ? `tl.to('#hgP', { yPercent: -100, opacity: 0, duration: 0.2, ease: 'power2.in' }, ${T.flip});
tl.fromTo('#hgN', { yPercent: 100, opacity: 0 }, Object.assign({ yPercent: 0, opacity: 1, duration: 0.25, ease: 'back.out(2)' }, IR), ${r2(T.flip + 0.08)});` : ''}
${zmA ? `tl.to('#agP', { yPercent: -100, opacity: 0, duration: 0.2, ease: 'power2.in' }, ${T.flip});
tl.fromTo('#agN', { yPercent: 100, opacity: 0 }, Object.assign({ yPercent: 0, opacity: 1, duration: 0.25, ease: 'back.out(2)' }, IR), ${r2(T.flip + 0.08)});` : ''}
tl.fromTo('#karta .nasz .hz', { scale: 1 }, Object.assign({ scale: 1.18, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' }, IR), ${r2(T.flip + 0.1)});
${nr ? `/* licznik sezonu */
tl.fromTo('#sezon', { opacity: 0, x: 80 }, Object.assign({ opacity: 1, x: 0, duration: 0.35, ease: 'expo.out' }, IR), ${T.sezon});
tl.fromTo('#sezon i', { opacity: 0, scale: 0 }, Object.assign({ opacity: 1, scale: 1, duration: 0.15, stagger: ${r2(Math.min(0.06, 0.7 / Math.max(1, ileKropek)))}, ease: 'back.out(2)' }, IR), ${r2(T.sezon + 0.2)});
tl.to('#sezon', { opacity: 0, duration: 0.2 }, ${r2(T.znak - 0.2)});` : ''}
${foto || hZaw ? `tl.fromTo('#portret', { rotationY: 0 }, Object.assign({ rotationY: 360, duration: 0.7, ease: 'power2.inOut' }, IR), ${r2(T.znak - 0.4)});` : ''}
/* znak na końcu (bez planszy z socialami) */
tl.fromTo('#znakK', { opacity: 0, y: 30 }, Object.assign({ opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' }, IR), ${T.znak});
/* powrót do 1. klatki (pętla) */
tl.to('#karta, #znakK', { opacity: 0, duration: 0.25 }, ${R});
${mp ? `tl.to('#mapaw', { opacity: 0, duration: 0.25 }, ${R});
tl.set('#lot', { attr: { 'stroke-dashoffset': ${mp.dlLuku || 2000} } }, ${r2(R + 0.3)});
tl.set('#pinIn, #mapaCel', { opacity: 0 }, ${r2(R + 0.3)});` : ''}
${zmH ? `tl.set('#hgP', { yPercent: 0, opacity: 1 }, ${r2(R + 0.3)}); tl.set('#hgN', { opacity: 0 }, ${r2(R + 0.3)});` : ''}
${zmA ? `tl.set('#agP', { yPercent: 0, opacity: 1 }, ${r2(R + 0.3)}); tl.set('#agN', { opacity: 0 }, ${r2(R + 0.3)});` : ''}
${SR ? `/* 16.83 — E1: powolny najazd kamery przez cały film (na końcu wraca do 1. klatki), złoty błysk karty przy zmianie wyniku */
tl.fromTo('#swiat', { scale: 1 }, Object.assign({ scale: 1.045, duration: ${r2(DL - 0.6)}, ease: 'none', transformOrigin: '50% 45%' }, IR), 0);
tl.set('#swiat', { scale: 1 }, ${r2(DL - 0.25)});
tl.to('#karta', { keyframes: [{ boxShadow: '0 0 44px 8px rgba(242,193,78,.55)', duration: 0.2 }, { boxShadow: '0 0 0px 0px rgba(242,193,78,0)', duration: 0.6 }] }, ${T.flip});` : ''}
window.__timelines["main"] = tl;
tl.seek(0);`;

  const wynikHtml = (p, n, zm, id) => zm ? `<span class="lw"><b id="${id}P">${esc(p)}</b><b id="${id}N" class="nowy">${esc(n)}</b></span>` : `<span class="lw"><b>${esc(n)}</b></span>`;
  const h = `<!doctype html>
<html lang="pl" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<!-- STRANIERI — ${esc(asy ? 'asysta' : 'gol')} w stylu E (16.51): ${esc(nazwisko)}. Układ: wspolne/gol-e.js -->
<style>
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-ext-800-normal.woff2);font-weight:800;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-800-normal.woff2);font-weight:800;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-ext-wght-normal.woff2);font-weight:100 900;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-wght-normal.woff2);font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#060A18}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:SS;color:#F3F5F8}
#scena,#swiat{position:absolute;inset:0}
#tlo{position:absolute;inset:0;background:radial-gradient(90% 55% at 50% 40%,#1A2556 0%,#0B1233 55%,#060A18 100%)}
#mapaw{position:absolute;left:${mx}px;top:${my}px;opacity:0;-webkit-mask-image:radial-gradient(ellipse 58% 48% at ${r2(sx)}px ${r2(sy)}px,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 58% 48% at ${r2(sx)}px ${r2(sy)}px,#000 55%,transparent 100%)}
#pasek{position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(90deg,#F3F5F8 50%,#E11D34 50%)}
#blysk{position:absolute;inset:0;background:#F2C14E;opacity:0}
.kicker{position:absolute;left:120px;top:298px;display:flex;align-items:center;gap:14px;font:700 28px SS;letter-spacing:.18em;color:#9FB3DA}
.kicker .fl{width:48px;height:32px;border-radius:4px;overflow:hidden;flex:none}.kicker .fl svg{width:48px;height:32px;display:block}
.kicker b{color:#fff}
#slowo{position:absolute;left:112px;top:340px;font:800 ${SLOWO_PX}px/.86 SC;color:#F2C14E;text-shadow:0 10px 40px rgba(242,193,78,.35);white-space:nowrap}
#portret{position:absolute;left:560px;top:330px;width:240px;height:240px;display:flex;align-items:center;justify-content:center}
#portret img{max-width:240px;max-height:240px;object-fit:contain;filter:drop-shadow(0 12px 28px rgba(0,0,0,.55))}
#portret img.foto{width:220px;height:220px;border-radius:50%;object-fit:cover;border:6px solid #F2C14E}
.wiersz{position:absolute;left:120px;top:${r2(340 + SLOWO_PX * 0.86 + 34)}px;display:flex;align-items:center;gap:18px}
#min{display:inline-block;padding:6px 18px 8px;border-radius:14px;background:#E11D34;font:800 50px/1 SC;color:#fff}
.imie{font:700 44px SS;color:#C9D4EC}
#naz{position:absolute;left:120px;width:680px;top:${r2(340 + SLOWO_PX * 0.86 + 104)}px;font:800 ${NAZ_PX}px/.9 SC;color:#fff;white-space:nowrap}
.klub{position:absolute;left:120px;top:${r2(340 + SLOWO_PX * 0.86 + 112 + NAZ_PX * 0.9)}px;display:flex;align-items:center;gap:14px;font:700 32px SS;color:#9FB3DA;max-width:660px;white-space:nowrap;overflow:hidden}
.klub img{height:46px;width:46px;object-fit:contain}
.klub b{color:#fff}
#gdzie{position:absolute;left:120px;top:850px;font:800 80px/.9 SC;color:#fff;opacity:0;text-shadow:0 6px 24px rgba(0,0,0,.7)}
#karta{position:absolute;left:120px;width:660px;top:820px;height:170px;border-radius:26px;background:rgba(8,13,32,.93);border:2px solid rgba(159,179,218,.25);display:flex;align-items:center;justify-content:space-between;padding:0 26px;opacity:0}
.zesp{width:170px;display:flex;flex-direction:column;align-items:center;gap:8px}
.hz{width:80px;height:80px;display:flex;align-items:center;justify-content:center}
.hz img{max-width:80px;max-height:80px;object-fit:contain}
.hz span{width:70px;height:80px;border-radius:14px 14px 35px 35px;background:#22305F;display:flex;align-items:center;justify-content:center;font:800 38px SC;color:#fff}
.nz{font:700 28px/1 SS;color:#9FB3DA;white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis}
.zesp.nasz .nz{color:#F2C14E}
.wyn{display:flex;align-items:center;gap:8px;font:800 112px/1 SC;color:#fff}
.lw{position:relative;display:inline-block;width:64px;height:112px;overflow:hidden;text-align:center}
.lw b{position:absolute;left:0;right:0;top:0}
.lw b.nowy{opacity:0;color:#F2C14E}
#sezon{position:absolute;left:120px;width:660px;top:1005px;height:64px;display:flex;align-items:center;gap:16px;opacity:0}
#sezon .nr{font:800 64px/1 SC;color:#F2C14E}
#sezon .co{font:800 36px/1 SC;color:#fff;white-space:nowrap}
#sezon .kr{display:flex;gap:6px;flex-wrap:nowrap}
#sezon .kr i{width:16px;height:16px;border-radius:50%;background:#9FB3DA}
#sezon .kr i.ten{background:#F2C14E;box-shadow:0 0 12px #F2C14E}
#sezon small{display:block;font:650 28px SS;color:#9FB3DA;margin-top:4px}
#znakK{position:absolute;left:120px;width:660px;top:1005px;display:flex;align-items:center;gap:20px;opacity:0}
#znakK img{height:62px}
#znakK b{display:block;font:800 40px/1.05 SC;color:#fff}
#znakK span{font:650 30px SS;color:#F2C14E}
${srCss}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DL}" data-width="1080" data-height="1920" data-napisy-dol="${napisyDol}">
<div id="scena" class="clip" data-start="0" data-duration="${DL}" data-track-index="0">
<div id="swiat">
<div id="tlo"></div>
${mp ? `<div id="mapaw">${mp.svg}</div>` : ''}
<div id="pasek"></div>
<div class="kicker">${kraj ? `<span class="fl">${flaga(kraj)}</span>` : ''}<span>${esc(ma)}${gdzieKraj ? ' · <b>' + esc(kraj.zLigi ? kraj.nazwa.toUpperCase() : gdzieKraj) + '</b>' : ''}</span></div>
<div id="slowo">${esc(slowo)}</div>
${foto ? `<div id="portret">${/foto\.jpg$/.test(foto) ? `<img class="foto" src="${esc(foto)}" alt="">` : img(foto)}</div>` : hZaw ? `<div id="portret">${img(hZaw)}</div>` : ''}
<div class="wiersz">${minuta ? `<span id="min">${esc(minuta)}′${D.karny ? ' (k)' : ''}</span>` : ''}<span class="imie">${esc(imie)}</span></div>
<div id="naz">${esc(nazwisko.toUpperCase())}</div>
<div class="klub">${hZaw && foto ? img(hZaw) : ''}<b>${esc(z.klub || '')}</b>${strzelec ? `<span>· do: <b>${esc(strzelec)}</b></span>` : asystent ? `<span>· asysta: <b>${esc(asystent)}</b></span>` : rozgr ? `<span>· ${esc(rozgr)}</span>` : ''}</div>
${mp ? `<div id="gdzie">${esc(gdzieKraj)}</div>` : ''}
<div id="karta">${zespol(m.home, hHome, nasz === 'home')}<div class="wyn">${wynikHtml(przed.hg, m.hg, zmH, 'hg')}<span>:</span>${wynikHtml(przed.ag, m.ag, zmA, 'ag')}</div>${zespol(m.away, hAway, nasz === 'away')}</div>
${nr ? `<div id="sezon"><span class="nr">${nr}.</span><div><span class="co">${esc((asy ? 'ASYSTA ' : 'GOL ') + gdzie.toUpperCase())}</span>${razem ? `<small>${esc(razem)}</small>` : ''}</div>${ileKropek > 1 ? `<div class="kr">${kropki}</div>` : ''}</div>` : ''}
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
    const MOW = { US: 'w Stanach Zjednoczonych', AE: 'w Emiratach Arabskich' };
    const kMow = kraj && kraj.zLigi ? (MOW[kraj.kod] || kraj.w.toLowerCase().split(' ').map(x => /^(w|we|na|i)$/.test(x) ? x : x.charAt(0).toUpperCase() + x.slice(1)).join(' ')) : '';
    const hak = ma.charAt(0) + ma.slice(1).toLowerCase().replace('polaka', 'Polaka').replace('polki', 'Polki').replace('hat-trick', 'Hat-trick');
    LP.zapisz(fs, plikLektora, [
      { t: 0.15, tekst: hak + (kMow ? ' ' + kMow : '') + '!' },
      { t: r2(T.mapa + 0.1), tekst: naz + (mi ? ', w ' + mi : '') + '.', napis: naz + (minuta ? ', ' + minuta + '′' : '') + '.' },
      strzelec ? { t: r2(T.karta - 0.1), tekst: 'Gola strzelił ' + strzelec + '.' } : null,
      asystent ? { t: r2(T.karta - 0.1), tekst: 'Asysta: ' + asystent + '.' } : null,
      { t: r2(T.flip), tekst: LP.wynik(m.hg, m.ag), napis: 'Jest ' + (+m.hg) + ':' + (+m.ag) + '.' },
      nr && LP.ktory(nr, asy ? 'asysta' : 'gol') ? { t: T.sezon, tekst: ('To ' + LP.ktory(nr, asy ? 'asysta' : 'gol') + ' ' + gdzie + '.'), napis: 'To ' + nr + '. ' + (asy ? 'asysta' : 'gol') + ' ' + gdzie + '.' } : null,
      { t: T.znak, tekst: 'Stranieri. Każdy mecz, każdy gol.', napis: false }
    ], DL);
  }
};
