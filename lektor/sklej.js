// STRANIERI — lektor rolki (14.89): zdania z Pipera (seg_0.wav, seg_1.wav, …) układa na osi czasu rolki w jeden plik lektor.wav.
// Każde zdanie startuje w swojej sekundzie (`t` z zdania.json). Gdy poprzednie jeszcze trwa, następne czeka (bez nakładania).
// Użycie: node sklej.js zdania.json czasy.txt dlugosc_s lektor.wav  → wypisuje argumenty ffmpeg (po jednym w linii) do arg.txt
const fs = require('fs');
const [, , plikZdan, plikCzasow, dl, cel] = process.argv;
const zd = JSON.parse(fs.readFileSync(plikZdan, 'utf8'));
const czasy = fs.readFileSync(plikCzasow, 'utf8').trim().split(/\s+/).map(Number);
const args = [];
zd.forEach((z, i) => args.push('-i', 'seg_' + i + '.wav'));
let koniec = 0; const f = [];
zd.forEach((z, i) => {
  const start = Math.max(z.t, koniec + 0.08);
  koniec = start + (czasy[i] || 0);
  f.push('[' + i + ':a]aresample=44100,adelay=' + Math.round(start * 1000) + '|' + Math.round(start * 1000) + '[s' + i + ']');
});
/* 15.31 — rolka gola v2 trwa ok. 12 s: długość z dlugosc.txt (pisze ją wypelnij.js), gdy dłuższa niż podana w wywołaniu */
let DL = +dl || 10; try { const x = +fs.readFileSync('dlugosc.txt', 'utf8'); if (x > DL && x < 60) DL = x; } catch (e) { /* jak było */ }
f.push(zd.map((z, i) => '[s' + i + ']').join('') + 'amix=inputs=' + zd.length + ':normalize=0,apad,atrim=0:' + DL + ',loudnorm=I=-16:TP=-1.5[a]');
args.push('-filter_complex', f.join(';'), '-map', '[a]', '-ac', '2', '-ar', '44100', cel);
fs.writeFileSync('arg.txt', args.join('\n'));
console.log('lektor: ' + zd.length + ' zdań, koniec ' + koniec.toFixed(2) + ' s');
