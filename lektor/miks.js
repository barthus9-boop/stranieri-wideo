// Miks dźwięku próbki: podkład ściszony + zdania lektora (kolejno: start = max(czas z osi, koniec poprzedniego + 0,08 s))
// + opcjonalny efekt CC0 z Openverse na wejściu każdego wiersza. Wypisuje argumenty ffmpeg (JSON) dla bash.
// Wejście 0 w ffmpeg to obraz (rolka.mp4), więc dźwięki liczymy od 1.
const fs = require('fs');
const [, , zdaniaPlik, czasyPlik, efekt, wyjscie] = process.argv;
const zd = JSON.parse(fs.readFileSync(zdaniaPlik, 'utf8'));
const czasy = fs.readFileSync(czasyPlik, 'utf8').trim().split('\n').map(Number);   /* długości seg_i.wav */
const wej = ['-i', 'assets/podklad.wav'], filtry = ['[1:a]volume=0.32[pod]'], mix = ['[pod]'];
let koniec = 0;
zd.forEach((z, i) => {
  const start = Math.max(z.t, koniec + 0.08); koniec = start + (czasy[i] || 1.5);
  wej.push('-i', 'seg_' + i + '.wav');
  filtry.push('[' + (i + 2) + ':a]adelay=' + Math.round(start * 1000) + ':all=1,volume=1.6[l' + i + ']');
  mix.push('[l' + i + ']');
});
if (efekt && fs.existsSync(efekt)) {
  zd.filter(z => z.wiersz != null).forEach((z, k) => {
    const n = wej.length / 2 + 1; wej.push('-i', efekt);
    const ms = Math.round((2.4 + k * 1.9) * 1000);
    filtry.push('[' + n + ':a]atrim=0:0.8,adelay=' + ms + '|' + ms + ',volume=0.5[e' + k + ']'); mix.push('[e' + k + ']');
  });
}
filtry.push(mix.join('') + 'amix=inputs=' + mix.length + ':normalize=0,atrim=0:15,aformat=channel_layouts=stereo[a]');
fs.writeFileSync(wyjscie, JSON.stringify(wej.concat(['-filter_complex', filtry.join(';')])));
console.log('zdań: ' + zd.length + ', koniec lektora: ' + koniec.toFixed(2) + ' s');
