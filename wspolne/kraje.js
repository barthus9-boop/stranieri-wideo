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
  'Indie': ['IN', 'W INDIACH', 'h', ['#FF9933', '#FFFFFF', '#138808']],   /* 16.78 — Zwoliński (East Bengal, ISL): bez tego wpisu rolka nie miała flagi ani lotu z Polski */
  'Arabia Saudyjska': ['SA', 'W ARABII SAUDYJSKIEJ', 'h', ['#006C35', '#FFFFFF', '#006C35']],
  'Katar': ['QA', 'W KATARZE', 'v', ['#FFFFFF', '#8A1538', '#8A1538']],
  'Zjednoczone Emiraty Arabskie': ['AE', 'W ZEA', 'h', ['#00732F', '#FFFFFF', '#000000']],
  'Egipt': ['EG', 'W EGIPCIE', 'h', ['#CE1126', '#FFFFFF', '#000000']],
  'Maroko': ['MA', 'W MAROKU', 'h', ['#C1272D', '#006233', '#C1272D']]
};
const ALIASY = { 'Stany Zjednoczone': 'USA', 'ZEA': 'Zjednoczone Emiraty Arabskie', 'Korea Płd.': 'Korea Południowa', 'Macedonia': 'Macedonia Północna', 'Bośnia': 'Bośnia i Hercegowina' };

/** 15.36 — „Turcja, Turkish Cup, eliminacje” / „Włochy · Serie B” → części */
function czesci(liga) { return String(liga || '').split(/\s+·\s+|,\s+/).map(x => x.trim()).filter(Boolean); }
/** 15.36 — same rozgrywki, bez kraju i bez rundy: „Turcja, Turkish Cup, eliminacje” → „Turkish Cup”; „Włochy · Serie B” → „Serie B” */
/* 16.83 — puchary bez kraju w nazwie: „Liga Konferencji, faza ligowa” dawało „faza ligowa” (Kurowski 17 XII, nagłówek rolki).
   Gdy druga część to etap rozgrywek, a pierwsza nie jest krajem — nazwą rozgrywek jest pierwsza część. */
const ETAP = /^(faza|runda|eliminacj|grupa|play-?off|kwalifikacj|kolejka|1\/\d|[ćc]wier[ćc]|p[óo][łl]fina|fina[łl]|bara[żz])/i;
function rozgrywki(liga) {
  const c = czesci(liga);
  if (c.length > 1 && ETAP.test(c[1]) && !K[ALIASY[c[0]] || c[0]]) return c[0];
  return c.length > 1 ? c[1] : (c[0] || '');
}

/** { nazwa, kod, w, uklad, barwy } albo null, gdy to nie kraj (np. „Europa · Liga Konferencji”). */
function kraj(dane) {
  const D = dane || {}, m = D.mecz || {};
  /* najpierw kraj ligi meczu („Włochy · Serie B”); w pucharach — kraj klubu z danych serwera (`zLigi: false`) */
  /* 15.36 — serwer podaje ligę jako „Turcja, Turkish Cup, eliminacje” (przecinek), starsze dane „Włochy · Serie B” */
  const kand = [[czesci(m.liga)[0], true], [D.kraj, false], [(D.zawodnik || {}).kraj, false]];
  for (const [x, zLigi] of kand) {
    const n = ALIASY[String(x || '').trim()] || String(x || '').trim();
    if (n && K[n]) return { nazwa: n, kod: K[n][0], w: K[n][1], uklad: K[n][2], barwy: K[n][3], zLigi: zLigi, wzor: WZORY[n] || '' };
  }
  return null;
}
/** Pasy flagi jako CSS linear-gradient (twarde przejścia). */
function gradient(k, kat) {
  if (!k) return 'linear-gradient(90deg,#E11D34,#F2C14E)';
  /* 15.36 — flaga z krzyżem / godłem: mała flaga przy napisie to prawdziwy rysunek (pasy z `kat` zostają pasami barw) */
  if (k.wzor && kat == null) return 'url("data:image/svg+xml,' + encodeURIComponent(svgFlagi(k)) + '") center/cover no-repeat';
  const b = (k.wzor && PASY[k.nazwa]) || k.barwy;   /* 15.36 — pasy jednym kolorem tam, gdzie trzy pasy dałyby cudzą flagę */
  const n = b.length, st = [];
  b.forEach((c, i) => { st.push(c + ' ' + (i * 100 / n).toFixed(2) + '%', c + ' ' + ((i + 1) * 100 / n).toFixed(2) + '%'); });
  return 'linear-gradient(' + (kat != null ? kat : k.uklad === 'v' ? 90 : 180) + 'deg,' + st.join(',') + ')';
}
/** Najjaśniejsza „niebiała” barwa flagi — do akcentów (napis kraju, poświata). */
function akcent(k) {
  if (!k) return '#F2C14E';
  const jas = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11; };
  const kol = k.barwy.filter(c => { const j = jas(c); return j > 40 && j < 235; });
  return kol.sort((a, b) => jas(b) - jas(a))[0] || '#F2C14E';
}

