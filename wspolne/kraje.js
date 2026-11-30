// STRANIERI — kraje w rolkach (15.31): kod na mapie, „W KRAJU” (miejscownik do napisu „GOL POLAKA WE WŁOSZECH”) i barwy flagi.
// Flaga to pasy: v = pionowe, h = poziome (uproszczenie; bez godeł i krzyży — tylko barwy).
// Kraj bierze się z `kraj` w danych (serwer od 15.31), a w starszych danych z „Kraj · Liga” w mecz.liga.
const K = {
  'Niemcy': ['DE', 'W NIEMCZECH', 'h', ['#111111', '#DD0000', '#FFCE00']],
  'Anglia': ['ENG', 'W ANGLII', 'h', ['#FFFFFF', '#CE1124', '#FFFFFF']],
  'Szkocja': ['SCO', 'W SZKOCJI', 'h', ['#005EB8', '#FFFFFF', '#005EB8']],
  'Walia': ['WAL', 'W WALII', 'h', ['#FFFFFF', '#00B140']],
  'Irlandia Północna': ['NIR', 'W IRLANDII PÓŁNOCNEJ', 'h', ['#FFFFFF', '#CE1124', '#FFFFFF']],
  'Włochy': ['IT', 'WE WŁOSZECH', 'v', ['#009246', '#FFFFFF', '#CE2B37']],
  'Hiszpania': ['ES', 'W HISZPANII', 'h', ['#AA151B', '#F1BF00', '#F1BF00', '#AA151B']],
  'Francja': ['FR', 'WE FRANCJI', 'v', ['#0055A4', '#FFFFFF', '#EF4135']],
  'Portugalia': ['PT', 'W PORTUGALII', 'v', ['#006600', '#FF0000', '#FF0000']],
  'Holandia': ['NL', 'W HOLANDII', 'h', ['#AE1C28', '#FFFFFF', '#21468B']],
  'Belgia': ['BE', 'W BELGII', 'v', ['#000000', '#FDDA24', '#EF3340']],
  'Austria': ['AT', 'W AUSTRII', 'h', ['#ED2939', '#FFFFFF', '#ED2939']],
  'Szwajcaria': ['CH', 'W SZWAJCARII', 'h', ['#DA291C', '#FFFFFF', '#DA291C']],
  'Czechy': ['CZ', 'W CZECHACH', 'h', ['#FFFFFF', '#D7141A', '#11457E']],
  'Słowacja': ['SK', 'NA SŁOWACJI', 'h', ['#FFFFFF', '#0B4EA2', '#EE1C25']],
  'Węgry': ['HU', 'NA WĘGRZECH', 'h', ['#CE2939', '#FFFFFF', '#477050']],
  'Słowenia': ['SI', 'W SŁOWENII', 'h', ['#FFFFFF', '#005DA4', '#ED1C24']],
  'Chorwacja': ['HR', 'W CHORWACJI', 'h', ['#FF0000', '#FFFFFF', '#171796']],
  'Serbia': ['RS', 'W SERBII', 'h', ['#C6363C', '#0C4076', '#FFFFFF']],
  'Bośnia i Hercegowina': ['BA', 'W BOŚNI I HERCEGOWINIE', 'v', ['#002395', '#FECB00', '#002395']],
  'Czarnogóra': ['ME', 'W CZARNOGÓRZE', 'h', ['#C40308', '#D4AF3A', '#C40308']],
  'Albania': ['AL', 'W ALBANII', 'h', ['#E41E20', '#000000', '#E41E20']],
  'Kosowo': ['XK', 'W KOSOWIE', 'h', ['#244AA5', '#D0A650', '#244AA5']],
  'Macedonia Północna': ['MK', 'W MACEDONII PÓŁNOCNEJ', 'h', ['#D20000', '#FFE600', '#D20000']],
  'Rumunia': ['RO', 'W RUMUNII', 'v', ['#002B7F', '#FCD116', '#CE1126']],
  'Mołdawia': ['MD', 'W MOŁDAWII', 'v', ['#0046AE', '#FFD200', '#CC092F']],
  'Bułgaria': ['BG', 'W BUŁGARII', 'h', ['#FFFFFF', '#00966E', '#D62612']],
  'Grecja': ['GR', 'W GRECJI', 'h', ['#0D5EAF', '#FFFFFF', '#0D5EAF', '#FFFFFF', '#0D5EAF']],
  'Cypr': ['CY', 'NA CYPRZE', 'h', ['#FFFFFF', '#D57800', '#FFFFFF']],
  'Turcja': ['TR', 'W TURCJI', 'h', ['#E30A17', '#FFFFFF', '#E30A17']],
  'Dania': ['DK', 'W DANII', 'h', ['#C8102E', '#FFFFFF', '#C8102E']],
  'Norwegia': ['NO', 'W NORWEGII', 'h', ['#BA0C2F', '#FFFFFF', '#00205B', '#FFFFFF', '#BA0C2F']],
  'Szwecja': ['SE', 'W SZWECJI', 'h', ['#006AA7', '#FECC00', '#006AA7']],
  'Finlandia': ['FI', 'W FINLANDII', 'h', ['#FFFFFF', '#002F6C', '#FFFFFF']],
  'Islandia': ['IS', 'NA ISLANDII', 'h', ['#02529C', '#FFFFFF', '#DC1E35', '#FFFFFF', '#02529C']],
  'Wyspy Owcze': ['FO', 'NA WYSPACH OWCZYCH', 'h', ['#FFFFFF', '#005EB9', '#EF303E', '#005EB9', '#FFFFFF']],
  'Irlandia': ['IE', 'W IRLANDII', 'v', ['#169B62', '#FFFFFF', '#FF883E']],
  'Litwa': ['LT', 'NA LITWIE', 'h', ['#FDB913', '#006A44', '#C1272D']],
  'Łotwa': ['LV', 'NA ŁOTWIE', 'h', ['#9E3039', '#9E3039', '#FFFFFF', '#9E3039', '#9E3039']],
  'Estonia': ['EE', 'W ESTONII', 'h', ['#0072CE', '#000000', '#FFFFFF']],
  'Ukraina': ['UA', 'W UKRAINIE', 'h', ['#0057B7', '#FFD700']],
  'Białoruś': ['BY', 'NA BIAŁORUSI', 'h', ['#C8313E', '#C8313E', '#4AA657']],
  'Rosja': ['RU', 'W ROSJI', 'h', ['#FFFFFF', '#0039A6', '#D52B1E']],
  'Gruzja': ['GE', 'W GRUZJI', 'h', ['#FFFFFF', '#FF0000', '#FFFFFF']],
  'Armenia': ['AM', 'W ARMENII', 'h', ['#D90012', '#0033A0', '#F2A800']],
  'Azerbejdżan': ['AZ', 'W AZERBEJDŻANIE', 'h', ['#0092BC', '#E4002B', '#00AF66']],
  'Kazachstan': ['KZ', 'W KAZACHSTANIE', 'h', ['#00AFCA', '#FEC50C', '#00AFCA']],
  'Izrael': ['IL', 'W IZRAELU', 'h', ['#FFFFFF', '#0038B8', '#FFFFFF', '#0038B8', '#FFFFFF']],
  'Luksemburg': ['LU', 'W LUKSEMBURGU', 'h', ['#EF3340', '#FFFFFF', '#00A3E0']],
  'Malta': ['MT', 'NA MALCIE', 'v', ['#FFFFFF', '#CF142B']],
  'Gibraltar': ['GI', 'NA GIBRALTARZE', 'h', ['#FFFFFF', '#FFFFFF', '#DA000C']],
  'Andora': ['AD', 'W ANDORZE', 'v', ['#10069F', '#FEDD00', '#D50032']],
  'San Marino': ['SM', 'W SAN MARINO', 'h', ['#FFFFFF', '#5EB6E4']],
  'Liechtenstein': ['LI', 'W LIECHTENSTEINIE', 'h', ['#002B7F', '#CE1126']],
  'USA': ['US', 'W USA', 'h', ['#B22234', '#FFFFFF', '#B22234', '#FFFFFF', '#3C3B6E']],
  'Kanada': ['CA', 'W KANADZIE', 'v', ['#FF0000', '#FFFFFF', '#FFFFFF', '#FF0000']],
  'Meksyk': ['MX', 'W MEKSYKU', 'v', ['#006847', '#FFFFFF', '#CE1126']],
  'Brazylia': ['BR', 'W BRAZYLII', 'h', ['#009C3B', '#FFDF00', '#002776', '#FFDF00', '#009C3B']],
  'Argentyna': ['AR', 'W ARGENTYNIE', 'h', ['#74ACDF', '#FFFFFF', '#74ACDF']],
  'Japonia': ['JP', 'W JAPONII', 'h', ['#FFFFFF', '#BC002D', '#FFFFFF']],
  'Korea Południowa': ['KR', 'W KOREI POŁUDNIOWEJ', 'h', ['#FFFFFF', '#CD2E3A', '#0047A0', '#FFFFFF']],
  'Chiny': ['CN', 'W CHINACH', 'h', ['#EE1C25', '#FFFF00', '#EE1C25']],
  'Australia': ['AU', 'W AUSTRALII', 'h', ['#012169', '#FFFFFF', '#E4002B', '#012169']],
  'Arabia Saudyjska': ['SA', 'W ARABII SAUDYJSKIEJ', 'h', ['#006C35', '#FFFFFF', '#006C35']],
  'Katar': ['QA', 'W KATARZE', 'v', ['#FFFFFF', '#8A1538', '#8A1538']],
  'Zjednoczone Emiraty Arabskie': ['AE', 'W ZEA', 'h', ['#00732F', '#FFFFFF', '#000000']],
  'Egipt': ['EG', 'W EGIPCIE', 'h', ['#CE1126', '#FFFFFF', '#000000']],
  'Maroko': ['MA', 'W MAROKU', 'h', ['#C1272D', '#006233', '#C1272D']]
};
const ALIASY = { 'Stany Zjednoczone': 'USA', 'ZEA': 'Zjednoczone Emiraty Arabskie', 'Korea Płd.': 'Korea Południowa', 'Macedonia': 'Macedonia Północna', 'Bośnia': 'Bośnia i Hercegowina' };

