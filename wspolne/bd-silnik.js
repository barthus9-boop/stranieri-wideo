// STRANIERI — wspólny silnik rolek Hybrydy B + D 85/15 (17.57):
// 85% pełnoekranowy żywy obraz (B-roll MP4 lub zdjęcia CC z Ken Burns + grading kinowy + winieta + hard cuts),
// 15% czysta górna sygnatura, duże napisy lektora 2–4 słowa (safe zone), szklana dolna belka Canal+/ESPN + źródło.
// Nastroje: 'zloto' (#F2C14E), 'blekit' (#60A5FA), 'szmaragd' (#34D399), 'afera' (B&W Noir + #E11D34), 'powrot' (#E11D34), 'arena', 'historia', 'transfer', 'newsroom'.
'use strict';
const fs = require('fs'), path = require('path'), https = require('https');
const LP = require('./lektorpl.js');
const SOC = require('./sociale.js');
const KR = require('./kraje.js');
const MP = require('./mapa.js');

const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r2 = x => Math.round(x * 100) / 100;
const skrot = n => String(n || '').replace(/\b(FC|SC|AC|CF|SK|FK|BK|IF|SV|VfL|VfB|TSV|KS|AS|US|CD|UD|RC|SL|1\.)\b/gi, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?';
const odm = (n, a, b, c) => { const x = Math.abs(+n || 0), d = x % 10, s = x % 100; return x === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };

const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;
function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) {
      const c = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g|webp)$/i, '.svg') : plik;
      try { fs.copyFileSync(adres, c); return ok(c); } catch (e) { return ok(''); }
    }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => {
        const b = Buffer.concat(ch); if (b.length < 180) return ok('');
        const c = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g|webp)$/i, '.svg') : plik;
        fs.writeFileSync(c, b); ok(c);
      });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}

const NASTROJE = {
  zloto: { akcent: '#F2C14E', grad: 'radial-gradient(90% 55% at 50% 40%, #1B275A 0%, #0B1233 58%, #040712 100%)', aura: 'rgba(242,193,78,.32)', filter: 'contrast(1.16) saturate(1.06) brightness(0.76)', bw: false },
  newsroom: { akcent: '#F2C14E', grad: 'radial-gradient(90% 55% at 50% 40%, #1B275A 0%, #0B1233 58%, #040712 100%)', aura: 'rgba(242,193,78,.32)', filter: 'contrast(1.16) saturate(1.06) brightness(0.76)', bw: false },
  historia: { akcent: '#F2C14E', grad: 'radial-gradient(90% 55% at 50% 40%, #1F2442 0%, #0D1126 58%, #04060E 100%)', aura: 'rgba(242,193,78,.28)', filter: 'contrast(1.14) saturate(0.86) sepia(0.14) brightness(0.76)', bw: false },
  blekit: { akcent: '#60A5FA', grad: 'radial-gradient(90% 55% at 50% 40%, #0E294B 0%, #081830 58%, #040712 100%)', aura: 'rgba(96,165,250,.32)', filter: 'contrast(1.16) saturate(1.04) brightness(0.76)', bw: false },
  szmaragd: { akcent: '#34D399', grad: 'radial-gradient(90% 55% at 50% 40%, #0C322A 0%, #071D1B 58%, #040A10 100%)', aura: 'rgba(52,211,153,.30)', filter: 'contrast(1.14) saturate(1.02) brightness(0.74)', bw: false },
  transfer: { akcent: '#F2C14E', grad: 'radial-gradient(90% 55% at 50% 40%, #142244 0%, #091229 58%, #040712 100%)', aura: 'rgba(242,193,78,.30)', filter: 'contrast(1.12) saturate(0.92) brightness(0.74) hue-rotate(-6deg)', bw: false },
  arena: { akcent: '#F2C14E', grad: 'radial-gradient(90% 55% at 50% 40%, #141A36 0%, #090E22 58%, #03050D 100%)', aura: 'rgba(242,193,78,.28)', filter: 'contrast(1.22) saturate(0.75) brightness(0.56)', bw: false },
  afera: { akcent: '#E11D34', grad: 'radial-gradient(90% 55% at 50% 40%, #262629 0%, #101114 60%, #040406 100%)', aura: 'rgba(225,29,52,.42)', filter: 'grayscale(1) contrast(1.42) brightness(0.62)', bw: true },
  powrot: { akcent: '#E11D34', grad: 'radial-gradient(90% 55% at 50% 40%, #2A1328 0%, #0E132B 58%, #040712 100%)', aura: 'rgba(225,29,52,.38)', filter: 'contrast(1.14) saturate(0.98) brightness(0.74)', bw: false }
};

