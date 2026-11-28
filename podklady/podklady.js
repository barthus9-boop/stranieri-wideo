// Podkład do rolki (decyzja 28 XI: spokojny, melodyjny, TYLKO CC0, bez efektów i pisków).
// Szuka w Openverse muzyki CC0 dla kilku haseł, bierze utwory 20 s – 5 min, pobiera po jednym na hasło.
// Zapisuje pliki podklad-1.., i listę źródeł (tytuł, autor, licencja, adres) do zrodla-podkladow.txt.
const https = require('https'), fs = require('fs');
const HASLA = (process.argv[2] || 'calm piano loop|ambient chill loop|lofi chill|acoustic guitar loop|soft piano').split('|').map(s => s.trim()).filter(Boolean);
const ILE = +(process.argv[3] || 3);
const get = (u, bin) => new Promise((ok, zle) => https.get(u, { headers: { 'User-Agent': 'STRANIERI/1.0 (+https://stranieri.com.pl)' } }, r => {
  if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return get(new URL(r.headers.location, u).href, bin).then(ok, zle);
  const k = []; r.on('data', c => k.push(c)); r.on('end', () => r.statusCode === 200 ? ok(bin ? Buffer.concat(k) : JSON.parse(Buffer.concat(k).toString())) : zle(new Error('HTTP ' + r.statusCode)));
}).on('error', zle));
(async () => {
  const uzyte = new Set(); let n = 0;
  for (const h of HASLA) {
    if (n >= ILE) break;
    let j;
    try { j = await get('https://api.openverse.org/v1/audio/?q=' + encodeURIComponent(h) + '&license=cc0&page_size=20&mature=false'); } catch (e) { console.log(h + ': Openverse ' + e.message); continue; }
    const kandydaci = (j.results || []).filter(x => x.license === 'cc0' && x.url && !uzyte.has(x.id) && (x.duration || 0) >= 20000 && x.duration <= 300000
      && !/scream|horror|alarm|siren|noise|glitch|beep|whistle|drone/i.test((x.title || '') + ' ' + (x.tags || []).map(t => t.name).join(' ')));
    for (const x of kandydaci) {
      try {
        const buf = await get(x.url, true); if (buf.length < 20000) continue;
        n++; uzyte.add(x.id);
        const plik = 'podklad-' + n + '.' + (x.filetype || 'mp3').replace(/[^a-z0-9]/gi, '');
        fs.writeFileSync(plik, buf);
        fs.appendFileSync('zrodla-podkladow.txt', [plik, h, x.title, x.creator, 'CC0', x.source, x.foreign_landing_url || x.url, Math.round(x.duration / 1000) + ' s'].join(' | ') + '\n');
        console.log(plik + ': ' + x.title + ' — ' + x.creator + ' (' + x.source + ', ' + Math.round(x.duration / 1000) + ' s)');
        break;
      } catch (e) { /* następny */ }
    }
  }
  if (!n) console.log('nie znalazłem podkładów CC0');
})();
