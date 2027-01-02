// STRANIERI — wspólny silnik rolek B + D (17.57): jeden spójny styl dla wszystkich formatów w `wideo/`.
// 85% pełnoekranowego obrazu (wideo B-roll z `assets/tla/*.mp4` jeśli wgrane, inaczej płynne tło redakcyjne),
// cienki pasek postępu i znak STRANIERI u góry, napisy 2–5 słów, mała belka newsowa na dole + źródło.
// Nastroje: 'zloto' (#F2C14E), 'blekit' (#38BDF8), 'szmaragd' (#34D399), 'afera' (B&W + #E11D34), 'powrot' (biało-czerwony).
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
  zloto: { akcent: '#F2C14E', grad: 'radial-gradient(90% 55% at 50% 40%, #1B275A 0%, #0B1233 58%, #060A18 100%)', aura: 'rgba(242,193,78,.45)', bw: false },
  blekit: { akcent: '#38BDF8', grad: 'radial-gradient(90% 55% at 50% 40%, #0E294B 0%, #081830 58%, #050B18 100%)', aura: 'rgba(56,189,248,.45)', bw: false },
  szmaragd: { akcent: '#34D399', grad: 'radial-gradient(90% 55% at 50% 40%, #0C322A 0%, #071D1B 58%, #050D12 100%)', aura: 'rgba(52,211,153,.42)', bw: false },
  afera: { akcent: '#E11D34', grad: 'radial-gradient(90% 55% at 50% 40%, #262629 0%, #101114 60%, #050507 100%)', aura: 'rgba(225,29,52,.55)', bw: true },
  powrot: { akcent: '#E11D34', grad: 'radial-gradient(90% 55% at 50% 40%, #2A1328 0%, #0E132B 58%, #060A18 100%)', aura: 'rgba(225,29,52,.48)', bw: false }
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

