# Rolki STRANIERI — render na GitHub Actions (14.81)

Serwer ma 2 GB RAM, 1 rdzeń i nie ma ffmpeg ani Chromium, więc **wideo renderuje GitHub**, a nie serwer.

1. Serwer o 23:50 publikuje „Polacy dnia” (X, Bluesky, karuzela i Stories na IG).
2. 3 minuty później zleca render rolki: `lib/rolki.js` → `repository_dispatch` („rolka”) z danymi.
3. GitHub renderuje `polacy-dnia/szablon.html` (HyperFrames, 15 s, 1080×1920, nasz podkład) i odsyła MP4 na `https://stranieri.com.pl/api/wideo/rolka`, z sekretem w nagłówku.
4. Serwer zapisuje plik i publikuje rolkę na Instagramie. „Wstrzymaj” jest w panelu `/redakcja`, a wyłącznik STOP działa także tu.

## Jednorazowe ustawienie (bartek, ok. 10 minut)

1. **GitHub:** utwórz **prywatne** repo, np. `stranieri-wideo`. Wgraj do niego:
   - zawartość tego katalogu `wideo/` (katalog `polacy-dnia/` w głównym katalogu repo);
   - plik `github/rolka.yml` jako `.github/workflows/rolka.yml`.

   Nie wgrywaj kluczy, katalogu `konfiguracja/` ani reszty strony.
2. **Sekret:** wymyśl ciąg co najmniej 24 znaków (np. z menedżera haseł).
   - W repo: Settings → Secrets and variables → Actions → New secret, nazwa `STRANIERI_SEKRET`, wartość to ten ciąg.
   - Na serwerze ten sam ciąg zapisz w `konfiguracja/wideo-sekret.txt`.
3. **Token:** GitHub → Settings → Developer settings → Fine-grained tokens → Generate.
   - Tylko to jedno repo.
   - Uprawnienia: **Contents: Read** oraz **Actions: Read and write**. Ważność: rok.
   - Na serwerze zapisz go w `konfiguracja/github.txt`, a w `konfiguracja/github-repo.txt` wpisz `właściciel/stranieri-wideo`.
4. **Próba:** w repo Actions → rolka → Run workflow. Renderuje próbkę z `dane-27-11.json` i nic nie wysyła. Plik MP4 jest w „Artifacts”.

Klucze wpisujesz tylko na serwerze, nigdy w czacie.

## Ręcznie (podgląd u siebie)

```
cd polacy-dnia && npm i hyperframes@0.9.104
node wypelnij.js szablon.html dane-27-11.json index.html
DO_NOT_TRACK=1 npx hyperframes render -o rolka.mp4
```

## Próbka z lektorem (14.82)

Workflow `lektor` (plik `github/lektor.yml` → `.github/workflows/lektor.yml`, katalog `lektor/` w głównym katalogu repo) uruchamiasz ręcznie: Actions → lektor → Run workflow.

- Robi tę samą rolkę z `dane-27-11.json` w dwóch wersjach: głos męski (`darkman`) i żeński (`gosia`).
- Lektor to **Piper** (MIT, działa bez internetu na maszynie GitHuba). Liczby czyta słownie, nazw klubów nie czyta.
- Efekt na wejściu wiersza pochodzi z **Openverse, tylko CC0**. Pole „efekt” to słowo do wyszukania, puste oznacza brak efektu.
- Nic nie wysyła na serwer. W „Artifacts” (7 dni) są 2 pliki MP4, `zdania.json`, `zrodla-dzwiekow.txt` i karty głosów.

## 14.89 — „Gol Polaka”, lektor, plansza końcowa, muzyka z Instagrama, szybszy workflow

Nowe i zmienione pliki w repo (wgraj w te same miejsca):

| w repo | z paczki |
|---|---|
| `gol-polaka/` (cały katalog: `szablon.html`, `wypelnij.js`, `dane-proba.json`, `hyperframes.json`, `meta.json`, `assets/`) | `wideo/gol-polaka/` |
| `wspolne/sociale.js` | `wideo/wspolne/sociale.js` |
| `lektor/sklej.js` | `wideo/lektor/sklej.js` |
| `polacy-dnia/szablon.html`, `polacy-dnia/wypelnij.js` | `wideo/polacy-dnia/…` |
| `.github/workflows/rolka.yml` | `wideo/github/rolka.yml` |
| `.github/workflows/lektor.yml` | `wideo/github/lektor.yml` |