/* ── 15.36: FLAGI Z KRZYŻEM ALBO GODŁEM (bartek 1 XII: gole Kozłowskiego w Pucharze Turcji wyglądały na ligę austriacką) ──
   Same pasy dawały cudze flagi: Turcja, Dania i Szwajcaria = Austria (czerwony-biały-czerwony), Chiny i Macedonia ≈ Hiszpania,
   Norwegia ≈ Tajlandia, krzyże nordyckie i angielski znikały. Te kraje mają rysunek (viewBox 60×40) — na mapie i w małej fladze. */
const gw = (cx, cy, r, obrot, kolor) => {   /* gwiazda pięcioramienna */
  const p = [];
  for (let i = 0; i < 10; i++) { const a = (obrot - 90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.382 : r; p.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2)); }
  return '<polygon fill="' + kolor + '" points="' + p.join(' ') + '"/>';
};
const tlo = c => '<rect width="60" height="40" fill="' + c + '"/>';
const krzyzN = (tloK, k1, k2) => tlo(tloK) + '<rect x="16" width="' + (k2 ? 9 : 7) + '" height="40" fill="' + k1 + '"/><rect y="' + (k2 ? 15.5 : 16.5) + '" width="60" height="' + (k2 ? 9 : 7) + '" fill="' + k1 + '"/>' +
  (k2 ? '<rect x="18.25" width="4.5" height="40" fill="' + k2 + '"/><rect y="17.75" width="60" height="4.5" fill="' + k2 + '"/>' : '');   /* krzyż skandynawski */
