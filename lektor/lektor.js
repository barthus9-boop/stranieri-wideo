// Lektor do rolki „Polacy dnia” (14.82, próbka): z danych rolki (JSON) robi listę zdań z czasem startu
// pod oś czasu szablonu (intro 0–2,4 s, 5 wierszy co 1,9 s od 2,4 s, outro od 12,4 s).
// Liczby słownie (Piper źle czyta „8,0”), bez nazw klubów (obce nazwy czyta po polsku). Bez sieci.
const fs = require('fs');
const [, , dane, cel] = process.argv;
const D = JSON.parse(fs.readFileSync(dane, 'utf8'));
const JED = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć'];
const liczba = n => n <= 10 ? JED[n] : String(n);
const odm = (n, a, b, c) => { const d = n % 10, s = n % 100; return n === 1 ? a : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? b : c; };
const ileNaszych = n => n === 1 ? 'jeden nasz' : (n <= 4 ? liczba(n) + ' naszych' : (['', '', '', '', '', 'pięciu', 'sześciu', 'siedmiu', 'ośmiu', 'dziewięciu', 'dziesięciu'][n] || String(n)) + ' naszych');
function nota(t) {
  const m = /(\d+)[,.](\d)/.exec(t); if (!m) return '';
  const a = +m[1], b = +m[2];
  return 'nota ' + liczba(a) + (b === 0 ? '' : b === 5 ? ' i pół' : ', ' + liczba(b));
}
function opis(o) {
  o = String(o || ''); const cz = [];
  const g = /(\d+)\s*gol/.exec(o); if (g) cz.push(liczba(+g[1]) + ' ' + odm(+g[1], 'gol', 'gole', 'goli')); else if (/\bgol\b/.test(o)) cz.push('gol');
  const a = /(\d+)\s*asyst/.exec(o); if (a) cz.push(liczba(+a[1]) + ' ' + odm(+a[1], 'asysta', 'asysty', 'asyst')); else if (/\basysta\b/.test(o)) cz.push('asysta');
  const n = nota(o); if (n) cz.push(n);
  return cz.join(', ');
}
const zd = [];
zd.push({ t: 0.2, tekst: 'Polacy dnia.' });   /* data jest na ekranie — lektor jej nie czyta (intro ma 2,4 s) */
zd.push({ t: 1.05, tekst: ileNaszych(D.naszych || 0).replace(/^./, c => c.toUpperCase()) + (D.gole ? ', ' + liczba(D.gole) + ' ' + odm(D.gole, 'gol', 'gole', 'goli') : '') + '.' });
(D.top || []).slice(0, 5).forEach((z, i) => zd.push({ t: 2.5 + i * 1.9, tekst: String(z.nazwisko || '').split(' ').slice(-1)[0] + (opis(z.opis) ? ', ' + opis(z.opis) : '') + '.', wiersz: i }));
zd.push({ t: 12.55, tekst: 'Stranieri kropka com kropka pe el.' });
fs.writeFileSync(cel, JSON.stringify(zd, null, 1));
console.log(zd.map(z => z.t.toFixed(2) + '  ' + z.tekst).join('\n'));