/**
 * Buduje kompletny `index.html` w stylu B + D (HyperFrames + GSAP).
 * o: {
 *   dur, nastroj, temat, petla, powrot,
 *   brollPreferowane?: string[],
 *   kraj?: string,
 *   scenyHtml: string,
 *   gsapInit: string (dodatkowe linie GSAP przed window.__timelines["main"] = tl),
 *   belka: { herbyHtml?, ikona?, kat, tyt, liczba, pod },
 *   zrodlo?: string,
 *   outro?: { start, tag?, pytanie, pod?, sociale?, bezPlanszy?: boolean },
 *   extraCss?: string,
 *   akcentyDzwieku?: number[] | {t,f,amp,dl}[]
 * }
 */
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

  const B = o.belka || {};
  const herbyLubIkona = B.herbyHtml
    ? `<div class="herby">${B.herbyHtml}</div>`
    : `<div class="ikona">${esc(B.ikona || 'STR')}</div>`;

  const O = o.outro || null;
  const socLista = (O && Array.isArray(O.sociale) && O.sociale.length ? O.sociale : SOC.DOMYSLNE).slice();
  const outroHtml = O && !O.bezPlanszy ? `
  <div id="outro">
    <div class="pytBox">
      <div class="pytTag">${esc(O.tag || 'NAPISZ W KOMENTARZU')}</div>
      <div class="pytTxt">${esc(O.pytanie || '')}</div>
      ${O.pod ? `<div class="pytPod">${esc(O.pod)}</div>` : ''}
    </div>
    <div class="obs">OBSERWUJ CODZIENNIE</div>
    <div class="sociale">${SOC.html(socLista, esc)}</div>
    <div class="adres">stranieri.com.pl</div>
  </div>` : '';

  const gsapOutro = O && !O.bezPlanszy ? `
tl.to('#stage, #belka, #zrodlo', { opacity: 0, duration: 0.28 }, ${r2(O.start - 0.25)});
tl.fromTo('#outro', { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, ${r2(O.start)});` : '';

  const js = `
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const IR = { immediateRender: false };
tl.to('#progFill', { width: '100%', duration: ${DUR}, ease: 'none' }, 0);
tl.fromTo('#swiat', { scale: 1 }, { scale: 1.048, duration: ${DUR}, ease: 'none', transformOrigin: '50% 45%' }, 0);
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
:root{--ground:#060A18;--ink:#F3F5F8;--akcent:${N.akcent};--czerwien:#E11D34;--blekit:#9FB3DA}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:var(--ground)}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:SS;color:var(--ink)}
#swiat{position:absolute;inset:0}
#tloGrad{position:absolute;inset:0;background:${N.grad}}
#tloImg{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;opacity:.2;mix-blend-mode:screen}
#broll{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;opacity:.74${N.bw ? ';filter:grayscale(1) contrast(1.22)' : ''}}
#zaslona{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,10,24,.78) 0%,rgba(6,10,24,.14) 26%,rgba(6,10,24,.18) 60%,rgba(6,10,24,.94) 86%,rgba(6,10,24,.98) 100%)}
#aura{position:absolute;left:50%;top:42%;width:920px;height:920px;margin:-460px 0 0 -460px;border-radius:50%;background:radial-gradient(circle,${N.aura} 0%,rgba(0,0,0,0) 70%);opacity:.34}
${o.powrot ? '#pasekPl{position:absolute;left:0;right:0;top:0;height:12px;background:linear-gradient(90deg,#F3F5F8 50%,#E11D34 50%);z-index:40}' : ''}
#mapaw{position:absolute;left:${mx}px;top:${my}px;opacity:0;-webkit-mask-image:radial-gradient(ellipse 58% 48% at ${r2(sx)}px ${r2(sy)}px,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 58% 48% at ${r2(sx)}px ${r2(sy)}px,#000 55%,transparent 100%)}

#progTrack{position:absolute;left:84px;right:84px;top:154px;height:6px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden;z-index:30}
#progFill{height:100%;width:0%;background:var(--akcent)}
#naglowek{position:absolute;left:84px;right:84px;top:184px;display:flex;align-items:center;justify-content:space-between;z-index:30}
#naglowek img.znak{height:66px;width:auto}
#naglowek .znakTxt{font-family:SC;font-weight:800;font-size:42px;letter-spacing:.08em;color:#fff}
#temat{padding:10px 22px;border-radius:999px;background:rgba(6,10,24,.72);border:2px solid rgba(255,255,255,.22);font:800 23px SS;letter-spacing:.14em;text-transform:uppercase;color:var(--akcent)}

#stage{position:absolute;inset:0;z-index:16}
.bd-hak{position:absolute;left:84px;right:84px;top:490px;text-align:center}
.bd-hak .hk-k{font:800 28px SS;letter-spacing:.24em;color:var(--akcent);text-transform:uppercase;margin-bottom:20px}
.bd-hak .hk-t{font-family:SC;font-weight:800;font-size:84px;line-height:.95;letter-spacing:-.01em;text-shadow:0 12px 38px rgba(0,0,0,.78)}

/* Portret w bezpiecznym kadrze — twarz poniżej nagłówka, bez cienia na oczach */
.bd-portret{position:absolute;left:140px;right:140px;top:355px;height:680px;border-radius:34px;overflow:hidden;border:3px solid rgba(255,255,255,.22);background:rgba(10,16,38,.88);box-shadow:0 28px 64px rgba(0,0,0,.6)}
.bd-portret img.foto{width:100%;height:100%;object-fit:cover;object-position:50% 20%${N.bw ? ';filter:grayscale(1) contrast(1.18)' : ''}}
.bd-portret .scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,10,24,0) 48%,rgba(6,10,24,.9) 100%)}
.bd-portret .os-pod{position:absolute;left:28px;right:28px;bottom:24px;display:flex;align-items:flex-end;justify-content:space-between;gap:14px}
.bd-portret .os-naz{font-family:SC;font-weight:800;font-size:66px;line-height:.92;color:#fff}
.bd-portret .os-klub{font:700 28px SS;color:var(--akcent);margin-top:6px}
.bd-portret .os-nr{padding:8px 18px;border-radius:14px;background:var(--akcent);color:#060A18;font-family:SC;font-weight:800;font-size:44px;line-height:1}

.bd-fakty{position:absolute;left:84px;right:84px;top:400px;display:flex;flex-direction:column;gap:20px}
.bd-fk{padding:24px 30px;border-radius:24px;background:rgba(8,13,30,.9);border:2px solid rgba(255,255,255,.16);border-left:8px solid var(--akcent);box-shadow:0 18px 40px rgba(0,0,0,.5)}
.bd-fk i{display:block;font-style:normal;font:800 21px SS;letter-spacing:.18em;color:var(--akcent);text-transform:uppercase;margin-bottom:6px}
.bd-fk b{display:block;font:700 38px/1.2 SS;color:#fff}

.bd-lista{position:absolute;left:78px;right:78px;top:370px;display:flex;flex-direction:column;gap:16px}
.bd-row{display:flex;align-items:center;gap:18px;padding:18px 22px;border-radius:22px;background:rgba(8,13,30,.9);border:2px solid rgba(255,255,255,.14)}
.bd-row.hl{border-color:var(--akcent);background:rgba(16,25,52,.94)}
.bd-row .r-nr{min-width:86px;text-align:center;font-family:SC;font-weight:800;font-size:46px;line-height:1;color:var(--akcent)}
.bd-row .r-hb{width:58px;height:58px;flex:none;display:flex;align-items:center;justify-content:center}
.bd-row .r-hb img{max-width:56px;max-height:56px;object-fit:contain}
.bd-row .r-hb span{width:50px;height:54px;border-radius:12px 12px 26px 26px;background:#1F2D5A;display:flex;align-items:center;justify-content:center;font:800 24px SC;color:#CBD5E1}
.bd-row .r-tx{flex:1;min-width:0}
.bd-row .r-t1{font-family:SC;font-weight:800;font-size:42px;line-height:1.05;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bd-row .r-t2{font:650 24px SS;color:#9FB3DA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px}
.bd-row .r-bdg{padding:8px 14px;border-radius:12px;background:rgba(255,255,255,.1);font:800 26px SC;color:#fff;white-space:nowrap}

#belka{position:absolute;left:72px;right:72px;bottom:146px;padding:22px 26px;border-radius:24px;background:rgba(9,14,30,.92);border:2px solid rgba(255,255,255,.18);border-top:6px solid var(--akcent);display:flex;align-items:center;gap:20px;z-index:25;box-shadow:0 20px 50px rgba(0,0,0,.6)}
#belka .herby{display:flex;align-items:center;gap:10px;flex:none}
#belka .herby img{width:68px;height:68px;object-fit:contain}
#belka .herby .tar{width:62px;height:68px;border-radius:12px 12px 32px 32px;background:#1F2D5A;border:2px solid rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;font:800 28px SC;color:#fff}
#belka .ikona{flex:none;width:82px;height:88px;border-radius:16px 16px 42px 42px;background:linear-gradient(180deg,#1F2D5A,#101936);border:2px solid rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;font-family:SC;font-weight:800;font-size:32px;color:var(--akcent);text-align:center;line-height:1}
#belka .info{flex:1;min-width:0}
#belka .kat{font:800 21px SS;letter-spacing:.1em;text-transform:uppercase;color:var(--blekit);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#belka .tyt{margin-top:4px;font:800 32px/1.15 SS;color:#fff;word-break:break-word}
#belka .liczba{flex:none;text-align:right;font-family:SC;font-weight:800;font-size:62px;line-height:.9;color:var(--akcent);white-space:nowrap}
#belka .liczba small{display:block;font:700 20px SS;color:#CBD5E1;margin-top:4px}
#zrodlo{position:absolute;left:72px;right:72px;bottom:98px;text-align:center;font:600 21px SS;color:rgba(226,232,240,.72);z-index:25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

#outro{position:absolute;left:84px;right:84px;top:300px;text-align:center;z-index:28;opacity:0}
#outro .pytBox{padding:32px 28px;border-radius:28px;background:rgba(8,13,30,.92);border:3px solid var(--akcent);margin-bottom:34px}
#outro .pytTag{font:800 23px SS;letter-spacing:.22em;color:var(--akcent);text-transform:uppercase;margin-bottom:12px}
#outro .pytTxt{font-family:SC;font-weight:800;font-size:66px;line-height:.98;color:#fff}
#outro .pytPod{margin-top:12px;font:700 28px SS;color:#CBD5E1}
#outro .obs{font:800 24px SS;letter-spacing:.26em;color:var(--blekit);margin-bottom:20px}
#outro .sociale{margin:0 auto;display:flex;flex-direction:column;gap:14px;width:640px}
#outro .soc{display:flex;align-items:center;gap:22px;padding:14px 26px;border-radius:22px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.14);text-align:left}
#outro .soc svg{width:46px;height:46px;flex:none}
#outro .soc .sn{font:600 20px SS;color:var(--blekit);letter-spacing:.08em;text-transform:uppercase}
#outro .soc .sh{font-family:SC;font-weight:800;font-size:40px;line-height:1}
#outro .adres{margin-top:26px;font-family:SC;font-weight:800;font-size:56px;color:var(--akcent)}
${o.extraCss || ''}
</style>
</head>
<body>
<div id="root" class="bd-${nastroj}" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920" data-napisy-dol="1350">
  ${o.powrot ? '<div id="pasekPl"></div>' : ''}
  <div id="swiat">
    <div id="tloGrad"></div>
    ${maTloImg ? '<img id="tloImg" src="assets/tlo.png" alt="" />' : ''}
    ${brollHtml}
    <div id="aura"></div>
    ${mapa ? `<div id="mapaw">${mapa.svg}</div>` : ''}
  </div>
  <div id="zaslona"></div>
  ${LP.audio(fs, DUR)}
  <audio id="dzwiek" src="assets/dzwiek.wav" data-start="0" data-duration="${DUR}" data-track-index="5" data-volume="1"></audio>

  <div id="progTrack"><div id="progFill"></div></div>
  <div id="naglowek">
    ${maZnak ? '<img class="znak" src="assets/znak-stranieri-bialy.png" alt="STRANIERI" />' : '<div class="znakTxt">STRANIERI</div>'}
    <div id="temat">${esc(o.temat || 'STRANIERI')}</div>
  </div>

  <div id="stage">${o.scenyHtml || ''}</div>

  <div id="belka">
    ${herbyLubIkona}
    <div class="info">
      <div class="kat">${esc(B.kat || '')}</div>
      <div class="tyt">${esc(B.tyt || '')}</div>
    </div>
    <div class="liczba">${esc(B.liczba || '')}<small>${esc(B.pod || '')}</small></div>
  </div>
  <div id="zrodlo">${esc(o.zrodlo || 'stranieri.com.pl')}</div>
  ${outroHtml}
</div>
<script>
${js}
</script>
</body>
</html>`;
}

module.exports = { esc, r2, skrot, odm, pobierz, buduj, NASTROJE, znajdzBroll, zrobDzwiek };
