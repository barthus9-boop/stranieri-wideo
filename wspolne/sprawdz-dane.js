// sprawdz-dane.js — 15.40: SPRAWDZENIE DANYCH ROLKI PRZED RENDEREM (GitHub Actions, krok „Dane rolki”).
// Do 15.39 złe albo niepełne dane wychodziły dopiero w połowie renderu (minuty maszyny i brak rolki).
// Teraz: zły JSON, brak pól, zły typ albo podejrzanie długi napis → błąd od razu, z listą problemów.
// Użycie: node ../wspolne/sprawdz-dane.js dane.json <katalog-szablonu>
// Bez sieci, bez zależności. Pola opcjonalne (wariant, wczoraj, glos, foto…) — sprawdzane tylko, gdy są.
'use strict';
const fs = require('fs');
const [, , plik, kat] = process.argv;
const bledy = [];
let D = null;
try { D = JSON.parse(fs.readFileSync(plik, 'utf8')); } catch (e) { console.error('dane.json: to nie jest poprawny JSON — ' + e.message); process.exit(1); }
if (!D || typeof D !== 'object' || Array.isArray(D)) { console.error('dane.json: oczekiwany obiekt'); process.exit(1); }
if (fs.statSync(plik).size > 200 * 1024) bledy.push('dane.json większy niż 200 KB');

