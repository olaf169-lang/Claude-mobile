# Siłka Piąteczki, pamięć projektu

Apka na siłownię dla Olafa. PWA, vanilla JS (moduły ES), zero buildu, zero
frameworka, jak reszta aplikacji w tym monorepo. Opis funkcji: `README.md`.

## Gałęzie

- `claude/silka-piateczki`: gałąź robocza.
- `claude/przeglad-news-app-iqyboa`: produkcyjna, z niej publikuje się GitHub Pages
  (workflow `przeglad.yml`, krok „Dołóż pozostałe aplikacje do strony”).
  Po zmianach zmerguj roboczą do produkcyjnej i wypchnij.
- Inne katalogi to osobne projekty, nie ruszaj ich.

## Zasady

- Teksty po polsku, **bez pauz i półpauz**. Zakresy powtórzeń z krótkim `-` (8-12).
  `node narzedzia/sprawdz.mjs` to wyłapie.
- Po każdej zmianie plików podbij `POLKA` w `sw.js`, inaczej telefon trzyma starą wersję.
- Nowe zdjęcie ćwiczenia: dopisz kadr do `narzedzia/zdjecia.txt`, uruchom
  `narzedzia/zasoby.py`, dopisz oba kadry do `ZDJECIA` w `sw.js`. Sprawdzarka pilnuje zgodności.
- Nowy plik w `js/` musi trafić do `SZKIELET` w `sw.js` (sprawdzarka też to pilnuje).
- Opis techniki (ustawienie, błąd, wskazówki pro) w `js/technika.js`. Każde ćwiczenie z biblioteki
  musi mieć pełny wpis, sprawdzarka pilnuje. Ustawienie widać też na karcie w treningu.
- Logika liczenia siedzi w `logika.js` bez DOM; testy w `narzedzia/sprawdz.mjs`.

## Decyzje użytkownika (2026-11-25)

- Plan: 1 do 2 treningów w tygodniu, każdy na całe ciało, przerwa najwyżej 5 dni.
  2 serie na ćwiczenie, 7 do 15 powtórzeń. Woli hantle niż sztangę.
- **Kontuzja kolana: żadnych przysiadów z obciążeniem ani martwego ciągu.** Nogi tylko
  izolowane maszyny i ruchy z bioder (hip thrust, uginanie, wyprosty). Nie dodawaj
  przysiadów, wykroków ani martwego ciągu do planów ani zamienników.
- Cele: środek i dół klatki, szerokie barki, plecy, ręce, tył uda, ustawienie miednicy
  (przodopochylenie), ruchomość bioder i łydek.
- Motywator: rosnący koks (nie mapa mięśni). Zapis: ciężar i powtórzenia przy każdej serii.
  Dane tylko w telefonie, z kopią do pliku.
- Rozciąganie: 5 do 7 minut, 3 razy w tygodniu, bo „nienawidzi tego”, więc tryb prowadzony.

## XP (decyzja użytkownika 2026-11-25)

- XP ma rosnąć z ciężarem, powtórzeniami i trudnością ćwiczenia: `praca()` w logika.js,
  mnożniki w `TRUDNOSC` (dane.js). Każde ćwiczenie z biblioteki musi mieć wpis
  (sprawdzarka pilnuje). Pierwsze poziomy szybko, kolejne coraz dłużej.
- Na każdym ćwiczeniu widoczny napis partii (klasa `.partia`), nie tylko kolor.

## Kolejność ćwiczeń (2026-11-26)

- Zasady opisane nad `PLANY_START` w dane.js. Użytkownik wprost chce kolejności od dużych
  partii do małych: klatka i plecy, pośladki i tył uda, barki, ręce, brzuch. Wielostawowe
  przed izolacjami, pchanie na zmianę z ciąganiem. Sprawdzarka pilnuje tej kolejności.
- Hip thrust usunięty z planu A (2026-11-26): na siłowni użytkownika nie ma maszyny, a sztangi
  na biodrach nie chce. W obu planach są wyprosty na ławce rzymskiej. Nie wracaj do hip thrustu.
