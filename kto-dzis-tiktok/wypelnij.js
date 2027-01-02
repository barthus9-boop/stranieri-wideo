// STRANIERI — wypełnia szablon „Kto dziś gra” pod TikToka (15.48; z kto-dzis-gra) danymi z serwera → index.html projektu HyperFrames.
// TikTok: do 5 meczów (strefa bezpieczna), TikTok pierwszy na planszy końcowej.
// Herby pobiera WYŁĄCZNIE z https://stranieri.com.pl/ (albo z dysku przy próbie) do assets/; bez herbu — tarcza ze skrótem.
// Użycie: node wypelnij.js szablon.html dane.json index.html
const fs = require('fs'), https = require('https');
const [, , szablon, plikDanych, cel, plikLektora] = process.argv;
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
  const lista = (D.lista || []).slice(0, 5);
  const herby = await Promise.all(lista.map((x, i) => pobierz(x.herb, 'assets/herb-' + i + '.png')));
  const top = i => i * 140;
  const mecze = lista.map((x, i) => {
    const nasi = (x.nasi || []).slice(0, 3);
    const naz = nasi.length > 2 ? nasi.slice(0, 2).join(', ') + ' +' + (nasi.length - 2) : nasi.join(', ');
    const herb = herby[i] ? `<img src="${herby[i]}" alt="" />` : `<div class="tar">${esc(skrot(x.klub))}</div>`;
    return `<div class="mecz" style="top:${top(i)}px"><div class="g${x.niepewna ? ' ok' : ''}">${x.niepewna ? 'ok. ' : ''}${esc(x.godz)}</div><div class="h">${herb}</div>` +
      `<div class="os"><div class="naz${nasi.length > 1 ? ' dwa' : ''}">${esc(naz)}</div><div class="vs"><b>${esc(x.klub)}</b> — ${esc(x.rywal)}</div><div class="lg">${esc(x.liga || '')}</div></div></div>`;
  }).join('\n      ');
  const meczow = +D.meczow || lista.length, naszych = +D.naszych || 0;
  /* 15.61 — „Na krańcu mapy” tym samym szablonem: własny wiersz liczb i „reszty” (zawodnicy, nie mecze) */
  const reszta = D.resztaTekst !== undefined ? (D.resztaTekst ? `<div class="reszta" style="top:${top(lista.length) + 14}px">${esc(D.resztaTekst)}</div>` : '') : meczow > lista.length ? `<div class="reszta" style="top:${top(lista.length) + 14}px">…i jeszcze ${meczow - lista.length} ${odm(meczow - lista.length, 'mecz', 'mecze', 'meczów')} — stranieri.com.pl</div>` : '';
  const liczby = D.liczbyTekst ? esc(D.liczbyTekst).replace(/(\d+)/g, '<b>$1</b>') : `<b>${meczow}</b> ${odm(meczow, 'mecz', 'mecze', 'meczów')} · <b>${naszych}</b> ${odm(naszych, 'nasz', 'naszych', 'naszych')}`;
  /* 15.51 — „Kto gra w weekend” tym samym szablonem: tytuł z danych (domyślnie „KTO DZIŚ / GRA?”) */
  const t1 = String(D.tytul1 || 'KTO DZIŚ').slice(0, 20), t2 = String(D.tytul2 || 'GRA?').slice(0, 20);
  /* 15.61 — napisy nad i pod tytułem z danych (seria „Na krańcu mapy”); domyślnie jak dotąd */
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
  const map = { HAK: hak, HAK_H: md ? '1.4' : '0', INTRO_OD: md ? '1.4' : '0', INTRO_DL: md ? String(+(9.6 - 1.4).toFixed(2)) : '9.6',   /* tytuł po haku */ KICKER: esc(D.kicker || 'STRANIERI · GODZINY POLSKIE'), PODPIS: esc(D.podpis || 'najważniejsze mecze dnia'), T1: esc(t1), T2: esc(t2), TYT_KLASA: D.tytul1 || D.tytul2 ? ' dlugi' : '', DATA: esc(D.data || ''), LICZBY: liczby, MECZE: mecze + (reszta ? '\n      ' + reszta : ''), SOCIALE: SOC.html((Array.isArray(D.sociale) && D.sociale.length ? D.sociale : SOC.DOMYSLNE).slice().sort((a, b) => (b && b.siec === 'tiktok') - (a && a.siec === 'tiktok')), esc) };   /* TikTok pierwszy */
  let h = fs.readFileSync(szablon, 'utf8');
  Object.keys(map).forEach(k => { h = h.split('{{' + k + '}}').join(map[k]); });
  if (/\{\{[A-Z_]+\}\}/.test(h)) { console.error('Niewypełnione pola: ' + h.match(/\{\{[A-Z_]+\}\}/g).join(', ')); process.exit(1); }
  fs.writeFileSync(cel, h);
  console.log('mecze: ' + lista.length + ', herby: ' + herby.filter(Boolean).length);
})();
