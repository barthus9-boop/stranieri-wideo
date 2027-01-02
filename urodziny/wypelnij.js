// STRANIERI — wypełnia szablon „Urodziny dnia” (animowana Story, 16.34) danymi z serwera → index.html projektu HyperFrames.
// Herby pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie) do assets/; bez herbu — tarcza ze skrótem klubu.
// Konfetti i serpentyny: generator z ziarnem (dzień + nazwiska) — ta sama data daje tę samą animację, render deterministyczny.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').urodzinyBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
const LP = require('../wspolne/lektorpl.js');
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LATA = n => { const j = n % 10, d = n % 100; return n === 1 ? 'ROK' : (j >= 2 && j <= 4 && !(d >= 12 && d <= 14)) ? 'LATA' : 'LAT'; };
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb)\/[A-Za-z0-9._%?=&-]+$/;
function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) { const c = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; try { fs.copyFileSync(adres, c); return ok(c); } catch (e) { return ok(''); } }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        const c = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(c, b); ok(c); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const skrot = n => String(n || '').replace(/\b(FC|SC|AC|CF|SK|FK|BK|IF|SV|VfL|VfB|TSV|KS|AS|US|CD|UD|RC|SL|AFC|1\.)\b/g, '').replace(/\bU-?\d{2}\b/g, '').trim()
  .split(/\s+/).filter(Boolean).slice(0, 3).map(x => x[0]).join('').toUpperCase() || '?';