function znajdzBroll(nastroj, lista) {
  const kand = Array.isArray(lista) && lista.length ? lista
    : nastroj === 'afera' ? ['afera.mp4', 'tunel.mp4', 'stadion.mp4']
    : ['stadion.mp4', 'murawa.mp4', 'tunel.mp4', 'lotnisko.mp4'];
  for (const kat of ['assets/tla', path.join('..', 'wspolne', 'tla')]) {
    for (const f of kand) {
      if (!f) continue;
      if (fs.existsSync(path.join(kat, f))) return kat === 'assets/tla' ? 'assets/tla/' + f : '../wspolne/tla/' + f;
    }
  }
  return '';
}

function zrobDzwiek(cel, dur, akcenty) {
  const SR = 44100, n = Math.ceil(dur * SR), m = new Float32Array(n);
  const imp = (t0, f, amp, dl) => {
    const a = Math.floor(Math.max(0, t0) * SR), b = Math.min(n, a + Math.floor(dl * SR));
    for (let i = a; i < b; i++) {
      const t = (i - a) / SR;
      m[i] += amp * Math.min(1, t / 0.008) * Math.exp(-t * 10) * Math.sin(2 * Math.PI * f * t);
    }
  };
  (akcenty || [0.05]).forEach((a, idx) => {
    if (typeof a === 'number') imp(a, 120 + (idx % 3) * 32, 0.2, 0.3);
    else if (a && a.t != null) imp(a.t, a.f || 140, a.amp || 0.2, a.dl || 0.3);
  });
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0, 'latin1'); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8, 'latin1'); buf.write('fmt ', 12, 'latin1');
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'latin1'); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, m[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(cel, buf);
}

function renderBelkaHtml(B, escFn) {
  B = B || {};
  const herby = B.herbyHtml
    ? `<div class="herby">${B.herbyHtml}</div>`
    : `<div class="ikona">${escFn(B.ikona || 'STR')}</div>`;
  return `${herby}
    <div class="info">
      <div class="kat">${escFn(B.kat || '')}</div>
      <div class="tyt">${escFn(B.tyt || '')}</div>
      ${B.podTyt ? `<div class="subt">${escFn(B.podTyt)}</div>` : ''}
    </div>
    <div class="liczba">${escFn(B.liczba || '')}<small>${escFn(B.pod || '')}</small></div>`;
}