- Wznosy bokiem: użytkownik chce w bramie, stojąc, jednorącz, z mankietem na nadgarstek,
  osobno lewa i prawa (2026-11-26). W obu planach `wznosy-mankiet` z `strony: true`:
  każda seria to dwa wpisy L i P, przerwa dopiero po prawej, trudność ×2 (ciężar na jedną rękę).
- Zmieniając plany startowe, dopisz poprzednią wersję do `PLANY_STARE`, żeby nietknięte
  plany w telefonie podmieniły się same.

## Pomiary (2026-11-28)

- Zakładka Pomiary (`ekran-pomiary.js`), definicje w `POMIARY` i `GRUPY_POMIAROW` (dane.js).
  Liczby z wagi Huawei użytkownik przepisuje ręcznie (Huawei Zdrowie nie ma prostego eksportu).
- Najświeższa zapisana waga nadpisuje `ustawienia.masaCiala`, czyli XP za dipy i podciąganie.
- `cel` pomiaru: kierunek dobry dla celów użytkownika (biodra i talia w dół, barki, klatka,
  ramię, mięśnie w górę). Zmiana w tę stronę jest zielona.

## Przypomnienia push (od 2026-11-25, prośba użytkownika)

- Projekt Firebase `jaka-to-piosenka-8ca81` (wspólny z jaka-to-melodia i piateczka).
  Funkcja `silkaPrzypomnienie` i reguły `silkaPrzypomnienia` siedzą w `jaka-to-melodia/`
  (`functions/index.js`, `firestore.rules`), bo jeden projekt = jeden zestaw.
- **Nie da się ich wdrożyć z sandboksa.** Użytkownik musi raz puścić
  `firebase deploy --only functions,firestore:rules` z katalogu jaka-to-melodia.
  Jak ruszasz funkcję albo reguły, przypomnij mu o tym wprost.
- Ping po 4, 5 i 7 dniach o 17:00 Warszawa, potem cisza do kolejnego treningu.

## Wygląd

- Żeliwo i kreda: tło `#1F2329`, tekst `#EFECE6`. Kolory wyłącznie z tarcz olimpijskich
  i każdy coś znaczy: obszar mięśni (klatka czerwień, plecy błękit, barki żółć,
  pośladki i tył uda zieleń, ręce biel, brzuch chrom), zrobiona seria (zieleń).
- Czcionki: Barlow Condensed (nagłówki, liczby) i Barlow (tekst), lokalnie w `fonts/`,
  bo na siłowni bywa brak zasięgu.
- Koks składa się z osobnych brył z obrysem; całość liczona z `masa` (0..1) i `poza` (0..1).
  Gdy coś w nim poprawiasz, zrób zrzut dla masy 0, 0,5 i 1 w obu pozach.

## Opis rozciągania (2026-11-29)

- Każda pozycja ma dokładny opis w `ROZCIAGANIE_OPIS` (technika.js): po co, kroki,
  co czuć, błędy, wersja przy kolanie, łatwiej albo mocniej. Sprawdzarka pilnuje
  kompletu. Arkusz `szczegolyRozciagania` (arkusze.js) otwiera się z listy
  i z przycisku „Jak to zrobić?” w trybie prowadzonym, który najpierw pauzuje zegar.

## Przedramię (2026-12-05)

- Prośba użytkownika: od miesiąca ciągnie go od wewnętrznej strony łokcia przez całe
  przedramię. Na ekranie Rozciąganie pod sesją na nogi jest osobna sesja „Przedramię”
  (`PRZEDRAMIE` w dane.js, opisy w `PRZEDRAMIE_OPIS` i `ZASADY_PRZEDRAMIENIA` w technika.js).
  Około 5 minut, ten sam tryb prowadzony. `serie` na pozycji powtarza ją w trybie prowadzonym.
- Zakończone sesje lądują w `s.przedramie`, dają `XP.przedramie` i nie wliczają się
  do 3 sesji rozciągania w tygodniu. Zamiast „Przy kolanie” opis ma pole `stop`.
