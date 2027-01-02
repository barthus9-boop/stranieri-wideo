// STRANIERI — wypełnia szablon serii „Po meczach” (animowana Story, 16.36) danymi z serwera → index.html projektu HyperFrames.
// Herby pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie) do assets/; bez herbu — tarcza ze skrótem.
// Użycie: node wypelnij.js szablon.html dane.json index.html [lektor.json]
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').polacyBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
/* 16.52 — styl E („Polacy po meczach” / „Podsumowanie dnia”; próbki F i G) */
if (String(D.wersja || '').toLowerCase() === 'e') { require('./wypelnij-e.js')(szablon, D, cel).catch(e => { console.error(e); process.exit(1); }); return; }
const LP = require('../wspolne/lektorpl.js');
const SOC = require('../wspolne/sociale.js');
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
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
  .split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?';
const nota = n => n == null || n === '' || !isFinite(+n) ? '' : (Math.round(+n * 10) / 10).toFixed(1).replace('.', ',');

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const w = (D.wiersze || []).slice(0, 6);
  if (!w.length) { console.error('brak wierszy'); process.exit(1); }
  const herby = await Promise.all(w.map((x, i) => pobierz(x.herb, 'assets/herb-' + i + '.png')));
  /* 16.38 — herby obu drużyn do linii meczu (tylko z naszego serwera) */
  const herbyH = await Promise.all(w.map((x, i) => pobierz(x.mecz && x.mecz.herbH, 'assets/hh-' + i + '.png')));
  const herbyA = await Promise.all(w.map((x, i) => pobierz(x.mecz && x.mecz.herbA, 'assets/ha-' + i + '.png')));
  const hm = h => h ? `<img src="${h}" alt="" />` : '<span class="hm"></span>';
  const linia = (x, i) => {
    const m = x.mecz;
    if (!m || !m.home || !m.away || m.hg == null || m.ag == null) return `<div class="klub">${x.kobieta ? '<span class="polka">POLKI</span>' : ''}${[x.klub, x.kraj].filter(Boolean).map(esc).join(' · ')}</div>`;
    return `<div class="mecz">${x.kobieta ? '<span class="polka">POLKI</span>' : ''}${hm(herbyH[i])}<span class="tn${m.strona === 'home' ? ' my' : ''}">${esc(m.home)}</span>` +
      `<span class="wy ${esc(m.wynik || '')}">${+m.hg}:${+m.ag}</span><span class="tn${m.strona === 'away' ? ' my' : ''}">${esc(m.away)}</span>${hm(herbyA[i])}${x.kraj ? `<span class="kr">· ${esc(x.kraj)}</span>` : ''}</div>`;
  };
  const LISTA_DL = +(1.4 + w.length * 0.8 + 2.4).toFixed(2), OUTRO_DL = 2.4, DUR = +(LISTA_DL + OUTRO_DL).toFixed(2);
  const wiersze = w.map((x, i) => {
    const n = nota(x.nota), cl = n ? (+x.nota >= 7.5 ? ' ziel' : +x.nota >= 7 ? ' zl' : '') : '';
    const co = esc(x.opis || '').replace(/(\d+ gole|gol|\d+ asysty|asysta)/g, '<span class="g">$1</span>');
    const hb = herby[i] ? `<img src="${herby[i]}" alt="" />` : `<div class="tar">${esc(skrot(x.klub))}</div>`;
    const gw = (x.gole || x.asysty || +x.nota >= 8) ? ' gw' : '';
    return `<div class="wiersz${x.kobieta ? ' k' : ''}${gw}" style="top:${i * 166}px"><div class="hb">${hb}</div>` +
      `<div class="os"><div class="naz">${esc(x.nazwa)}</div>${linia(x, i)}</div>` +
      `<div class="pr">${n ? `<div class="nota${cl}">${n}</div>` : ''}<div class="co">${co}</div></div></div>`;
  }).join('\n      ');
  const pan = +D.panowie || w.filter(x => !x.kobieta).length, pol = +D.polki || w.filter(x => x.kobieta).length;
  const liczby = [pan ? `<b>${pan}</b> ${odm(pan, 'nasz', 'naszych', 'naszych')}` : '', pol ? `<span class="p"><b>${pol}</b> ${odm(pol, 'Polka', 'Polki', 'Polek')}</span>` : '',
    D.gole ? `<b>${D.gole}</b> ${odm(+D.gole, 'gol', 'gole', 'goli')}` : '', D.asysty ? `<b>${D.asysty}</b> ${odm(+D.asysty, 'asysta', 'asysty', 'asyst')}` : ''].filter(Boolean).join(' · ');
  const map = { DUR: String(DUR), LISTA_DL: String(LISTA_DL), OUTRO_DL: String(OUTRO_DL), KICKER: esc(D.kicker || 'PO MECZACH'), STRONA: esc(D.strona || ''),
    LICZBY: liczby, WIERSZE: wiersze, SOCIALE: SOC.html(D.sociale, esc), AUDIO: LP.audio(fs, DUR) };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  fs.writeFileSync('dlugosc.txt', String(DUR));
  console.log('po meczach: ' + w.length + ' wierszy, herby: ' + herby.filter(Boolean).length + ', herby meczów: ' + (herbyH.concat(herbyA)).filter(Boolean).length + ', długość: ' + DUR + ' s');
})();