- **„Gol Polaka”** (~10 s): GOL! z minutą → zawodnik (zdjęcie tylko z wolnej licencji, inaczej inicjały) → wynik przed i po golu z prawdziwymi herbami → sezon → plansza końcowa.
  Serwer zleca ją sam przy ważnym golu (top 5 lig, puchary, kadra), najwyżej 2 na dobę. Workflow wybiera szablon po `dane.rodzaj`.
- **Lektor:** Piper na maszynie GitHuba, głos z danych (`darkman` albo `gosia`, wybór w panelu: Hub → Rolki). Zdania z liczbami słownie robi `wypelnij.js`, a `lektor/sklej.js` układa je na osi czasu.
- **Plansza końcowa** obu rolek: logo, „Obserwuj nas”, Instagram, X i Bluesky, potem strona. Facebook dochodzi sam, gdy serwer go poda.
- **Muzyka:** nie ma jej w pliku MP4. Instagram dokłada ją przy publikacji z listy w panelu. Bez listy zostaje nasz podkład („Polacy dnia”) albo sam lektor („Gol Polaka”).
- **Szybciej:** pakiety npm i Piper w pamięci podręcznej GitHuba (`actions/cache`), a ffmpeg instaluje się tylko, gdy go brak.
- **Próbki głosów:** Actions → lektor → Run workflow. W „Artifacts” są 2 pliki MP4 z tą samą rolką „Gol Polaka”.
- **Próba bez wysyłki:** Actions → rolka → Run workflow, pole `szablon`: `gol-polaka` albo `polacy-dnia`.

## 14.92 — „Kto dziś gra” jako wideo w Stories

- Katalog `kto-dzis-gra/` (szablon 13 s: tytuł → do 7 meczów dnia z godziną, herbem i rywalem → plansza końcowa z socialami; nasz podkład).
- Serwer zleca render o 9:00 (`dane.rodzaj = "kto-dzis-gra"`, klucz `ig:rolka-dzis:x:dzis:RRRR-MM-DD`); MP4 wraca na `/api/wideo/rolka` i idzie w Stories jako wideo.
- Gdy wideo nie wróci w 30 min, w Stories idzie zwykła plansza (zapas). Przełącznik: Hub → Automaty → „»Kto dziś gra« jako wideo w Stories”.
- Do repo: katalog `kto-dzis-gra/` (z `assets/`) i nowy `.github/workflows/rolka.yml`.

## 15.31 — rolka gola v2 i Story „Asysta Polaka” (wybory bartka 30 XI)

Nowe i zmienione pliki w repo (wgraj w te same miejsca; najpierw `wspolne/`, potem reszta):

| w repo | z paczki |
|---|---|
| `wspolne/kraje.js`, `wspolne/mapa.js`, `wspolne/mapa.json` | `wideo/wspolne/…` |
| `gol-polaka/szablon.html`, `gol-polaka/wypelnij.js` | `wideo/gol-polaka/…` |
| `asysta-polaka/` (`szablon.html`, `wypelnij.js`, `dane-proba.json`, `hyperframes.json`, `meta.json`) | `wideo/asysta-polaka/` |
| `lektor/sklej.js` | `wideo/lektor/sklej.js` |
| `.github/workflows/rolka.yml` | `wideo/github/rolka.yml` |

- **„Gol Polaka” v2 (~12 s):** intro „GOL POLAKA WE WŁOSZECH” z mapą (Polska → kraj w barwach flagi, pinezka; Europa, a dalej świat),
  GOL! z minutą, koszulka z obrotem, licznik „3. gol w lidze” (bęben liczb, kropki), wynik z herbami wlatującymi z boków; mapa zostaje przygaszona w tle,
  pasy flagi u góry i u dołu. Kraj z nazwy ligi („Włochy · Serie B”); w pucharach duży napis to rozgrywki (mecz mógł być gdzie indziej). Bez kraju — jak dawniej, ~10 s.
- **Mapa:** kontury Natural Earth 1:110m (domena publiczna) przez `world-atlas` 2.0.2, przeliczone raz do `wspolne/mapa.json` (113 KB). Bez pobierania w trakcie renderu.
- **„Asysta Polaka” (~9 s, wariant A):** boisko z góry, piłka od koszulki do strzelca i do siatki, ASYSTA! z minutą, zawodnik, „4. asysta w lidze”, wynik.
  Czcionki, znak i tło bierze z `gol-polaka/assets` (krok „Wspólne zasoby (asysta)”). Serwer 15.31 wrzuca film jako drugą Story po planszy.