/* generator z ziarnem (mulberry32) */
function ziarno(t) { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function los(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const KOLORY = ['#F2C14E', '#F7D57A', '#E11D34', '#FFFFFF', '#9FB3DA', '#3E7BFA', '#E11D34', '#F2C14E'];

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const osoby = (D.osoby || []).filter(o => o && o.nazwa).slice(0, 3);
  if (!osoby.length) { console.error('brak solenizantów'); process.exit(1); }
  const herby = await Promise.all(osoby.map((o, i) => pobierz(o.herb, 'assets/herb-' + i + '.png')));
  /* oś czasu: pierwsza scena 4,4 s, kolejne po 3,6 s, plansza końcowa 1,6 s */
  const P1 = 4.4, PN = 3.6, OUT = 1.6;
  const czasy = osoby.map((o, i) => ({ od: i ? +(P1 + (i - 1) * PN).toFixed(2) : 0, dl: i ? PN : P1, wiek: +o.wiek || 0, wyjscie: true, licznik: osoby.length > 1 }));
  const OUTRO_OD = +(P1 + (osoby.length - 1) * PN).toFixed(2), DUR = +(OUTRO_OD + OUT).toFixed(2);
  const sceny = osoby.map((o, i) => {
    const naz = String(o.nazwa).trim(), w = +o.wiek || 0;
    const rozmiar = Math.max(84, Math.min(150, Math.floor(1900 / Math.max(8, naz.length))));
    const herb = herby[i] ? `<img src="${herby[i]}" alt="" />` : `<div class="tarcza">${esc(skrot(o.klub))}</div>`;
    const klub = [o.klub, o.liga].filter(Boolean).map(esc).join(' · ');
    return `<div id="s${i}" class="clip scena-os" style="z-index:4" data-start="${czasy[i].od}" data-duration="${czasy[i].dl}" data-track-index="${7 + i}"><div class="scena">` +
      `<div class="kicker">URODZINY DNIA <span>· ${esc(D.data || '')}</span></div>` +
      `<div class="kolo">${herb}</div>` +
      `<div class="wiek"><div><b>${w}</b> ${LATA(w)}</div></div>` +
      `<div class="nazwa" style="font-size:${rozmiar}px">${esc(naz)}</div>` +
      `<div class="klub">${klub}</div>` +
      `<div class="zyczenia">Wszystkiego<br>najlepszego!</div>` +
      (osoby.length > 1 ? `<div class="licznik">${i + 1} / ${osoby.length}</div>` : '') +
      `</div></div>`;
  }).join('\n  ');
  /* salwy: na każdą scenę konfetti z obu dolnych rogów + serpentyny; druga, mniejsza salwa z góry przy życzeniach */
  const R = los(ziarno((D.data || '') + osoby.map(o => o.nazwa).join('|')));
  const salwy = czasy.map((c, si) => {
    const t0 = +(c.od + 0.12).toFixed(2), kaw = [];
    for (let k = 0; k < 64; k++) {
      const lewy = k % 2 === 0, x0 = lewy ? -10 : 1090, y0 = 1700, t = +(t0 + R() * 0.25).toFixed(3);
      const x1 = (lewy ? 1 : -1) * (180 + R() * 620), y1 = -(900 + R() * 650), x2 = x1 + (lewy ? 1 : -1) * (60 + R() * 220), y2 = y1 + 1100 + R() * 700;
      const kol = KOLORY[Math.floor(R() * KOLORY.length)], ksz = R(), w = 14 + R() * 18, h = ksz < 0.6 ? w * (1.6 + R()) : w;
      const styl = `left:${x0}px;top:${y0}px;width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;background:${kol};border-radius:${ksz < 0.6 ? '3px' : ksz < 0.85 ? '50%' : '2px'}`;
      kaw.push(`<div class="kf" style="${styl}" data-t="${t}" data-w="${(0.6 + R() * 0.35).toFixed(2)}" data-x1="${x1.toFixed(0)}" data-y1="${y1.toFixed(0)}" data-x2="${x2.toFixed(0)}" data-y2="${y2.toFixed(0)}" data-r="${((R() < 0.5 ? -1 : 1) * (360 + R() * 720)).toFixed(0)}"></div>`);
    }
    /* deszcz z góry przy „Wszystkiego najlepszego!” */
    const tD = +(c.od + 1.6).toFixed(2);
    for (let k = 0; k < 36; k++) {
      const x0 = 40 + R() * 1000, t = +(tD + R() * 0.5).toFixed(3), kol = KOLORY[Math.floor(R() * KOLORY.length)], w = 12 + R() * 14;
      kaw.push(`<div class="kf" style="left:${x0.toFixed(0)}px;top:-40px;width:${w.toFixed(0)}px;height:${(w * 1.8).toFixed(0)}px;background:${kol};border-radius:3px" data-t="${t}" data-w="0.4" data-x1="${((R() - 0.5) * 80).toFixed(0)}" data-y1="${(120 + R() * 200).toFixed(0)}" data-x2="${((R() - 0.5) * 260).toFixed(0)}" data-y2="${(1500 + R() * 500).toFixed(0)}" data-r="${((R() < 0.5 ? -1 : 1) * (300 + R() * 500)).toFixed(0)}"></div>`);
    }
    /* serpentyny: falujące wstęgi z rogów ku górze (pathLength=1 → rysowanie przez stroke-dashoffset) */
    const sciezki = [];
    for (let k = 0; k < 8; k++) {
      const lewy = k % 2 === 0, sx = lewy ? 20 : 1060, sy = 1720, dir = lewy ? 1 : -1;
      const dl = 520 + R() * 380, kat = (0.36 + R() * 0.12) * Math.PI, fale = 3 + Math.floor(R() * 3), amp = 40 + R() * 50;
      const ex = sx + dir * Math.cos(kat) * dl, ey = sy - Math.sin(kat) * dl;
      let d = `M${sx} ${sy}`;
      for (let f = 1; f <= fale; f++) {
        const a = f / fale, px = sx + (ex - sx) * a, py = sy + (ey - sy) * a, pa = (f - 0.5) / fale, mx = sx + (ex - sx) * pa, my = sy + (ey - sy) * pa;
        const nx = -(ey - sy) / dl, ny = (ex - sx) / dl, s = f % 2 ? 1 : -1;
        d += ` Q${(mx + nx * amp * s).toFixed(0)} ${(my + ny * amp * s).toFixed(0)} ${px.toFixed(0)} ${py.toFixed(0)}`;
      }
      const kol = KOLORY[Math.floor(R() * KOLORY.length)];
      sciezki.push(`<path d="${d}" stroke="${kol}" stroke-width="${(9 + R() * 7).toFixed(0)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" data-t="${(t0 + 0.05 + R() * 0.2).toFixed(3)}"/>`);
    }
    return `<div id="k${si}" class="clip salwa" style="z-index:2" data-start="${t0}" data-duration="${(Math.min(c.dl, 4.2) + 0.4).toFixed(2)}" data-track-index="${2 + si}" data-layout-allow-overflow>` +
      `<svg class="serp" data-t="${t0}" viewBox="0 0 1080 1920" width="1080" height="1920">${sciezki.join('')}</svg>` + kaw.join('') + `</div>`;
  }).join('\n  ');
  const map = { DUR: String(DUR), SCENY: sceny, SALWY: salwy, CZASY: JSON.stringify(czasy), OUTRO_OD: String(OUTRO_OD), OUTRO_DL: String(OUT), DATA: esc(D.data || ''), AUDIO: LP.audio(fs, DUR) };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  fs.writeFileSync('dlugosc.txt', String(DUR));
  console.log('urodziny: ' + osoby.length + ' os., herby: ' + herby.filter(Boolean).length + ', długość: ' + DUR + ' s');
})();
