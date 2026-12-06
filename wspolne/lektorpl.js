// STRANIERI — wspólne zdania lektora (15.75): liczby i minuty słownie po polsku, żeby lektor nie czytał cyfr po swojemu.
// Używają: asysta-polaka, asysta-tiktok, krzyzowka-5s, litera-po-literze (gol-polaka i gol-tiktok mają swoje kopie od 14.89).
// Lektor jest tylko wtedy, gdy serwer poda głos Gemini (`dane.glos` = „g:<Głos>”); bez tego szablony robią rolkę jak dotąd.
const JED = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście'];
const DOP = ['zera', 'jednego', 'dwóch', 'trzech', 'czterech', 'pięciu', 'sześciu', 'siedmiu', 'ośmiu', 'dziewięciu', 'dziesięciu'];
const PORZ = ['', 'pierwszy', 'drugi', 'trzeci', 'czwarty', 'piąty', 'szósty', 'siódmy', 'ósmy', 'dziewiąty', 'dziesiąty', 'jedenasty', 'dwunasty', 'trzynasty', 'czternasty', 'piętnasty'];
const PORZ_Z = ['', 'pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma', 'dziewiąta', 'dziesiąta', 'jedenasta', 'dwunasta', 'trzynasta', 'czternasta', 'piętnasta'];
const PORZ_M = ['', 'pierwszej', 'drugiej', 'trzeciej', 'czwartej', 'piątej', 'szóstej', 'siódmej', 'ósmej', 'dziewiątej'];
const DZ_M = { 1: 'dziesiątej', 2: 'dwudziestej', 3: 'trzydziestej', 4: 'czterdziestej', 5: 'pięćdziesiątej', 6: 'sześćdziesiątej', 7: 'siedemdziesiątej', 8: 'osiemdziesiątej', 9: 'dziewięćdziesiątej' };
const NAST = ['dziesiątej', 'jedenastej', 'dwunastej', 'trzynastej', 'czternastej', 'piętnastej', 'szesnastej', 'siedemnastej', 'osiemnastej', 'dziewiętnastej'];

/** Czy jest lektor: głos Gemini z danych serwera. */
const jestGlos = D => /^g:[A-Za-z]{2,20}$/.test(String((D && D.glos) || ''));
/** „23” → „dwudziestej trzeciej minucie”; „45+2” → „doliczonym czasie”. */
function minuta(t) {
  if (/\+/.test(String(t || ''))) return 'doliczonym czasie';
  const n = parseInt(String(t || ''), 10); if (!(n > 0 && n <= 90)) return n > 90 ? 'dogrywce' : '';
  if (n < 10) return PORZ_M[n] + ' minucie'; if (n < 20) return NAST[n - 10] + ' minucie';
  const d = Math.floor(n / 10), j = n % 10;
  return DZ_M[d] + (j ? ' ' + PORZ_M[j] : '') + ' minucie';
}
const liczba = n => (n >= 0 && n < JED.length ? JED[n] : String(n));
const dop = n => (n >= 0 && n < DOP.length ? DOP[n] : String(n));
/** „Jest dwa do jednego.” */
const wynik = (hg, ag) => (hg === '' || hg == null || ag === '' || ag == null) ? '' : 'Jest ' + liczba(+hg) + ' do ' + dop(+ag) + '.';
/** 3, 'asysta' → „trzecia asysta”; 3, 'gol' → „trzeci gol”. */
const ktory = (n, co) => n > 0 && n < PORZ.length ? (co === 'asysta' ? PORZ_Z[n] : PORZ[n]) + ' ' + co : '';
/** Zapis zdań lektora (t — sekunda startu na osi rolki) i długości rolki dla lektor/sklej.js. */
function zapisz(fs, plik, zdania, dlugosc) {
  const zd = zdania.filter(z => z && z.tekst).map(z => Object.assign({ t: +(+z.t).toFixed(2), tekst: String(z.tekst).replace(/\s+/g, ' ').trim().slice(0, 240) },
    /* 15.85 — napis ekranowy (cyfry zamiast słów); false — zdanie bez napisu */ z.napis === false ? { napis: false } : z.napis ? { napis: String(z.napis).replace(/\s+/g, ' ').trim().slice(0, 240) } : {}));
  fs.writeFileSync(plik, JSON.stringify(zd, null, 1));
  fs.writeFileSync('dlugosc.txt', String(dlugosc));
  console.log('lektor:\n' + zd.map(x => x.t.toFixed(2) + '  ' + x.tekst).join('\n'));
  return zd;
}
/** Ścieżka lektora w szablonie (gdy workflow ją zrobił). */
const audio = (fs, dl) => fs.existsSync('assets/lektor.wav') ? '<audio id="lektor" src="assets/lektor.wav" data-start="0" data-duration="' + dl + '" data-track-index="9" data-volume="1"></audio>' : '';

module.exports = { jestGlos, minuta, liczba, dop, wynik, ktory, zapisz, audio };