- **Lektor:** `sklej.js` bierze długość z `dlugosc.txt` (pisze ją `wypelnij.js`), gdy rolka trwa dłużej niż 10 s.

## 15.32 — herby STRANIERI także w filmach (przełącznik „Wszędzie”)

Zmienione w repo (te same miejsca, zgodne wstecz — działają też ze starym serwerem):

| w repo | z paczki |
|---|---|
| `gol-polaka/wypelnij.js` | `wideo/gol-polaka/wypelnij.js` |
| `asysta-polaka/wypelnij.js` | `wideo/asysta-polaka/wypelnij.js` |
| `kto-dzis-gra/wypelnij.js` | `wideo/kto-dzis-gra/wypelnij.js` |
| `news-tiktok/wypelnij.js` | `wideo/news-tiktok/wypelnij.js` |

- Gdy w panelu (Herby) przełącznik „Wszędzie” stoi na **herbach STRANIERI**, serwer podaje w danych filmu adres `/herb/<id>.svg?n=…`
  (tarcza STRANIERI w barwach klubu) zamiast prawdziwego herbu. `wypelnij.js` rozpoznaje SVG po treści i zapisuje go jako `.svg`
  (z rozszerzeniem `.png` obrazek by się nie pokazał). Przy prawdziwych herbach nic się nie zmienia.

## 15.41 — standardy repo i test początku rolki gola (decyzje bartka 1 XII, noc)

> Numeracja: w commitach z nocy 1/2 XII te zmiany mają opis „15.40”. Po paczce TikToka (15.39) numery przesunęły się: system Instagrama to paczka 15.40, a te zmiany wchodzą w paczce **15.41**.

- **Akcje przypięte do wersji (SHA)** w `rolka.yml`, `lektor.yml`, `podklady.yml` — nikt nie podmieni kodu akcji pod tą samą etykietą `v4`.
  Aktualizacje proponuje **Dependabot** raz w tygodniu (`.github/dependabot.yml`) jako pull request do przejrzenia.
- **Dane sprawdzane przed renderem** (`wspolne/sprawdz-dane.js`): zły JSON, brak pól, zły typ, adres bez `https://` → błąd w kilka sekund, z listą problemów (do 15.39 wychodziło w połowie renderu).
- **Próbny render przy zmianie szablonu** (`.github/workflows/proba.yml`): zmiana w katalogu szablonu albo w `wspolne/` sama renderuje próbkę (`dane-proba.json`) przez `rolka.yml`. Nic nie idzie na serwer; MP4 w Actions → „proba” → Artifacts.
- **Kolejka per rolka**: do 15.39 wszystkie zlecenia stały w jednej kolejce `rolka` — przy kilku naraz GitHub anulował oczekujące. Teraz grupa to klucz rolki.
- **Rolka gola — wariant A / B** (`dane.wariant`): fakt od pierwszej klatki, bez mapy na wstępie. A: „GOL!” + minuta; B: „GOL!” + minuta i nazwisko, w nagłówku klub i wynik. Bez pola — dawny wstęp z mapą (zgodnie wstecz).
- **„Polacy wczoraj”** (`dane.wczoraj: true`): rano na Instagramie napis „POLACY WCZORAJ”; bez pola — „POLACY DNIA”.

## 15.41 — TikTok @stranieri_pl (2 XII)

- **Gdzie idą rolki:** Instagram (automat, jak dotąd) i **TikTok @stranieri_pl** — na start ręcznie z telefonu (1–2 filmy dziennie, wieczorem, bez lektora). Publikacja z serwera przez Content Posting API przyjdzie w kolejnej paczce; do czasu audytu TikToka takie filmy są widoczne tylko dla nas (SELF_ONLY).
- **Plansza końcowa:** `wspolne/sociale.js` zna TikToka (ikona + nazwa) i mieści do 5 kont: Instagram, TikTok, X, Bluesky (+ Facebook, gdy serwer go poda). Domyślna lista (gdy serwer nic nie poda) ma TikToka na drugim miejscu.
- **Zgodnie wstecz:** stary serwer nie wysyła TikToka w `sociale` — plansza wygląda wtedy dokładnie jak dotąd.
