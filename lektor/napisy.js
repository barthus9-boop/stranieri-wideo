// STRANIERI — napisy pod lektora (15.85; decyzja bartka 6 XII „Gemini + dopisek AI + napisy”).
// Wstawia do index.html (HyperFrames) grupy napisów: każde zdanie lektora dzielone na kawałki do 5 słów / 26 znaków,
// czas zdania rozłożony po liczbie znaków. Jeden kawałek na ekranie naraz; dolna krawędź napisu na y = data-napisy-dol
// z #root (domyślnie 1240 — strefa bezpieczna 9:16 Reels i TikToka). Bez animacji: kawałek to `.clip` (widoczny w swoim oknie).
// Użycie: node napisy.js index.html napisy.json [slowa]
// 16.23 — tryb „slowa” (rolki bez lektora): w kawałku podświetlone bieżące słowo (złoto) — każde słowo to osobny `.clip`
// z całym kawałkiem, więc bez animacji i bez zegara (render HyperFrames jest klatka po klatce, deterministyczny).
const fs = require('fs');
const [, , plikHtml, plikNapisow, tryb] = process.argv;
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MAX_SLOW = 5, MAX_ZNAKOW = 26;

/** Zdanie → kawałki (po słowach; nie urywamy po przyimku jednoliterowym). */
function kawalki(tekst) {
  const slowa = String(tekst || '').trim().split(/\s+/).filter(Boolean), out = [];
  let cur = [];
  slowa.forEach(w => {
    const dl = cur.concat([w]).join(' ').length;
    if (cur.length && (cur.length >= MAX_SLOW || dl > MAX_ZNAKOW) && !/^[wzioauW]$/.test(cur[cur.length - 1]) && !/^[A-ZĄĆĘŁŃÓŚŹŻ][a-z]?\.$/.test(cur[cur.length - 1])) { out.push(cur.join(' ')); cur = []; }
    cur.push(w);
    const zd = cur.join(' ');
    if (/[!?…]$|[^\d]\.$/.test(w) && !/^[A-ZĄĆĘŁŃÓŚŹŻ][a-z]?\.$/.test(w) && cur.length >= 2) {   /* 16.78 — inicjał („R. Fernandes”) to nie koniec zdania */  out.push(zd); cur = []; }        /* koniec zdania (nie „1.” w „To 1. asysta”) */
    else if ((/[,;:]$/.test(w) || w === '→') && zd.length >= 12) { out.push(zd); cur = []; }            /* przecinek — dobre miejsce na podział */
  });
  if (cur.length) out.push(cur.join(' '));
  return out;
}
/** Napisy (od, do, tekst) → grupy z czasem: [{ od, dl, tekst }]. */
function grupy(napisy, dlugosc) {
  const g = [];
  (napisy || []).forEach(n => {
    const od = Math.max(0.15, +n.od || 0), doo = Math.min(+n.do || od + 1, dlugosc || 999);
    if (!(doo > od + 0.2)) return;
    const k = kawalki(n.tekst), suma = k.reduce((s, x) => s + x.length, 0) || 1;
    let t = od;
    k.forEach((x, i) => { const dl = i === k.length - 1 ? doo - t : (doo - od) * x.length / suma; g.push({ od: +t.toFixed(2), dl: +Math.max(0.25, dl).toFixed(2), tekst: x }); t += dl; });
  });
  /* bez nakładania: każda grupa kończy się najpóźniej tam, gdzie zaczyna następna */
  g.forEach((x, i) => { const nast = g[i + 1]; if (nast && x.od + x.dl > nast.od) x.dl = +Math.max(0.2, nast.od - x.od).toFixed(2); });
  return g;
}
/** 16.23 — kawałek → plasterki słowo po słowie (czas po liczbie znaków słowa): [{ od, dl, tekst, i }] */
function slowa(g) {
  const out = [];
  g.forEach(x => {
    const w = String(x.tekst).split(/\s+/).filter(Boolean);
    const suma = w.reduce((s, y) => s + y.length + 1, 0) || 1;
    let t = x.od;
    w.forEach((y, i) => { const dl = i === w.length - 1 ? x.od + x.dl - t : x.dl * (y.length + 1) / suma; out.push({ od: +t.toFixed(2), dl: +Math.max(0.12, dl).toFixed(2), tekst: x.tekst, i: i }); t += dl; });
  });
  out.forEach((x, i) => { const nast = out[i + 1]; if (nast && x.od + x.dl > nast.od) x.dl = +Math.max(0.1, nast.od - x.od).toFixed(2); });
  return out;
}
function wstaw(html, napisy, opcje) {
  opcje = opcje || {};
  const m = /<div id="root"[^>]*>/.exec(html);
  if (!m) throw new Error('brak #root');
  const dl = +((/data-duration="([\d.]+)"/.exec(m[0]) || [])[1] || 0);
  const dol = +((/data-napisy-dol="(\d+)"/.exec(m[0]) || [])[1] || 1240);
  const g = grupy(napisy, dl);
  if (!g.length) return html;
  const css = '<style id="napisy-styl">#napisy{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:60;pointer-events:none}' +
    '#napisy .napis{position:absolute;left:0;width:1080px;top:' + (dol - 160) + 'px;height:160px;display:flex;align-items:flex-end;justify-content:center;text-align:center;overflow:visible}' +
    '#napisy .napis span{display:inline-block;max-width:860px;padding:14px 26px 16px;border-radius:18px;background:rgba(6,10,22,.74);color:#fff;font:800 54px/1.12 SS, "Barlow Condensed", system-ui, sans-serif;letter-spacing:.005em;box-shadow:0 6px 24px rgba(0,0,0,.35)}' +
    '#napisy .napis b.teraz{color:#F2C14E;font-weight:900}</style>';
  const zSlowami = opcje.slowa ? slowa(g) : null;
  const host = '<div id="napisy" data-track-kind="captions">' + (zSlowami
    ? zSlowami.map((x, i) => '<div class="clip napis" id="napis' + i + '" data-start="' + x.od + '" data-duration="' + x.dl + '" data-track-index="20"><span>' +
        String(x.tekst).split(/\s+/).filter(Boolean).map((y, k) => k === x.i ? '<b class="teraz">' + esc(y) + '</b>' : esc(y)).join(' ') + '</span></div>').join('')
    : g.map((x, i) => '<div class="clip napis" id="napis' + i + '" data-start="' + x.od + '" data-duration="' + x.dl + '" data-track-index="20"><span>' + esc(x.tekst) + '</span></div>').join('')) + '</div>';
  let h = html.replace(m[0], m[0] + host);
  h = /<\/head>/i.test(h) ? h.replace(/<\/head>/i, css + '</head>') : css + h;
  return h;
}
module.exports = { kawalki, grupy, wstaw, slowa };
if (require.main === module) {
  let n = []; try { n = JSON.parse(fs.readFileSync(plikNapisow, 'utf8')); } catch (e) { console.log('napisy: brak pliku — bez napisów'); process.exit(0); }
  const h = wstaw(fs.readFileSync(plikHtml, 'utf8'), n, { slowa: tryb === 'slowa' });
  fs.writeFileSync(plikHtml, h);
  console.log('napisy: ' + grupy(n, 999).length + ' kawałków');
}
