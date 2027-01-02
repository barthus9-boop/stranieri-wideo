// STRANIERI — wypełnia szablon „Kto dziś gra” (wideo do Stories, 14.92) danymi z serwera → index.html projektu HyperFrames.
// Herby pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie) do assets/; bez herbu — tarcza ze skrótem.
// Użycie: node wypelnij.js szablon.html dane.json index.html
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
const LP = require('../wspolne/lektorpl.js');   /* 16.34 — lektor Gemini (gdy serwer poda głos) */
const DUR = 13;
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').ktoDzisBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;
const SOC = require('../wspolne/sociale.js');

function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) { const cel = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; try { fs.copyFileSync(adres, cel); return ok(cel); } catch (e) { return ok(''); } }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        /* 15.32 — herb STRANIERI (przełącznik „Wszędzie”) przychodzi jako SVG: plik musi mieć rozszerzenie .svg, inaczej obrazek się nie pokaże */
        const cel = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(cel, b); ok(cel); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const skrot = n => String(n || '').replace(/\b(FC|SC|AC|CF|SK|FK|BK|IF|SV|VfL|VfB|TSV|KS|AS|US|CD|UD|RC|SL|1\.)\b/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?';

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const lista = (D.lista || []).slice(0, 7);
  const herby = await Promise.all(lista.map((x, i) => pobierz(x.herb, 'assets/herb-' + i + '.png')));
  const top = i => i * 164;
  const mecze = lista.map((x, i) => {
    const nasi = (x.nasi || []).slice(0, 3);
    const naz = nasi.length > 2 ? nasi.slice(0, 2).join(', ') + ' +' + (nasi.length - 2) : nasi.join(', ');
    const herb = herby[i] ? `<img src="${herby[i]}" alt="" />` : `<div class="tar">${esc(skrot(x.klub))}</div>`;
    return `<div class="mecz" style="top:${top(i)}px"><div class="g${x.niepewna ? ' ok' : ''}">${x.niepewna ? 'ok. ' : ''}${esc(x.godz)}</div><div class="h">${herb}</div>` +
      `<div class="os"><div class="naz${nasi.length > 1 ? ' dwa' : ''}">${esc(naz)}</div><div class="vs"><b>${esc(x.klub)}</b> — ${esc(x.rywal)}</div><div class="lg">${esc(x.liga || '')}</div></div></div>`;
  }).join('\n      ');
  const meczow = +D.meczow || lista.length, naszych = +D.naszych || 0;
  const reszta = meczow > lista.length ? `<div class="reszta" style="top:${top(lista.length) + 14}px">…i jeszcze ${meczow - lista.length} ${odm(meczow - lista.length, 'mecz', 'mecze', 'meczów')} — wszystkie na stranieri.com.pl</div>` : '';
  const liczby = `<b>${meczow}</b> ${odm(meczow, 'mecz', 'mecze', 'meczów')} · <b>${naszych}</b> ${odm(naszych, 'nasz', 'naszych', 'naszych')}`;
  /* 15.85 — hak „Mecz dnia” (pierwsze 1,4 s): najważniejszy mecz z serwera (dane.meczDnia); bez niego — jak dotąd */
  const md = D.meczDnia && D.meczDnia.godz ? D.meczDnia : null;
  let hak = '';
  if (md) {
    const hz = await pobierz(md.herb, 'assets/herb-hak.png');
    const nasiH = (md.nasi || []).slice(0, 2).join(', ');
    hak = `<div id="scena-hak" class="clip" data-start="0" data-duration="1.75" data-track-index="4"><div class="hak-tlo"></div><div class="hak">` +
      `<div class="hk" id="hk">MECZ DNIA</div><div class="hg" id="hg">${esc(md.godz)}</div>` +
      `<div class="hh" id="hh">${hz ? `<img src="${hz}" alt="" />` : `<div class="tar">${esc(skrot(md.klub))}</div>`}</div>` +
      `<div class="hn" id="hn" style="font-size:${Math.max(58, Math.min(96, Math.floor(1700 / Math.max(10, nasiH.length))))}px">${esc(nasiH)}</div>` +
      `<div class="hv" id="hv"><b>${esc(md.klub)}</b> — ${esc(md.rywal)}</div><div class="hl" id="hl">${esc(md.liga || '')}</div></div></div>`;
  }
  const map = { HAK: hak, HAK_H: md ? '1.4' : '0', INTRO_OD: md ? '1.4' : '0', INTRO_DL: md ? String(+(10.4 - 1.4).toFixed(2)) : '10.4',   /* tytuł po haku */ DATA: esc(D.data || ''), LICZBY: liczby, MECZE: mecze + (reszta ? '\n      ' + reszta : ''), SOCIALE: SOC.html(D.sociale, esc),
    /* 16.34 — głos lektora; podkład ciszej pod lektorem */ AUDIO: LP.audio(fs, DUR) };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_]+\}\}/g).join(', ')); process.exit(1); }
  if (fs.existsSync('assets/lektor.wav')) h = h.replace('id="muzyka" src="assets/podklad.wav" data-start="0" data-duration="13" data-track-index="5" data-volume="1"', 'id="muzyka" src="assets/podklad.wav" data-start="0" data-duration="13" data-track-index="5" data-volume="0.3"');
  fs.writeFileSync(cel, h);
  /* 16.34 — decyzja bartka 12 XII: lektor w „Kto dziś gra” (tylko z głosem Gemini). Bez liczb (Gemini różnie odmienia „44 meczach”),
     nazwiska z najważniejszych meczów, na końcu adres. Oś czasu jak w szablonie: hak 0–1,4 s, tytuł, lista od ~2,4 s, plansza końcowa 10,4 s. */
  if (plikLektora && LP.jestGlos(D)) {
    const H = md ? 1.4 : 0, nazw = n => String(n || '').trim().split(/\s+/).slice(-1)[0];
    const ludzie = []; lista.forEach(x => (x.nasi || []).forEach(n => { const z = nazw(n); if (z && ludzie.indexOf(z) < 0) ludzie.push(z); }));
    const kto = ludzie.slice(0, 3), zd = [];
    if (md && (md.nasi || []).length) zd.push({ t: 0.05, tekst: 'Mecz dnia: ' + (md.nasi || []).slice(0, 2).map(nazw).join(' i ') + '.' });
    zd.push({ t: H + 0.15, tekst: 'Kto dziś gra? Mecze naszych za granicą.' });
    if (kto.length) zd.push({ t: 2.5 + H * 0.6, tekst: 'Grają między innymi ' + (kto.length > 1 ? kto.slice(0, -1).join(', ') + ' i ' + kto[kto.length - 1] : kto[0]) + '.' });
    zd.push({ t: 10.5, tekst: 'Wszystkie mecze na stranieri kropka com kropka pe el.' });
    LP.zapisz(fs, plikLektora, zd, DUR);
  }
  console.log('mecze: ' + lista.length + ', herby: ' + herby.filter(Boolean).length + ', lektor: ' + (fs.existsSync('assets/lektor.wav') ? 'tak' : 'nie'));
})();
