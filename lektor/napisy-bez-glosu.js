// STRANIERI — napisy BEZ lektora (16.23; bartek 11 XII: rolki gola i asysty „hook + napisy”, wzór: napisy słowo po słowie).
// Rolki na TikToka idą bez głosu (dźwięk dobiera się w TikToku), więc do 16.22 nie miały napisów wcale — a większość ogląda bez dźwięku.
// Zdania i ich sekundy daje wypelnij.js (lektor.json: [{ t, tekst, napis }]); zdanie trwa do następnego (najwyżej 3,2 s), ostatnie do końca rolki.
// Użycie: node napisy-bez-glosu.js lektor.json dlugosc_s napisy.json   (potem: node napisy.js index.html napisy.json slowa)
'use strict';
const fs = require('fs');
const [, , plikZdan, dl, cel] = process.argv;
function napisy(zd, DL) {
  const out = [];
  (zd || []).forEach((z, i) => {
    if (!z || z.napis === false) return;
    const tekst = String(z.napis != null ? z.napis : z.tekst || '').trim();
    if (!tekst) return;
    const od = Math.max(0.15, +z.t || 0);
    const nast = zd.slice(i + 1).find(x => x && isFinite(+x.t));
    const doo = Math.min(nast ? +nast.t - 0.05 : DL - 0.3, od + 3.2, DL - 0.1);
    if (doo > od + 0.3) out.push({ od: +od.toFixed(2), do: +doo.toFixed(2), tekst: tekst });
  });
  return out;
}
module.exports = { napisy };
if (require.main === module) {
  let zd = [];
  try { zd = JSON.parse(fs.readFileSync(plikZdan, 'utf8')); } catch (e) { console.log('napisy bez głosu: brak zdań — bez napisów'); process.exit(0); }
  let DL = +dl || 10; try { const x = +fs.readFileSync('dlugosc.txt', 'utf8'); if (x > 0 && x < 60) DL = x; } catch (e) { /* jak podano */ }
  const n = napisy(zd, DL);
  fs.writeFileSync(cel || 'napisy.json', JSON.stringify(n, null, 1));
  console.log('napisy bez głosu: ' + n.length + ' zdań');
}
