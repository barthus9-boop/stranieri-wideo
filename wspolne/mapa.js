// STRANIERI — mapa do rolek (15.31): Polska → kraj gola. Kontury z assets/mapa.json (Natural Earth 1:110m, domena publiczna).
// 15.36: kraj z krzyżem / godłem (`k.wzor`) — kształt wypełnia prawdziwa flaga (wzór SVG), reszta — pasy.
// Kadr „eu” (Europa), a gdy kraj leży poza nią — „sw” (świat). Zwraca gotowy <svg> i punkty do animacji (GSAP w szablonie).
const fs = require('fs'), path = require('path');
const UK = { ENG: 'GB', SCO: 'GB', WAL: 'GB', NIR: 'GB' };

/** Ramka [x, y, w, h] największego kawałka konturu (ścieżka „M…L…Z” z liczbami bezwzględnymi). */
function ramka(d) {
  let naj = null;
  String(d || '').split('M').filter(Boolean).forEach(cz => {
    const l = (cz.match(/-?\d+(\.\d+)?/g) || []).map(Number); if (l.length < 4) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i + 1 < l.length; i += 2) { x0 = Math.min(x0, l[i]); x1 = Math.max(x1, l[i]); y0 = Math.min(y0, l[i + 1]); y1 = Math.max(y1, l[i + 1]); }
    const r = [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)];
    if (!naj || r[2] * r[3] > naj[2] * naj[3]) naj = r;
  });
  return naj || [0, 0, 1, 1];
}
function mapa(k, plik) {
  let M; try { M = JSON.parse(fs.readFileSync(plik || path.join(__dirname, 'mapa.json'), 'utf8')); } catch (e) { return null; }
  if (!k || !k.kod) return null;
  const kod = k.kod, obszar = UK[kod] || kod;
  const wKadrze = p => p && p[0] > 60 && p[0] < M.w - 60 && p[1] > 60 && p[1] < M.h - 60;
  const kadr = wKadrze(M.srodek.eu[kod]) ? 'eu' : 'sw';
  const cel = M.srodek[kadr][kod], pl = M.srodek[kadr].PL;
  if (!cel || !pl) return null;
  const n = k.barwy.length, stopy = k.barwy.map((c, i) => `<stop offset="${(i / n).toFixed(3)}" stop-color="${c}"/><stop offset="${((i + 1) / n).toFixed(3)}" stop-color="${c}"/>`).join('');
  const grad = k.uklad === 'v' ? 'x1="0" y1="0" x2="1" y2="0"' : 'x1="0" y1="0" x2="0" y2="1"';
  const kraje = Object.entries(M[kadr]).map(([a2, d]) => {
    if (a2 === obszar) return '';
    if (a2 === 'PL') return '';
    return `<path d="${d}"/>`;
  }).join('');
  /* 15.36 — flaga z rysunkiem leży na NAJWIĘKSZEJ części kraju (Norwegia bez Svalbardu, Wielka Brytania bez wysp) */
  const rb = k.wzor && M[kadr][obszar] ? ramka(M[kadr][obszar]) : [0, 0, 1, 1];
  const celPath = M[kadr][obszar] ? `<path id="mapaCel" d="${M[kadr][obszar]}" fill="url(#flagaMapa)" stroke="#fff" stroke-width="3"/>` : '';
  const plPath = M[kadr].PL ? `<path id="mapaPL" d="${M[kadr].PL}" fill="#fff" stroke="#E11D34" stroke-width="3"/>` : '';
  /* łuk lotu: z Polski do celu, wybrzuszony w górę */
  const dx = cel[0] - pl[0], dy = cel[1] - pl[1], dl = Math.hypot(dx, dy) || 1;
  const ux = -dy / dl, uy = dx / dl, wyb = Math.min(260, Math.max(90, dl * 0.45)) * (uy > 0 ? -1 : 1);
  const ctrl = [Math.round((pl[0] + cel[0]) / 2 + ux * wyb), Math.round((pl[1] + cel[1]) / 2 + uy * wyb)];
  const luk = `M${pl[0]} ${pl[1]} Q${ctrl[0]} ${ctrl[1]} ${cel[0]} ${cel[1]}`;
  const dlLuku = Math.round(dl * 1.25 + Math.abs(wyb) * 0.6);
  const svg = `<svg id="mapa" viewBox="0 0 ${M.w} ${M.h}" width="${M.w}" height="${M.h}" xmlns="http://www.w3.org/2000/svg">
<defs>${k.wzor ? `<pattern id="flagaMapa" patternUnits="userSpaceOnUse" x="${rb[0]}" y="${rb[1]}" width="${rb[2]}" height="${rb[3]}" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice">${k.wzor}</pattern>` : `<linearGradient id="flagaMapa" ${grad}>${stopy}</linearGradient>`}
<radialGradient id="poswiata"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<g id="mapaG"><g id="mapaTlo" fill="#18264A" stroke="#2C3F72" stroke-width="1.5" stroke-linejoin="round">${kraje}</g>${plPath}${celPath}
<path id="lot" d="${luk}" fill="none" stroke="#F2C14E" stroke-width="7" stroke-linecap="round" stroke-dasharray="${dlLuku}" stroke-dashoffset="${dlLuku}"/>
<circle id="plKropka" cx="${pl[0]}" cy="${pl[1]}" r="11" fill="#E11D34" stroke="#fff" stroke-width="4"/>
<circle id="fala" cx="${cel[0]}" cy="${cel[1]}" r="40" fill="none" stroke="#F2C14E" stroke-width="5" opacity="0"/>
<g id="pin" transform="translate(${cel[0]} ${cel[1]})"><g id="pinIn"><circle r="70" fill="url(#poswiata)"/><path d="M0 0 C-10 -22 -34 -40 -34 -66 A34 34 0 1 1 34 -66 C34 -40 10 -22 0 0 Z" fill="#E11D34" stroke="#fff" stroke-width="5"/><circle cy="-66" r="13" fill="#fff"/></g></g>
</g></svg>`;
  return { svg, kadr, cel, pl, dlLuku, w: M.w, h: M.h };
}
module.exports = { mapa, /* 15.36 */ ramka };
