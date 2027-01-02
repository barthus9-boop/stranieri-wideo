// Wypełnia szablon rolki „Polacy dnia” danymi (JSON) → index.html projektu HyperFrames. Bez sieci, deterministycznie.
const fs = require('fs'), path = require('path');
const [, , szablon, dane, cel, plikLektora] = process.argv;
const LP = require('../wspolne/lektorpl.js');   /* 16.34 — lektor Gemini (gdy serwer poda głos) */
const DUR = 15;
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
const wiersze = D.top.slice(0, 5).map((z, i) => `<div class="wiersz${i === 0 ? ' pierwszy' : ''}" style="top:${i * 196}px"><div class="nr">${i + 1}</div>${hb(i)}<div class="os"><div class="naz">${esc(z.nazwisko)}</div><div class="klub">${esc([z.klub, z.liga].filter(Boolean).join(' · '))}</div></div><div class="co">${opis(z.opis)}</div></div>`).join('\n    ');
const liczby = [`<b>${D.naszych}</b> ${odm(D.naszych, 'nasz', 'naszych', 'naszych')}`, D.gole ? `<b>${D.gole}</b> ${odm(D.gole, 'gol', 'gole', 'goli')}` : '', D.asysty ? `<b>${D.asysty}</b> ${odm(D.asysty, 'asysta', 'asysty', 'asyst')}` : ''].filter(Boolean).join(' · ');
/* 14.89 — plansza końcowa z socialami (wspólna z „Gol Polaka”) */
const sociale = require('../wspolne/sociale.js').html(D.sociale, esc);
let h = fs.readFileSync(szablon, 'utf8').replace('{{DATA}}', esc(D.data)).replace('{{LICZBY}}', liczby).replace('{{WIERSZE}}', wiersze).replace('{{SOCIALE}}', sociale).replace('{{AUDIO}}', LP.audio(fs, DUR));
if (fs.existsSync('assets/lektor.wav')) h = h.replace('id="muzyka" src="assets/podklad.wav" data-start="0" data-duration="15" data-track-index="5" data-volume="1"', 'id="muzyka" src="assets/podklad.wav" data-start="0" data-duration="15" data-track-index="5" data-volume="0.3"');   /* 16.34 — podkład ciszej pod lektorem */
/* 15.39 — rano na Instagramie „Polacy wczoraj” (serwer wysyła dane.wczoraj; starsze dane bez pola — jak dotąd) */
if (D.wczoraj) h = h.replace('class="cz">DNIA</div>', 'class="cz">WCZORAJ</div>');
/* 15.85 — hak z odliczaniem: „TOP 5 · ODLICZAMY” od pierwszej klatki, potem duże cyfry 5…1 pod listą (przy każdym wierszu) */
const ileW = Math.min(5, (D.top || []).length);
h = h.replace('{{ODL}}', D.odliczanie && ileW >= 3 ? '<div class="odl" id="odl"><div class="odl-hak" id="odlHak"><b>TOP ' + ileW + '</b> · ODLICZAMY</div>' +
  Array.from({ length: ileW }, (_, i) => '<div class="odl-c" id="odl' + (i + 1) + '">' + (i + 1) + '</div>').join('') + '<div class="odl-p" id="odlP">MIEJSCE</div></div>' : '');
fs.writeFileSync(cel, h);
/* 16.34 — decyzja bartka 12 XII: lektor w „Polacy dnia / wczoraj” (tylko z głosem Gemini). Oś czasu szablonu: tytuł 0–2,4 s,
   wiersze od 5. miejsca do 1. co 1,9 s od 2,4 s, plansza końcowa od 12,4 s. Liczby słownie (lektorpl), bez nazw klubów. */
if (plikLektora && LP.jestGlos(D)) {
  const top = (D.top || []).slice(0, 5), n = top.length, odmL = (k, a, b, c) => LP.liczba(k) + ' ' + odm(k, a, b, c);
  const NASZ = ['', 'jeden nasz', 'dwóch naszych', 'trzech naszych', 'czterech naszych', 'pięciu naszych', 'sześciu naszych', 'siedmiu naszych', 'ośmiu naszych', 'dziewięciu naszych', 'dziesięciu naszych'];
  const MSC = ['Numer jeden', 'Dwa', 'Trzy', 'Cztery', 'Pięć'];   /* odliczanie; krótko, bo wiersz trwa 1,9 s */
  const wystep = o => { o = String(o || ''); const cz = [];
    const g = /(\d+)\s*gol/.exec(o); if (g) cz.push(odmL(+g[1], 'gol', 'gole', 'goli')); else if (/\bgol\b/.test(o)) cz.push('gol');
    const a = /(\d+)\s*asyst/.exec(o); if (a) cz.push(odmL(+a[1], 'asysta', 'asysty', 'asyst')); else if (/\basysta\b/.test(o)) cz.push('asysta');
    const m = /(\d+)[,.](\d)/.exec(o); if (m && !cz.length) cz.push('nota ' + LP.liczba(+m[1]) + (+m[2] === 0 ? '' : +m[2] === 5 ? ' i pół' : ' przecinek ' + LP.liczba(+m[2])));
    return cz.join(', '); };
  const nas = +D.naszych || 0, zd = [{ t: 0.15, tekst: 'Polacy ' + (D.wczoraj ? 'wczoraj' : 'dnia') + '.' }];
  if (nas > 0 && nas <= 10) zd.push({ t: 1.0, tekst: NASZ[nas].replace(/^./, c => c.toUpperCase()) + (D.gole > 0 && D.gole <= 10 ? ', ' + odmL(+D.gole, 'gol', 'gole', 'goli') : '') + '.' });
  else zd.push({ t: 1.0, tekst: 'Najlepsza piątka.' });
  top.forEach((z, i) => { const w = wystep(z.opis); zd.push({ t: 2.5 + (n - 1 - i) * 1.9, tekst: (i < MSC.length ? MSC[i] + ': ' : '') + String(z.nazwisko || '').trim().split(/\s+/).slice(-1)[0] + (w ? ', ' + w : '') + '.' }); });
  zd.sort((a, b) => a.t - b.t);
  zd.push({ t: 12.55, tekst: 'Wszyscy na stranieri kropka com kropka pe el.' });
  LP.zapisz(fs, plikLektora, zd, DUR);
}
})();
