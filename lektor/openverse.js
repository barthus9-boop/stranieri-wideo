// Efekt dźwiękowy z Openverse (decyzja 28 XI: TYLKO CC0, bez podpisu). Wybór: krótki (≤ 3 s), CC0, najpierw Freesound.
// Zapisuje plik i źródło (tytuł, autor, licencja, adres) do zrodla-dzwiekow.txt. Brak wyniku = rolka bez efektu.
const https = require('https'), fs = require('fs');
const [, , szukaj, cel] = process.argv;
const get = (u, bin) => new Promise((ok, zle) => https.get(u, { headers: { 'User-Agent': 'STRANIERI/1.0 (+https://stranieri.com.pl)' } }, r => {
  if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return get(new URL(r.headers.location, u).href, bin).then(ok, zle);
  const k = []; r.on('data', c => k.push(c)); r.on('end', () => r.statusCode === 200 ? ok(bin ? Buffer.concat(k) : JSON.parse(Buffer.concat(k).toString())) : zle(new Error('HTTP ' + r.statusCode)));
}).on('error', zle));
(async () => {
  const q = 'https://api.openverse.org/v1/audio/?q=' + encodeURIComponent(szukaj) + '&license=cc0&page_size=20&mature=false';
  const j = await get(q);
  const wyniki = (j.results || []).filter(x => x.license === 'cc0' && x.url && (x.duration || 0) > 0 && x.duration <= 3000)
    .sort((a, b) => (b.source === 'freesound') - (a.source === 'freesound'));
  for (const x of wyniki) {
    try {
      const buf = await get(x.url, true);
      if (buf.length < 2000) continue;
      fs.writeFileSync(cel, buf);
      fs.appendFileSync('zrodla-dzwiekow.txt', [szukaj, x.title, x.creator, 'CC0 ' + (x.license_version || ''), x.foreign_landing_url || x.url, x.filetype || ''].join(' | ') + '\n');
      console.log('efekt: ' + x.title + ' (' + x.creator + ', CC0, ' + x.source + ')');
      return;
    } catch (e) { /* następny */ }
  }
  console.log('brak efektu CC0 dla „' + szukaj + '” — bez efektu');
})().catch(e => { console.log('Openverse niedostępny: ' + e.message + ' — bez efektu'); });