function buduj(o) {
  fs.mkdirSync('assets', { recursive: true });
  const DUR = r2(Math.max(4, +o.dur || 22));
  const nastroj = NASTROJE[o.nastroj] ? o.nastroj : 'zloto';
  const N = NASTROJE[nastroj];
  zrobDzwiek('assets/dzwiek.wav', DUR, o.akcentyDzwieku || [0.05, DUR * 0.25, DUR * 0.55]);

  const brollPlik = znajdzBroll(nastroj, o.brollPreferowane);
  const brollHtml = brollPlik
    ? `<video id="broll" class="clip" src="${esc(brollPlik)}" muted playsinline data-start="0" data-duration="${DUR}" data-track-index="0"></video>`
    : '';
  const maZnak = fs.existsSync('assets/znak-stranieri-bialy.png');
  const maTloImg = fs.existsSync('assets/tlo.png');

  let mapa = null, krajInfo = null;
  if (o.kraj) {
    krajInfo = KR.kraj({ kraj: o.kraj });
    if (krajInfo) mapa = MP.mapa(krajInfo, path.join(__dirname, 'mapa.json'));
  }
  const sx = mapa ? (mapa.pl[0] + mapa.cel[0]) / 2 : 540;
  const sy = mapa ? (mapa.pl[1] + mapa.cel[1]) / 2 : 540;
  const mx = mapa ? Math.round(540 - sx) : 0;
  const my = mapa ? Math.round(690 - sy) : 0;

  const shots = Array.isArray(o.shots) ? o.shots : [];
  const subs = Array.isArray(o.subtitles) ? o.subtitles : [];
  const O = o.outro || null;
  const socLista = (O && Array.isArray(O.sociale) && O.sociale.length ? O.sociale : SOC.DOMYSLNE).slice();
  const baseBelka = o.belka || (shots[0] && shots[0].belka) || {};
  const baseCredit = (shots[0] && shots[0].credit) || o.zrodlo || 'stranieri.com.pl';

  // Warstwa 0: wieloujęciowe pełnoekranowe kadry (85%) z Ken Burns + twardymi cięciami
  const shotsHtml = shots.map((sh, i) => {
    const pos = sh.pos || '50% 22%';
    const mediaHtml = sh.img
      ? `<img class="shot-media" src="${esc(sh.img)}" style="object-position:${esc(pos)}" alt="" />`
      : '';
    const insHtml = sh.insertHtml
      ? `<div class="doc-insert">${sh.insertHtml}</div>`
      : '';
    const belkaSlide = sh.belka
      ? `<div class="belka-slot" id="bslot${i}" style="opacity:${i === 0 ? 1 : 0}">${renderBelkaHtml(sh.belka, esc)}</div>`
      : '';
    const credSlide = sh.credit
      ? `<div class="credit-slot" id="cslot${i}" style="opacity:${i === 0 ? 1 : 0}"><span>${esc(sh.credit)}</span><span>STRANIERI.COM.PL</span></div>`
      : '';
    return {
      shotDiv: `<div class="shot" id="shot${i}" style="opacity:${i === 0 ? 1 : 0}">${mediaHtml}${insHtml}</div>`,
      belkaSlide,
      credSlide
    };
  });

  const subsHtml = subs.map((s, i) =>
    `<div class="sub-line" id="sub${i}" style="opacity:0">${s.html}</div>`
  ).join('');

  const outroHtml = O && !O.bezPlanszy ? `
  <div id="outro">
    <div class="outro-q">${esc(O.pytanie || '')}</div>
    <div class="outro-bar"></div>
    <div class="outro-brand">STRANIERI<span>.COM.PL</span></div>
    ${O.pod ? `<div class="outro-pod">${esc(O.pod)}</div>` : ''}
    ${O.pokazSociale ? `<div class="sociale">${SOC.html(socLista, esc)}</div>` : ''}
  </div>` : '';

  const shotsAnim = shots.map((sh, i) => {
    const t0 = r2(Math.max(0, +sh.t || 0));
    const durSh = r2(Math.max(1.5, +sh.dur || 5));
    const z1 = sh.zoomFrom || 1.04, z2 = sh.zoomTo || 1.13, px = sh.panX || 0;
    const lines = [];
    if (i > 0) {
      lines.push(`tl.set('#shot${i - 1}', { opacity: 0 }, ${t0});`);
      lines.push(`tl.set('#shot${i}', { opacity: 1 }, ${t0});`);
      if (sh.belka && shots.some(x => x.belka)) {
        lines.push(`tl.set('.belka-slot', { opacity: 0 }, ${t0});`);
        lines.push(`tl.set('#bslot${i}', { opacity: 1 }, ${t0});`);
      }
      if (sh.credit && shots.some(x => x.credit)) {
        lines.push(`tl.set('.credit-slot', { opacity: 0 }, ${t0});`);
        lines.push(`tl.set('#cslot${i}', { opacity: 1 }, ${t0});`);
      }
    }
    if (sh.img) {
      lines.push(`tl.fromTo('#shot${i} .shot-media', { scale: ${z1}, x: 0 }, { scale: ${z2}, x: ${px}, duration: ${durSh}, ease: 'none' }, ${t0});`);
    }
    if (sh.insertHtml) {
      lines.push(`tl.fromTo('#shot${i} .doc-insert', { opacity: 0, y: 24 }, Object.assign({ opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }, IR), ${r2(t0 + 0.08)});`);
    }
    return lines.join('\n');
  }).join('\n');

  const subsAnim = subs.map((s, i) => {
    const t0 = r2(Math.max(0, +s.t || 0));
    const tEnd = s.end != null ? r2(+s.end)
      : (subs[i + 1] ? r2(+subs[i + 1].t) : (O && !O.bezPlanszy ? r2(O.start - 0.15) : DUR));
    return `tl.fromTo('#sub${i}', { opacity: 0, y: 14 }, Object.assign({ opacity: 1, y: 0, duration: 0.18, ease: 'power2.out' }, IR), ${t0});
tl.set('#sub${i}', { opacity: 0 }, ${Math.max(r2(t0 + 0.25), tEnd)});`;
  }).join('\n');

  const gsapOutro = O && !O.bezPlanszy ? `
tl.to('#stage, #shotsLayer, #subBox, #belka, #zrodlo', { opacity: 0, duration: 0.26 }, ${r2(O.start - 0.22)});
tl.fromTo('#outro', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }, ${r2(O.start)});` : '';

  const maDynamicBelka = shots.some(x => x.belka);
  const maDynamicCred = shots.some(x => x.credit);

  const js = `
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const IR = { immediateRender: false };
tl.to('#progFill', { width: '100%', duration: ${DUR}, ease: 'none' }, 0);
${shots.length ? '' : `tl.fromTo('#swiat', { scale: 1 }, { scale: 1.048, duration: ${DUR}, ease: 'none', transformOrigin: '50% 45%' }, 0);`}
${shotsAnim}
${subsAnim}
${o.gsapInit || ''}
${gsapOutro}
window.__timelines["main"] = tl;
tl.seek(0);`;

  return `<!doctype html>
<html lang="pl" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-ext-800-normal.woff2);font-weight:800;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SC;src:url(assets/sofia-sans-condensed-latin-800-normal.woff2);font-weight:800;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-ext-wght-normal.woff2);font-weight:100 900;unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:SS;src:url(assets/sofia-sans-latin-wght-normal.woff2);font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F,U+2032}
:root{--ground:#04060D;--ink:#F3F5F8;--akcent:${N.akcent};--czerwien:#E11D34;--blekit:#9FB3DA;--sky:#60A5FA}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:var(--ground)}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:SS;color:var(--ink)}
#swiat{position:absolute;inset:0}
#tloGrad{position:absolute;inset:0;background:${N.grad}}
#tloImg{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;opacity:.22;mix-blend-mode:screen}
#broll{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;opacity:.82;filter:${N.filter}}
#aura{position:absolute;left:50%;top:40%;width:920px;height:920px;margin:-460px 0 0 -460px;border-radius:50%;background:radial-gradient(circle,${N.aura} 0%,rgba(0,0,0,0) 70%);opacity:.34}
${o.powrot ? '#pasekPl{position:absolute;left:0;right:0;top:0;height:12px;background:linear-gradient(90deg,#F3F5F8 50%,#E11D34 50%);z-index:45}' : ''}

/* WARSTWA 85%: PEŁNOEKRANOWE KADRY Z GRADINGIEM KINOWYM */
#shotsLayer{position:absolute;inset:0;z-index:5;overflow:hidden}
.shot{position:absolute;inset:0;overflow:hidden}
.shot-media{position:absolute;inset:-5%;width:110%;height:110%;object-fit:cover;filter:${N.filter};will-change:transform}
#zaslona{position:absolute;inset:0;z-index:10;pointer-events:none;background:
  linear-gradient(180deg,rgba(4,7,16,.76) 0%,rgba(4,7,16,.12) 22%,rgba(4,7,16,.08) 52%,rgba(4,7,16,.72) 76%,rgba(4,7,16,.95) 100%),
  radial-gradient(ellipse at center,transparent 48%,rgba(2,4,10,.56) 100%)}
#mapaw{position:absolute;left:${mx}px;top:${my}px;opacity:0;z-index:8;-webkit-mask-image:radial-gradient(ellipse 58% 48% at ${r2(sx)}px ${r2(sy)}px,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 58% 48% at ${r2(sx)}px ${r2(sy)}px,#000 55%,transparent 100%)}

/* GÓRNA SYGNATURA (CZYSTA TYPOGRAFIA CANAL+ / EDITORIAL) */
#progTrack{position:absolute;left:54px;right:54px;top:38px;height:6px;border-radius:999px;background:rgba(255,255,255,.22);overflow:hidden;z-index:35}
#progFill{height:100%;width:0%;background:#fff}
#naglowek{position:absolute;left:54px;right:54px;top:64px;display:flex;align-items:center;justify-content:space-between;z-index:35}
#naglowek .sig-left{display:flex;align-items:center;gap:22px}
#naglowek img.znak{height:52px;width:auto;filter:drop-shadow(0 4px 12px rgba(0,0,0,.7))}
#naglowek .znakTxt{font-family:SC;font-weight:800;font-size:48px;letter-spacing:.14em;color:#fff;text-shadow:0 4px 14px rgba(0,0,0,.75)}
#naglowek .sep{width:4px;height:36px;background:rgba(255,255,255,.32)}
#temat{font:800 26px SS;letter-spacing:.14em;text-transform:uppercase;color:var(--akcent);text-shadow:0 3px 12px rgba(0,0,0,.85)}
#livePill{display:inline-flex;align-items:center;gap:12px;padding:8px 20px;border-radius:10px;background:#E11D34;font:800 24px SS;letter-spacing:.1em;color:#fff}
#livePill i{width:14px;height:14px;border-radius:50%;background:#fff;display:block}

/* WARSTWA KONTEKSTOWYCH WKŁADÓW DOKUMENTALNYCH */
.doc-insert{position:absolute;left:64px;right:64px;top:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:20}
.press-clipping{width:760px;background:radial-gradient(circle at 20% 20%,rgba(255,252,240,.97),rgba(226,217,198,.96));color:#141414;padding:34px 38px;border-radius:6px;transform:rotate(-2deg);box-shadow:0 34px 80px rgba(0,0,0,.88);text-align:left}
.press-top{display:flex;justify-content:space-between;border-bottom:4px solid #141414;padding-bottom:10px;font:800 22px SS;letter-spacing:.18em;color:#333;text-transform:uppercase}
.press-hl{font-family:Georgia,serif;font-weight:900;font-size:60px;line-height:1.03;margin:20px 0;color:#0a0a0a;letter-spacing:-.02em}
.press-bot{display:flex;justify-content:space-between;align-items:center;border-top:2px solid #888;padding-top:14px;font:800 24px SS;color:#222}
.press-bot b{background:#141414;color:#fff;padding:6px 14px}
.dossier{width:790px;border-left:8px solid #E11D34;background:rgba(4,7,16,.84);backdrop-filter:blur(14px);padding:28px 34px;border-radius:0 18px 18px 0;box-shadow:0 24px 60px rgba(0,0,0,.78);text-align:left}
.dossier-k{font:800 24px SS;letter-spacing:.18em;color:#E11D34;text-transform:uppercase;margin-bottom:16px}
.dossier-r{display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:2px solid rgba(255,255,255,.12);font:800 32px SS;color:#fff}
.dossier-r:last-child{border-bottom:none}
.glass-panel{width:820px;border-radius:26px;background:rgba(6,10,24,.82);backdrop-filter:blur(14px);border:2px solid rgba(255,255,255,.18);padding:28px 34px;box-shadow:0 26px 64px rgba(0,0,0,.7)}
.vs-row{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-top:18px}
.vs-side{display:flex;flex-direction:column;align-items:center;gap:12px;flex:1}
.vs-side img{width:108px;height:108px;object-fit:contain}
.vs-side span{font:800 38px SC;color:#fff;text-transform:uppercase}
.vs-mid{font:800 72px SC;color:var(--akcent)}
.g-rows{width:820px;display:flex;flex-direction:column;gap:14px}
.g-row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px 26px;border-radius:18px;background:rgba(6,10,24,.82);backdrop-filter:blur(12px);border-left:6px solid rgba(255,255,255,.55)}
.g-row.hi{border-left-color:var(--akcent);background:rgba(14,22,48,.88)}
.g-row img{width:56px;height:56px;object-fit:contain;flex:none}
.g-row .gt{font:800 38px SC;color:#fff;text-transform:uppercase;line-height:1}
.g-row .gs{font:700 22px SS;color:var(--blekit);margin-top:4px}
.g-row .gm{font:800 34px SS;color:var(--akcent);white-space:nowrap}
.podium-badge{align-self:flex-start;margin-left:20px;padding:10px 26px;border-radius:18px;background:rgba(4,7,16,.78);border:2px solid rgba(255,255,255,.22);font:800 92px SC;line-height:.95;color:#fff}
.podium-badge.mvp{background:var(--akcent);border-color:var(--akcent);color:#060A18}

#stage{position:absolute;inset:0;z-index:18}
.bd-hak{position:absolute;left:72px;right:72px;top:480px;text-align:center}
.bd-hak .hk-k{font:800 28px SS;letter-spacing:.22em;color:var(--akcent);text-transform:uppercase;margin-bottom:18px}
.bd-hak .hk-t{font-family:SC;font-weight:800;font-size:88px;line-height:.94;text-shadow:0 12px 40px rgba(0,0,0,.86)}
.bd-fakty{position:absolute;left:76px;right:76px;top:370px;display:flex;flex-direction:column;gap:18px}
.bd-fk{padding:22px 28px;border-radius:20px;background:rgba(6,10,24,.84);backdrop-filter:blur(12px);border:2px solid rgba(255,255,255,.16);border-left:8px solid var(--akcent);box-shadow:0 18px 44px rgba(0,0,0,.6)}
.bd-fk i{display:block;font-style:normal;font:800 21px SS;letter-spacing:.18em;color:var(--akcent);text-transform:uppercase;margin-bottom:6px}
.bd-fk b{display:block;font:700 38px/1.18 SS;color:#fff}
.bd-lista{position:absolute;left:74px;right:74px;top:360px;display:flex;flex-direction:column;gap:14px}
.bd-row{display:flex;align-items:center;gap:18px;padding:18px 22px;border-radius:20px;background:rgba(6,10,24,.84);backdrop-filter:blur(12px);border:2px solid rgba(255,255,255,.14)}
.bd-row .r-nr{min-width:94px;text-align:center;font-family:SC;font-weight:800;font-size:44px;color:var(--akcent)}
.bd-row .r-hb{width:58px;height:58px;flex:none;display:flex;align-items:center;justify-content:center}
.bd-row .r-hb img{max-width:56px;max-height:56px;object-fit:contain}
.bd-row .r-hb span{width:50px;height:54px;border-radius:12px 12px 26px 26px;background:#1F2D5A;display:flex;align-items:center;justify-content:center;font:800 24px SC;color:#CBD5E1}
.bd-row .r-tx{flex:1;min-width:0}
.bd-row .r-t1{font-family:SC;font-weight:800;font-size:42px;line-height:1.05;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bd-row .r-t2{font:650 24px SS;color:#9FB3DA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px}
.bd-row .r-bdg{padding:8px 14px;border-radius:12px;background:rgba(255,255,255,.12);font:800 26px SC;color:#fff;white-space:nowrap}

/* NAPISY LEKTORA — 2–4 SŁOWA, WIELKI KONTRAST, BEZ CZARNYCH KLOCKÓW */
#subBox{position:absolute;left:56px;right:56px;bottom:520px;min-height:220px;display:flex;align-items:center;justify-content:center;text-align:center;z-index:26;pointer-events:none}
.sub-line{position:absolute;left:0;right:0;font-family:SC;font-weight:800;font-size:94px;line-height:.95;text-transform:uppercase;letter-spacing:.015em;color:#fff;text-shadow:0 8px 34px rgba(0,0,0,.96),0 3px 10px rgba(0,0,0,.96),0 20px 60px rgba(0,0,0,.8)}
.sub-line .hl{color:var(--akcent)}
.sub-line .red{color:#E11D34}
.sub-line .sky{color:#60A5FA}

/* SZKLANA DOLNA BELKA CANAL+ / ESPN (15% EKRANU, NAD OPISEM IG/TT) */
#belka{position:absolute;left:46px;right:46px;bottom:225px;height:192px;border-radius:26px;background:linear-gradient(90deg,rgba(6,10,24,.90) 0%,rgba(6,10,24,.74) 100%);backdrop-filter:blur(16px);border:2px solid rgba(255,255,255,.16);border-left:10px solid var(--akcent);z-index:28;box-shadow:0 24px 60px rgba(0,0,0,.72);overflow:hidden}
.belka-slot{position:absolute;inset:0;padding:24px 32px;display:flex;align-items:center;gap:24px}
#belka .herby{display:flex;align-items:center;gap:12px;flex:none}
#belka .herby img{width:92px;height:92px;object-fit:contain;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6))}
#belka .herby .tar{width:84px;height:92px;border-radius:16px 16px 42px 42px;background:#1F2D5A;border:2px solid rgba(255,255,255,.24);display:flex;align-items:center;justify-content:center;font:800 32px SC;color:#fff}
#belka .ikona{flex:none;width:96px;height:102px;border-radius:18px 18px 46px 46px;background:linear-gradient(180deg,#1F2D5A,#101936);border:2px solid rgba(255,255,255,.24);display:flex;align-items:center;justify-content:center;font-family:SC;font-weight:800;font-size:34px;color:var(--akcent);text-align:center;line-height:1}
#belka .info{flex:1;min-width:0}
#belka .kat{font:800 22px SS;letter-spacing:.13em;text-transform:uppercase;color:var(--akcent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#belka .tyt{margin-top:4px;font:800 54px/.98 SC;text-transform:uppercase;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#belka .subt{margin-top:6px;font:650 28px/1.15 SS;color:#CBD5E1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#belka .liczba{flex:none;text-align:right;font-family:SC;font-weight:800;font-size:74px;line-height:.88;color:var(--akcent);white-space:nowrap}
#belka .liczba small{display:block;font:700 22px SS;color:#CBD5E1;margin-top:6px}

#zrodlo{position:absolute;left:54px;right:54px;bottom:176px;height:32px;z-index:28;font:700 21px SS;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.5)}
.credit-slot{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between}

/* OUTRO 2–3 SEKUNDY */
#outro{position:absolute;inset:0;z-index:38;background:rgba(4,7,18,.90);backdrop-filter:blur(14px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 96px;text-align:center;opacity:0}
.outro-q{font-family:SC;font-weight:800;font-size:86px;line-height:1.02;text-transform:uppercase;color:#fff}
.outro-bar{width:140px;height:6px;border-radius:3px;background:var(--akcent);margin:44px 0}
.outro-brand{font-family:SC;font-weight:800;font-size:70px;letter-spacing:.14em;color:#fff}
.outro-brand span{color:var(--akcent)}
.outro-pod{margin-top:16px;font:700 28px SS;letter-spacing:.16em;text-transform:uppercase;color:#94A3B8}
#outro .sociale{margin-top:34px;display:flex;flex-direction:column;gap:14px;width:620px}
#outro .soc{display:flex;align-items:center;gap:22px;padding:14px 24px;border-radius:20px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.14);text-align:left}
#outro .soc svg{width:42px;height:42px;flex:none}
#outro .soc .sn{font:600 18px SS;color:var(--blekit);text-transform:uppercase}
#outro .soc .sh{font-family:SC;font-weight:800;font-size:36px;line-height:1}
${o.extraCss || ''}
</style>
</head>
<body>
<div id="root" class="${nastroj === 'afera' ? 'afera' : 'bd-' + nastroj}" data-nastroj="bd-${nastroj}" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920" data-napisy-dol="1350">
  ${o.powrot ? '<div id="pasekPl"></div>' : ''}
  <div id="swiat">
    <div id="tloGrad"></div>
    ${maTloImg ? '<img id="tloImg" src="assets/tlo.png" alt="" />' : ''}
    ${brollHtml}
    <div id="aura"></div>
  </div>
  <div id="shotsLayer">${shotsHtml.map(s => s.shotDiv).join('')}</div>
  ${mapa ? `<div id="mapaw">${mapa.svg}</div>` : ''}
  <div id="zaslona"></div>
  ${LP.audio(fs, DUR)}
  <audio id="dzwiek" src="assets/dzwiek.wav" data-start="0" data-duration="${DUR}" data-track-index="5" data-volume="1"></audio>

  <div id="progTrack"><div id="progFill"></div></div>
  <div id="naglowek">
    <div class="sig-left">
      ${maZnak ? '<img class="znak" src="assets/znak-stranieri-bialy.png" alt="STRANIERI" />' : '<div class="znakTxt">STRANIERI</div>'}
      <span class="sep"></span>
      <div id="temat">${esc(o.temat || 'STRANIERI')}</div>
    </div>
    ${o.live ? '<div id="livePill"><i></i>LIVE</div>' : ''}
  </div>

  <div id="stage">${o.scenyHtml || ''}</div>
  <div id="subBox">${subsHtml}</div>

  <div id="belka">
    ${maDynamicBelka
      ? shotsHtml.map(s => s.belkaSlide).join('')
      : `<div class="belka-slot">${renderBelkaHtml(baseBelka, esc)}</div>`}
  </div>
  <div id="zrodlo">
    ${maDynamicCred
      ? shotsHtml.map(s => s.credSlide).join('')
      : `<div class="credit-slot"><span>${esc(baseCredit)}</span><span>STRANIERI.COM.PL</span></div>`}
  </div>
  ${outroHtml}
</div>
<script>
${js}
</script>
</body>
</html>`;
}

module.exports = { esc, r2, skrot, odm, pobierz, buduj, NASTROJE, znajdzBroll, zrobDzwiek };
