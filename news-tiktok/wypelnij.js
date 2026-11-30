// STRANIERI — wypełnia szablon rolki TikTok z generatora newsa (15.25) danymi z serwera → index.html projektu HyperFrames.
// Obrazki (koszulka, herb, zdjęcie ze zgodą redakcji) pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie).
// Użycie: node wypelnij.js szablon.html dane.json index.html
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel] = process.argv;
const D = JSON.parse(fs.readFileSync(plikDanych, 'utf8'));
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DOZWOLONY = /^https:\/\/stranieri\.com\.pl\/(foto|herb|notatka-foto)\/[A-Za-z0-9._%?=&-]+$/;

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
const SOC = require('../wspolne/sociale.js');
const rozsz = a => (/\.png(\?|$)/i.test(a || '') ? '.png' : /\.webp(\?|$)/i.test(a || '') ? '.webp' : '.jpg');

(async () => {
  fs.mkdirSync('assets', { recursive: true });
  const z = D.zawodnik || null;
  const [foto, kolo, herb] = await Promise.all([pobierz(D.foto, 'assets/zdjecie' + rozsz(D.foto)), z ? pobierz(z.foto, 'assets/koszulka' + rozsz(z.foto)) : '', z ? pobierz(z.herb, 'assets/herb-zaw.png') : '']);
  const tytul = String(D.tytul || 'News STRANIERI').trim().slice(0, 160);
  const px = tytul.length <= 40 ? 104 : tytul.length <= 80 ? 88 : 74;
  const linie = Math.ceil(tytul.length / Math.max(8, Math.floor(920 / (px * 0.46))));
  const zrTop = 330 + Math.round(linie * px * 0.98) + 26;
  const zawTop = zrTop + 70;
  let obraz = '', obrazH = 0;
  if (foto) { obraz = `<div id="zdj"><img src="${foto}" alt="" />${D.fotoPodpis ? `<div class="podp">fot. ${esc(D.fotoPodpis)}</div>` : ''}</div>`; obrazH = 620; }
  else if (z && (kolo || z.nazwisko)) {
    obraz = (kolo ? `<div id="kolo"><img src="${kolo}" alt="" /></div>` : '') + (herb && kolo ? `<img id="herbZaw" src="${herb}" alt="" />` : '') +
      `<div class="naz">${esc(z.nazwisko || '')}</div>` + (z.klub ? `<div class="klub">${esc(z.klub)}</div>` : '');
    obrazH = (kolo ? 380 + 40 : 0) + 100 + (z.klub ? 52 : 0);
  }
  let lead = String(D.lead || '').trim();
  const leadTop = obrazH ? zawTop + obrazH + 50 : zrTop + 90;
  const miejsce = 1820 - leadTop - 80;                 /* wysokość ramki leadu, która się mieści */
  const maxZn = Math.max(0, Math.floor(miejsce / 60) * 38);
  if (lead.length > maxZn) lead = maxZn > 40 ? lead.slice(0, maxZn - 1).replace(/\s+\S*$/, '') + '…' : '';
  const map = {
    BARWA: '#3A5088', KICKER: 'STRANIERI', TYTUL: esc(tytul), TYT_PX: String(px), ZR_TOP: String(zrTop), ZAW_TOP: String(zawTop),
    ZRODLO: D.zrodlo ? 'źródło: ' + esc(D.zrodlo) : '', OBRAZ: obraz, LEAD_TOP: String(leadTop), LEAD: esc(lead),
    SOCIALE: SOC.html(D.sociale, esc)
  };
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (!lead) h = h.replace('<div id="lead"></div>', '');
  if (/\{\{[A-Z_]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  console.log('news-tiktok: tytuł ' + tytul.length + ' zn. (' + px + ' px), ' + (foto ? 'zdjęcie' : kolo ? 'koszulka' : 'bez obrazu') + ', lead ' + lead.length + ' zn.');
})();