const krzyzS = (tloK, k) => tlo(tloK) + '<rect x="26" width="8" height="40" fill="' + k + '"/><rect y="16" width="60" height="8" fill="' + k + '"/>';   /* krzyż św. Jerzego */
const MALY = (cx, cy) => '<rect x="' + (cx - 1.2) + '" y="' + (cy - 4) + '" width="2.4" height="8" fill="#FF0000"/><rect x="' + (cx - 4) + '" y="' + (cy - 1.2) + '" width="8" height="2.4" fill="#FF0000"/>';
const WZORY = {
  'Turcja': tlo('#E30A17') + '<circle cx="22" cy="20" r="10" fill="#FFFFFF"/><circle cx="24.5" cy="20" r="8" fill="#E30A17"/>' + gw(35.5, 20, 5, -90, '#FFFFFF'),
  'Dania': krzyzN('#C8102E', '#FFFFFF'),
  'Szwecja': krzyzN('#006AA7', '#FECC00'),
  'Norwegia': krzyzN('#BA0C2F', '#FFFFFF', '#00205B'),
  'Finlandia': krzyzN('#FFFFFF', '#002F6C'),
  'Islandia': krzyzN('#02529C', '#FFFFFF', '#DC1E35'),
  'Wyspy Owcze': krzyzN('#FFFFFF', '#005EB9', '#EF303E'),
  'Szwajcaria': tlo('#DA291C') + '<rect x="26" y="8" width="8" height="24" fill="#FFFFFF"/><rect x="18" y="16" width="24" height="8" fill="#FFFFFF"/>',
  'Anglia': krzyzS('#FFFFFF', '#CE1124'),
  'Irlandia Północna': krzyzS('#FFFFFF', '#CE1124'),
  'Szkocja': tlo('#005EB8') + '<path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" stroke-width="7"/>',
  'Gruzja': krzyzS('#FFFFFF', '#FF0000').replace(/width="8"/, 'width="6"').replace('x="26"', 'x="27"').replace(/height="8"/, 'height="6"').replace('y="16"', 'y="17"') + MALY(13, 8.5) + MALY(47, 8.5) + MALY(13, 31.5) + MALY(47, 31.5),
  'Japonia': tlo('#FFFFFF') + '<circle cx="30" cy="20" r="12" fill="#BC002D"/>',
  'Korea Południowa': tlo('#FFFFFF') + '<path d="M20 20A10 10 0 0 1 40 20Z" fill="#CD2E3A"/><path d="M20 20A10 10 0 0 0 40 20Z" fill="#0047A0"/><circle cx="25" cy="20" r="5" fill="#CD2E3A"/><circle cx="35" cy="20" r="5" fill="#0047A0"/>' +
    '<g fill="#000000"><rect x="6" y="6" width="8" height="1.6"/><rect x="6" y="9" width="8" height="1.6"/><rect x="6" y="12" width="8" height="1.6"/><rect x="46" y="27" width="8" height="1.6"/><rect x="46" y="30" width="8" height="1.6"/><rect x="46" y="33" width="8" height="1.6"/>' +
    '<rect x="46" y="6" width="8" height="1.6"/><rect x="46" y="9" width="8" height="1.6"/><rect x="46" y="12" width="8" height="1.6"/><rect x="6" y="27" width="8" height="1.6"/><rect x="6" y="30" width="8" height="1.6"/><rect x="6" y="33" width="8" height="1.6"/></g>',
  'Chiny': tlo('#EE1C25') + gw(10, 10, 6, 0, '#FFFF00') + gw(20, 4, 2, 23, '#FFFF00') + gw(24, 8, 2, 45, '#FFFF00') + gw(24, 14, 2, 0, '#FFFF00') + gw(20, 18, 2, 21, '#FFFF00'),
  'Kanada': '<rect width="60" height="40" fill="#FFFFFF"/><rect width="15" height="40" fill="#FF0000"/><rect x="45" width="15" height="40" fill="#FF0000"/>' +
    '<polygon fill="#FF0000" points="30,7 32,11 35,10 34,16 38,13 39,15 43,14 41,19 43,20 36,25 37,27 31,26 31,32 29,32 29,26 23,27 24,25 17,20 19,19 17,14 21,15 22,13 26,16 25,10 28,11"/>',
  'Macedonia Północna': tlo('#D20000') + '<g fill="#FFE600"><polygon points="27,20 0,0 6,0"/><polygon points="33,20 60,0 54,0"/><polygon points="27,20 0,40 6,40"/><polygon points="33,20 60,40 54,40"/>' +
    '<polygon points="28,17 26,0 34,0 32,17"/><polygon points="28,23 26,40 34,40 32,23"/><polygon points="26,18 0,16 0,24 26,22"/><polygon points="34,18 60,16 60,24 34,22"/><circle cx="30" cy="20" r="6" stroke="#D20000" stroke-width="1.5"/></g>',
  'Czarnogóra': tlo('#D4AF3A') + '<rect x="2.5" y="2.5" width="55" height="35" fill="#C40308"/><circle cx="30" cy="20" r="7" fill="#D4AF3A"/>'
};
/* 15.36 — paski ozdobne (góra / dół kadru, pod napisem, nad wynikiem): bez „czerwony-biały-czerwony”, które czyta się jako Austria */
const PASY = { 'Turcja': ['#E30A17'], 'Dania': ['#C8102E'], 'Szwajcaria': ['#DA291C'], 'Japonia': ['#BC002D'], 'Chiny': ['#EE1C25'], 'Gruzja': ['#FF0000'],
  'Macedonia Północna': ['#D20000'], 'Czarnogóra': ['#C40308'], 'Anglia': ['#CE1124'], 'Irlandia Północna': ['#CE1124'] };
function svgFlagi(k) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice">' + (k && k.wzor || '') + '</svg>'; }
module.exports = { K, kraj, gradient, akcent, /* 15.36 */ WZORY, svgFlagi, czesci, rozgrywki };
