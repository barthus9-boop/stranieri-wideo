// STRANIERI — „Polacy po meczach” i „Podsumowanie dnia” w stylu E (16.52; próbki F i G zaakceptowane przez bartka 15 XII).
// Układ i oś: ../wspolne/pomeczach-e.js (hak = gwiazda bloku od 1. klatki, do 8 występów po sekundzie, w pętli, bez socjali).
// Wywołuje wypelnij.js, gdy dane.wersja = „e”; dane.tryb: „blok” (seria co 3 h) albo „dzien” (podsumowanie ~23:30).
'use strict';
const fs = require('fs');
const PE = require('../wspolne/pomeczach-e.js');

module.exports = async function wypelnijE(szablon, D, cel) {
  const { html, DL } = await PE.buduj(D, __dirname);
  fs.writeFileSync(cel, html);
  console.log('styl E (' + (D.tryb === 'dzien' ? 'podsumowanie dnia' : 'po meczach') + '), wierszy: ' + Math.min(8, (D.wiersze || []).length) + ', długość: ' + DL + ' s');
};