const napis = (v, gdzie, max, wymagany) => {
  if (v == null || v === '') { if (wymagany) bledy.push(gdzie + ': brak'); return; }
  if (typeof v !== 'string' && typeof v !== 'number') { bledy.push(gdzie + ': oczekiwany napis'); return; }
  if (String(v).length > (max || 300)) bledy.push(gdzie + ': za długie (' + String(v).length + ' znaków, max ' + (max || 300) + ')');
};
const liczba = (v, gdzie, wymagana) => {
  if (v == null || v === '') { if (wymagana) bledy.push(gdzie + ': brak'); return; }
  if (!isFinite(+v)) bledy.push(gdzie + ': oczekiwana liczba');
};
const adres = (v, gdzie) => { if (v && !/^(https:\/\/|assets\/)[^\s"'<>]{1,600}$/.test(String(v))) bledy.push(gdzie + ': adres musi zaczynać się od https:// (bez spacji i cudzysłowów)'); };
const lista = (v, gdzie, min, max) => {
  if (!Array.isArray(v)) { bledy.push(gdzie + ': oczekiwana lista'); return []; }
  if (v.length < (min || 0)) bledy.push(gdzie + ': za mało pozycji (' + v.length + ')');
  if (max && v.length > max) bledy.push(gdzie + ': za dużo pozycji (' + v.length + ', max ' + max + ')');
  return v;
};
const sociale = v => { if (v == null) return; lista(v, 'sociale', 0, 8).forEach((s, i) => { napis(s && s.siec, 'sociale[' + i + '].siec', 20, true); napis(s && s.nazwa, 'sociale[' + i + '].nazwa', 60, true); }); };
const zawodnik = (z, gdzie) => {
  if (!z || typeof z !== 'object') { bledy.push(gdzie + ': brak'); return; }
  if (!z.nazwa && !z.nazwisko) bledy.push(gdzie + ': brak nazwiska');
  ['imie', 'nazwisko', 'nazwa', 'klub', 'inicjaly'].forEach(k => napis(z[k], gdzie + '.' + k, 120));
  if (z.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(z.instagram)) bledy.push(gdzie + '.instagram: zła nazwa konta');
  adres(z.herb, gdzie + '.herb'); adres(z.foto, gdzie + '.foto');
};
const mecz = (m, gdzie) => {
  if (!m || typeof m !== 'object') { bledy.push(gdzie + ': brak'); return; }
  napis(m.home, gdzie + '.home', 80, true); napis(m.away, gdzie + '.away', 80, true); napis(m.liga, gdzie + '.liga', 160);
  liczba(m.hg, gdzie + '.hg', true); liczba(m.ag, gdzie + '.ag', true);
  if (m.nasz && m.nasz !== 'home' && m.nasz !== 'away') bledy.push(gdzie + '.nasz: home albo away');
  adres(m.homeHerb, gdzie + '.homeHerb'); adres(m.awayHerb, gdzie + '.awayHerb');
};

const rodzaj = String(D.rodzaj || kat || '');
if (D.wariant != null && D.wariant !== '' && D.wariant !== 'A' && D.wariant !== 'B') bledy.push('wariant: A, B albo brak');
if (D.glos != null && D.glos !== '' && !/^(marek|zofia|darkman|gosia|g:[A-Za-z]{2,20})$/.test(D.glos)) bledy.push('glos: nieznany głos');   /* 15.75 — g:<Głos> = Gemini przez serwer */
sociale(D.sociale);
/* 15.44 — gol-tiktok: te same dane co gol-polaka + opcjonalny `hak` (tekst pierwszej sekundy) */
if (D.hak != null) { if (typeof D.hak !== 'object' || Array.isArray(D.hak)) bledy.push('hak: oczekiwany obiekt { l1, l2, l3 }'); else ['l1', 'l2', 'l3'].forEach(k => napis(D.hak[k], 'hak.' + k, 60)); }
if (D.zawodnik && D.zawodnik.numer != null && !/^\d{1,2}$/.test(String(D.zawodnik.numer))) bledy.push('zawodnik.numer: liczba 1–99');
/* 15.45 — asysta-tiktok: dane jak asysta-polaka */
if (rodzaj === 'gol-polaka' || rodzaj === 'asysta-polaka' || rodzaj === 'gol-tiktok' || rodzaj === 'asysta-tiktok') {
  zawodnik(D.zawodnik, 'zawodnik'); mecz(D.mecz, 'mecz'); napis(D.minuta, 'minuta', 8, rodzaj !== 'asysta-polaka' && rodzaj !== 'asysta-tiktok');
  if (D.ktory != null) liczba(D.ktory, 'ktory');
  if (D.wersja != null && D.wersja !== '' && !/^e$/i.test(String(D.wersja))) bledy.push('wersja: tylko "e" (albo brak)');   /* 16.51 — gol / asysta w stylu E */
  if (D.sezon != null && typeof D.sezon !== 'object') bledy.push('sezon: oczekiwany obiekt');
  /* 16.73 — gol z asystą naszego(-ej): { nazwa, nazwisko?, instagram? } (opcjonalne) */
  if (D.asystent != null) { if (typeof D.asystent !== 'object' || Array.isArray(D.asystent)) bledy.push('asystent: oczekiwany obiekt'); else { napis(D.asystent.nazwa, 'asystent.nazwa', 120, true); napis(D.asystent.nazwisko, 'asystent.nazwisko', 120); if (D.asystent.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(D.asystent.instagram)) bledy.push('asystent.instagram: zła nazwa konta'); } }
} else if (rodzaj === 'kto-dzis-gra' || rodzaj === 'kto-dzis-tiktok') {   /* 15.48 — wariant TikToka: te same dane */
  napis(D.data, 'data', 60, true); napis(D.tytul1, 'tytul1', 20); napis(D.tytul2, 'tytul2', 20);   /* 15.51 — „Kto gra w weekend” */
  lista(D.lista, 'lista', 1, 40).forEach((x, i) => { napis(x && x.klub, 'lista[' + i + '].klub', 80, true); napis(x && x.rywal, 'lista[' + i + '].rywal', 80); napis(x && x.godz, 'lista[' + i + '].godz', 8); adres(x && x.herb, 'lista[' + i + '].herb'); adres(x && x.herbRywala, 'lista[' + i + '].herbRywala'); });
} else if (rodzaj === 'krzyzowka-5s') {   /* 15.72 — „Masz 5 sekund”: Stories z odsłoną (slowo, klub…), TikTok bez (tylko liczba liter i pierwsza) */
  napis(D.def, 'def', 160, true); liczba(D.litery, 'litery', true);
  if (D.litery != null && !(+D.litery >= 3 && +D.litery <= 12)) bledy.push('litery: 3–12');
  if (!/^[A-ZĄĆĘŁŃÓŚŹŻ]$/.test(String(D.pierwsza || ''))) bledy.push('pierwsza: jedna wielka litera');
  if (D.odslona != null && typeof D.odslona !== 'boolean') bledy.push('odslona: true albo false');
  /* 16.20 — wersja B (test A/B): numer serii, poziom, ostatnia litera, wskazówki (herb, kraj, liga — także bez odsłony) */
  if (D.wersja != null && !/^[abe]$/i.test(String(D.wersja))) bledy.push('wersja: "a", "b" albo "e"');   /* 16.51 — „e”: styl E */
  liczba(D.nr, 'nr'); napis(D.poziom, 'poziom', 12);
  if (D.ostatnia != null && D.ostatnia !== '' && !/^[A-ZĄĆĘŁŃÓŚŹŻ]$/.test(String(D.ostatnia))) bledy.push('ostatnia: jedna wielka litera');
  if (D.odslona === false) { napis(D.klub, 'klub', 80); napis(D.liga, 'liga', 80); napis(D.kraj, 'kraj', 40); adres(D.herb, 'herb'); }
  if (D.odslona !== false) {
    napis(D.slowo, 'slowo', 12, true); napis(D.klub, 'klub', 80); napis(D.liga, 'liga', 80); napis(D.kraj, 'kraj', 40); napis(D.imie, 'imie', 40); napis(D.nazwa, 'nazwa', 60); adres(D.herb, 'herb');
    if (D.slowo && String(D.slowo).length !== +D.litery) bledy.push('slowo: długość inna niż litery');
    if (D.sezon != null && typeof D.sezon !== 'object') bledy.push('sezon: oczekiwany obiekt');
  } else if (D.slowo) bledy.push('slowo: wersja bez odsłony nie może zdradzać nazwiska');
} else if (rodzaj === 'litera-po-literze') {   /* 15.74 — Stories do końca, TikTok bez 2 ostatnich liter */
  liczba(D.litery, 'litery', true);
  if (D.litery != null && !(+D.litery >= 3 && +D.litery <= 12)) bledy.push('litery: 3–12');
  const od = lista(D.odkryte, 'odkryte', 1, 12);
  od.forEach((x, i) => { if (!x || !(+x.i >= 0 && +x.i < +D.litery) || !/^[A-ZĄĆĘŁŃÓŚŹŻ]$/.test(String(x.l || ''))) bledy.push('odkryte[' + i + ']: pozycja i jedna wielka litera'); });
  lista(D.podpowiedzi, 'podpowiedzi', 1, 3).forEach((x, i) => napis(x, 'podpowiedzi[' + i + ']', 70, true));
  if (D.odslona !== false) { if (od.length !== +D.litery) bledy.push('odkryte: w Stories wszystkie litery'); napis(D.nazwa, 'nazwa', 60, true); napis(D.klub, 'klub', 80); adres(D.herb, 'herb'); }
  else if (od.length > +D.litery - 2) bledy.push('odkryte: wersja TikToka bez 2 ostatnich liter');
} else if (rodzaj === 'haslo-historia') {   /* 15.77 — nazwisko w kratkach + 2–4 fakty z bazy (Stories i TikTok, bez zagadki) */
  napis(D.slowo, 'slowo', 12, true); napis(D.nazwa, 'nazwa', 60, true); napis(D.klub, 'klub', 80); napis(D.liga, 'liga', 80); napis(D.kraj, 'kraj', 40); adres(D.herb, 'herb');
  if (D.slowo && !/^[A-ZĄĆĘŁŃÓŚŹŻ]{3,12}$/.test(String(D.slowo))) bledy.push('slowo: 3–12 wielkich liter');
  if (D.tiktok != null && typeof D.tiktok !== 'boolean') bledy.push('tiktok: true albo false');
  lista(D.fakty, 'fakty', 2, 4).forEach((x, i) => { napis(x && x.etykieta, 'fakty[' + i + '].etykieta', 24, true); napis(x && x.tekst, 'fakty[' + i + '].tekst', 64, true); napis(x && x.mow, 'fakty[' + i + '].mow', 200); });
} else if (rodzaj === 'urodziny') {   /* 16.34 — animowana Story „Urodziny dnia”: 1–3 solenizantów (pełnoletni) */
  napis(D.data, 'data', 20, true);
  lista(D.osoby, 'osoby', 1, 3).forEach((o, i) => { napis(o && o.nazwa, 'osoby[' + i + '].nazwa', 60, true); napis(o && o.klub, 'osoby[' + i + '].klub', 80, true); napis(o && o.liga, 'osoby[' + i + '].liga', 80);
    liczba(o && o.wiek, 'osoby[' + i + '].wiek', true); if (o && !(+o.wiek >= 18 && +o.wiek <= 50)) bledy.push('osoby[' + i + '].wiek: 18–50'); adres(o && o.herb, 'osoby[' + i + '].herb'); });
} else if (rodzaj === 'po-meczach') {   /* 16.36 — seria „Po meczach”: 1–6 wierszy, Polki z oznaczeniem */
  napis(D.kicker, 'kicker', 80, true); napis(D.strona, 'strona', 8);
  /* 16.52 — styl E („Polacy po meczach”, „Podsumowanie dnia”): do 8 wierszy, tryb blok / dzien, gwiazda z koszulką */
  const E = /^e$/i.test(String(D.wersja || ''));
  if (D.wersja != null && D.wersja !== '' && !E) bledy.push('wersja: tylko "e" (albo brak)');
  if (E && D.tryb != null && !/^(blok|dzien)$/.test(String(D.tryb))) bledy.push('tryb: blok albo dzien');
  if (E && D.tytul != null) { lista(D.tytul, 'tytul', 1, 2).forEach((t, i) => napis(t, 'tytul[' + i + ']', 24)); }
  if (E && D.wiecej != null) liczba(D.wiecej, 'wiecej');
  if (E && D.liczby) ['wystepy', 'gole', 'asysty', 'polki'].forEach(k => { if (D.liczby[k] != null) liczba(D.liczby[k], 'liczby.' + k); });
  if (!E && /</.test(String(D.kicker || ''))) bledy.push('kicker: bez znaczników HTML');
  lista(D.wiersze, 'wiersze', 1, E ? 8 : 6).forEach((x, i) => { if (E) adres(x && x.koszulka, 'wiersze[' + i + '].koszulka'); napis(x && x.nazwa, 'wiersze[' + i + '].nazwa', 60, true); napis(x && x.klub, 'wiersze[' + i + '].klub', 80); napis(x && x.kraj, 'wiersze[' + i + '].kraj', 40);
    napis(x && x.opis, 'wiersze[' + i + '].opis', 40); if (x && x.nota != null) liczba(x.nota, 'wiersze[' + i + '].nota'); adres(x && x.herb, 'wiersze[' + i + '].herb');
    if (x && x.mecz) { const m = x.mecz, q = 'wiersze[' + i + '].mecz.';   /* 16.38 — wynik z herbami obu drużyn */
      napis(m.home, q + 'home', 40, true); napis(m.away, q + 'away', 40, true); liczba(m.hg, q + 'hg', true); liczba(m.ag, q + 'ag', true);
      if (m.wynik && !/^[wrp]$/.test(m.wynik)) bledy.push(q + 'wynik: w, r albo p'); if (m.strona && !/^(home|away)$/.test(m.strona)) bledy.push(q + 'strona: home albo away');
      adres(m.herbH, q + 'herbH'); adres(m.herbA, q + 'herbA'); } });
} else if (rodzaj === 'sciezka-kariery') {   /* 16.66 — „Kto to? Ścieżka kariery”: 3–6 klubów z latami; nazwisko tylko z odsłoną */
  lista(D.kluby, 'kluby', 3, 6).forEach((k, i) => { napis(k && k.klub, 'kluby[' + i + '].klub', 60, true); napis(k && k.lata, 'kluby[' + i + '].lata', 12); adres(k && k.herb, 'kluby[' + i + '].herb'); });
  napis(D.nazwa, 'nazwa', 60, D.odslona !== false); napis(D.klub, 'klub', 80); napis(D.liga, 'liga', 80); napis(D.kraj, 'kraj', 40);
  if (D.odslona === false && D.nazwa) bledy.push('nazwa: wersja bez odsłony nie może zdradzać nazwiska');
} else if (rodzaj === 'kalendarz-dnia') {   /* 17.56 — „Kalendarz dnia”: 382 dni historii (nastroj: zloto | afera, opcjonalny kraj pod mapę) */
  napis(D.dzien, 'dzien', 20, true); napis(D.dataPL, 'dataPL', 40); napis(D.kategoria, 'kategoria', 60);
  if (D.nastroj != null && !/^(zloto|afera)$/.test(String(D.nastroj))) bledy.push('nastroj: zloto albo afera');
  napis(D.rok, 'rok', 10); napis(D.kraj, 'kraj', 40); napis(D.tytul, 'tytul', 120, true);
  napis(D.hook, 'hook', 220, true); napis(D.hookMow, 'hookMow', 260); napis(D.cta, 'cta', 140); napis(D.zrodlo, 'zrodlo', 160);
  if (D.hit != null && typeof D.hit !== 'boolean') bledy.push('hit: true albo false');
  if (D.tiktok != null && typeof D.tiktok !== 'boolean') bledy.push('tiktok: true albo false');
  lista(D.fakty, 'fakty', 1, 3).forEach((x, i) => { napis(x && x.etykieta, 'fakty[' + i + '].etykieta', 32, true); napis(x && x.tekst, 'fakty[' + i + '].tekst', 180, true); napis(x && x.mow, 'fakty[' + i + '].mow', 260); });
} else if (rodzaj === 'transfer-polaka') {   /* 17.57 — „Transfer Polaka” (wyjazd z Polski, zmiana za granicą, powrót) */
  if (D.kierunek != null && !/^(pl-zagr|zagr-zagr|zagr-pl)$/.test(String(D.kierunek))) bledy.push('kierunek: pl-zagr, zagr-zagr albo zagr-pl');
  if (D.zawodnik) zawodnik(D.zawodnik, 'zawodnik');
  napis(D.zKlubu, 'zKlubu', 80, true); napis(D.doKlubu, 'doKlubu', 80, true);
  napis(D.zKraj, 'zKraj', 40); napis(D.doKraj, 'doKraj', 40); napis(D.doLiga, 'doLiga', 100);
  adres(D.zHerb, 'zHerb'); adres(D.doHerb, 'doHerb');
  napis(D.typOpis, 'typOpis', 60); napis(D.kwota, 'kwota', 40); napis(D.umowaDo, 'umowaDo', 40);
  napis(D.hook, 'hook', 220); napis(D.cta, 'cta', 140); napis(D.zrodlo, 'zrodlo', 160);
  if (D.sezon != null && typeof D.sezon !== 'object') bledy.push('sezon: oczekiwany obiekt');
} else if (rodzaj === 'news-tiktok') {
  napis(D.tytul, 'tytul', 200, true); napis(D.lead, 'lead', 600); napis(D.zrodlo, 'zrodlo', 120); adres(D.foto, 'foto');
  if (D.nastroj != null && !/^(zloto|afera)$/.test(String(D.nastroj))) bledy.push('nastroj: zloto albo afera');
} else {   /* polacy-dnia (domyślny szablon) i 15.51 polacy-dnia-tiktok — te same dane */
  napis(D.data, 'data', 40, true); liczba(D.naszych, 'naszych');
  lista(D.top, 'top', 1, 10).forEach((z, i) => { napis(z && z.nazwisko, 'top[' + i + '].nazwisko', 80, true); napis(z && z.klub, 'top[' + i + '].klub', 80); napis(z && z.opis, 'top[' + i + '].opis', 120); adres(z && z.herb, 'top[' + i + '].herb'); });   /* 16.27 — herb klubu */
  if (D.wczoraj != null && typeof D.wczoraj !== 'boolean') bledy.push('wczoraj: true albo false');
}
/* 16.51 — styl E (zgadywanki): pozycja, wiek, koszulka z nazwiskiem (tylko z odsłoną — inaczej zdradza odpowiedź) */
if (rodzaj === 'krzyzowka-5s' || rodzaj === 'litera-po-literze' || rodzaj === 'haslo-historia' || rodzaj === 'sciezka-kariery') {   /* 16.66 — także „Ścieżka kariery” */
  if (rodzaj !== 'krzyzowka-5s' && D.wersja != null && !/^e$/i.test(String(D.wersja))) bledy.push('wersja: tylko "e" (albo brak)');
  napis(D.pozycja, 'pozycja', 14); if (D.wiek != null && D.wiek !== 0) { liczba(D.wiek, 'wiek'); if (!(+D.wiek >= 15 && +D.wiek <= 50)) bledy.push('wiek: 15–50'); }
  adres(D.koszulka, 'koszulka');
  if (D.koszulka && D.odslona === false) bledy.push('koszulka: wersja bez odsłony nie może zdradzać nazwiska');
}
if (bledy.length) { console.error('Dane rolki „' + rodzaj + '” — ' + bledy.length + ' problem(ów):\n- ' + bledy.join('\n- ')); process.exit(1); }
console.log('Dane rolki „' + rodzaj + '”: w porządku');