/** { nazwa, kod, w, uklad, barwy } albo null, gdy to nie kraj (np. „Europa · Liga Konferencji”). */
function kraj(dane) {
  const D = dane || {}, m = D.mecz || {};
  /* najpierw kraj ligi meczu („Włochy · Serie B”); w pucharach — kraj klubu z danych serwera (`zLigi: false`) */
  const kand = [[String(m.liga || '').split(' · ')[0], true], [D.kraj, false], [(D.zawodnik || {}).kraj, false]];
  for (const [x, zLigi] of kand) {
    const n = ALIASY[String(x || '').trim()] || String(x || '').trim();
    if (n && K[n]) return { nazwa: n, kod: K[n][0], w: K[n][1], uklad: K[n][2], barwy: K[n][3], zLigi: zLigi };
  }
  return null;
}
/** Pasy flagi jako CSS linear-gradient (twarde przejścia). */
function gradient(k, kat) {
  if (!k) return 'linear-gradient(90deg,#E11D34,#F2C14E)';
  const n = k.barwy.length, st = [];
  k.barwy.forEach((c, i) => { st.push(c + ' ' + (i * 100 / n).toFixed(2) + '%', c + ' ' + ((i + 1) * 100 / n).toFixed(2) + '%'); });
  return 'linear-gradient(' + (kat != null ? kat : k.uklad === 'v' ? 90 : 180) + 'deg,' + st.join(',') + ')';
}
/** Najjaśniejsza „niebiała” barwa flagi — do akcentów (napis kraju, poświata). */
function akcent(k) {
  if (!k) return '#F2C14E';
  const jas = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11; };
  const kol = k.barwy.filter(c => { const j = jas(c); return j > 40 && j < 235; });
  return kol.sort((a, b) => jas(b) - jas(a))[0] || '#F2C14E';
}
module.exports = { K, kraj, gradient, akcent };
