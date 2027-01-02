// Wypełnia szablon rolki „Polacy dnia / wczoraj” pod TikToka (15.51, z polacy-dnia) → index.html. Bez sieci, deterministycznie. TikTok pierwszy na planszy.
const fs = require('fs'), path = require('path');
const [, , szablon, dane, cel, plikLektora] = process.argv;
const D = JSON.parse(fs.readFileSync(dane, 'utf8'));
if (String(D.styl || '').toLowerCase() !== 'stary') { require('../wspolne/bd-szablony.js').polacyBD(D, cel, plikLektora).catch(e => { console.error(e); process.exit(1); }); return; }
const https = require('https');
/* 16.27 — herby klubów przy nazwiskach (decyzja bartka 11 XII: „blakuje herbu drużyny przy nazwie”): pobierane WYŁĄCZNIE
   z https://stranieri.com.pl/ (albo z dysku przy próbie) do assets/ — render jak zawsze bez sieci. Bez herbu wiersz jak dotąd. */
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb)\/[A-Za-z0-9._%?=&-]+$/;
function pobierz(adres, plik) {
  return new Promise(ok => {
    if (!adres) return ok('');
    if (!/^https?:/.test(adres)) {   /* próba lokalna: ścieżka na dysku */
      const c = /\.svg$/i.test(adres) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; try { fs.copyFileSync(adres, c); return ok(c); } catch (e) { return ok(''); }
    }
    if (!DOZWOLONY.test(adres)) return ok('');
    https.get(adres, { headers: { 'User-Agent': 'STRANIERI-wideo/1.0' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return ok(''); }
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => { const b = Buffer.concat(ch); if (b.length < 200) return ok('');
        const c = /<svg[\s>]/.test(b.slice(0, 400).toString('utf8')) ? plik.replace(/\.(png|jpe?g)$/i, '.svg') : plik; fs.writeFileSync(c, b); ok(c); });
    }).on('error', () => ok('')).setTimeout(15000, function () { this.destroy(); ok(''); });
  });
}
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const opis = o => esc(o).replace(/(\d+ gole|gol|\d+ asysty|asysta)/g, '<span class="g">$1</span>');
(async () => {
fs.mkdirSync('assets', { recursive: true });
const herby = await Promise.all((D.top || []).slice(0, 5).map((z, i) => pobierz(z && z.herb, 'assets/herb-' + (i + 1) + '.png')));
const hb = i => herby[i] ? `<div class="hb"><img src="${herby[i]}" alt="" /></div>` : '';
const wiersze = D.top.slice(0, 5).map((z, i) => `<div class="wiersz${i === 0 ? ' pierwszy' : ''}" style="top:${i * 158}px"><div class="nr">${i + 1}</div>${hb(i)}<div class="os"><div class="naz">${esc(z.nazwisko)}</div><div class="klub">${esc([z.klub, z.liga].filter(Boolean).join(' · '))}</div></div><div class="co">${opis(z.opis)}</div></div>`).join('\n    ');
const liczby = [`<b>${D.naszych}</b> ${odm(D.naszych, 'nasz', 'naszych', 'naszych')}`, D.gole ? `<b>${D.gole}</b> ${odm(D.gole, 'gol', 'gole', 'goli')}` : '', D.asysty ? `<b>${D.asysty}</b> ${odm(D.asysty, 'asysta', 'asysty', 'asyst')}` : ''].filter(Boolean).join(' · ');
/* 14.89 — plansza końcowa z socialami (wspólna z „Gol Polaka”) */
const SOC = require('../wspolne/sociale.js');
const sociale = SOC.html((Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice().sort((a, b) => (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok')), esc);
let h = fs.readFileSync(szablon, 'utf8').replace('{{DATA}}', esc(D.data)).replace('{{LICZBY}}', liczby).replace('{{WIERSZE}}', wiersze).replace('{{SOCIALE}}', sociale);
/* 15.39 — rano na Instagramie „Polacy wczoraj” (serwer wysyła dane.wczoraj; starsze dane bez pola — jak dotąd) */
if (D.wczoraj) h = h.replace('class="cz">DNIA</div>', 'class="cz">WCZORAJ</div>');
/* 15.85 — hak z odliczaniem: „TOP 5 · ODLICZAMY” od pierwszej klatki, potem duże cyfry 5…1 pod listą (przy każdym wierszu) */
const ileW = Math.min(5, (D.top || []).length);
h = h.replace('{{ODL}}', D.odliczanie && ileW >= 3 ? '<div class="odl" id="odl"><div class="odl-hak" id="odlHak"><b>TOP ' + ileW + '</b> · ODLICZAMY</div>' +
  Array.from({ length: ileW }, (_, i) => '<div class="odl-c" id="odl' + (i + 1) + '">' + (i + 1) + '</div>').join('') + '<div class="odl-p" id="odlP">MIEJSCE</div></div>' : '');
fs.writeFileSync(cel, h);
})();
