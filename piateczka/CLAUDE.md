# Turniej Pana Piąteczki, pamięć projektu

Badmintonowa liga wtorkowa czterech graczy. PWA, vanilla JS (moduły ES),
zero buildu, zero frameworka, jak reszta aplikacji w tym monorepo.
Pełny opis systemu i uzasadnienie każdej reguły: `README.md` obok.

## Gałęzie

- **`claude/pan-piateczki-badminton-k02uyh`**: gałąź robocza tej aplikacji.
  Po scaleniu z produkcyjną bywa usuwana: jeśli jej nie ma, utwórz ją od nowa
  od `claude/przeglad-news-app-iqyboa`.
- **`claude/przeglad-news-app-iqyboa`**: gałąź produkcyjna; dopiero po
  scaleniu tam GitHub Pages publikuje zmianę (workflow „Przegląd News -
  wydanie poranne”, krok „Dołóż pozostałe aplikacje do strony”).
  **Nie pushuj tam bez wyraźnej zgody użytkownika.**
- Monorepo, poza `piateczka/` siedzą tu inne, niepowiązane projekty
  (`web/`, `collector/`, `jaka-to-melodia/`...). Nie ruszaj ich, z jednym
  wyjątkiem niżej.

## Wyjątek: reguły Firestore leżą w cudzym katalogu

Aplikacja korzysta z **tego samego projektu Firebase** co „Jaka to Melodia”
(`jaka-to-piosenka-8ca81`), bo jeden sezon to kilkadziesiąt dokumentów.
Jeden projekt = jeden zestaw reguł, więc sekcja dla kolekcji
`piateczkaWieczory` siedzi na dole `jaka-to-melodia/firestore.rules`.

**Reguł nie da się wdrożyć z tego sandboksa.** Użytkownik musi raz puścić
`firebase deploy --only firestore:rules` ze swojego komputera. Dopóki tego
nie zrobi, zapisy są odbijane i aplikacja siedzi w trybie lokalnym
(`localStorage`): wygląda, jakby działała, ale nic nie dolatuje do reszty
ekipy. Jeśli ruszasz reguły, przypomnij mu o tym wprost.

## Zasady, które nie są przypadkowe

- **WALUTĄ SĄ ZWYCIĘSTWA** (przebudowa 2026-09-15, decyzja użytkownika).
  Kolejność w tabeli: **wygrane mecze → wygrane sety → zdobyte punkty →
  mecz bezpośredni**. Punkty STRACONE nie liczą się do tabeli w ogóle:
  „przegranie seta 15-2 waży tak samo jak przegranie go 15-13”.
  Saldo i `BONUS_WYGRANEJ` zostały **skasowane**: nie przywracaj ich.
- **Singiel i debel to DWIE OSOBNE rozgrywki**: osobna tabela, osobne
  statystyki, osobne ELO. Tryb wynika z obsady (`trybMeczu()`), nic się
  dodatkowo nie wpisuje ani nie zapisuje w dokumencie. W tabelach pokazujemy
  tylko tych, którzy w danym trybie zagrali (`r.mecze > 0`): wyraźna prośba
  użytkownika. Wyjątek: wynik wieczoru i MVP liczą wszystkie mecze razem.
- **Rodzaj gry wybiera się NA STARCIE wieczoru**, nie chowa pod „Dograj mecz”
  (prośba użytkownika 2026-09-16). Karta „W co gracie?” stoi przed składem,
  a `ukladMeczow(sklad, przesuniecie, format, tryb)` układa albo trzy deble,
  albo single każdy z każdym (karuzela round-robin w `paryKazdyZKazdym`,
  więc nikt nie gra trzech meczów pod rząd). Przy mniej niż czterech debel
  i tak schodzi na singla. Drugi rodzaj dorzuca się potem „Dograj mecz”.
- **Debel = błękit, singiel = złoto** (`--tryb-debel` / `--tryb-singiel`,
  osobne w obu motywach). Te same barwy w wyborze rodzaju, na kartach meczów
  (pasek z lewej) i w przełącznikach na Tabeli i ELO: nie rozjeżdżaj tego.
  Rozegrany mecz dostaje PEŁNY kolor trybu (`.karta-debel.rozegrany`), wyblakły
  znaczy „jeszcze nie grany”. Uwaga na pułapkę: wcześniej `.karta-mecz.rozegrany`
  nadpisywał pasek złotem i przez wyższą specyficzność (dwie klasy na jedną)
  KAŻDY rozegrany debel miał złoty pasek zamiast błękitnego. Siedziało tak
  tygodniami, wyłapane dopiero przy audycie złota 2026-11-28.
- **Format jest zmienny**: `{ setow: 1|2, doIlu: N }`, per mecz, dziedziczony
  z wieczoru (`formatMeczu()`). Stare klucze tekstowe ('3x15') mapuje
  `normalizujFormat()` w `dane.js`: nie usuwaj tego, bo w bazie siedzą
  wieczory w starym kształcie. Domyślnie 2×15; przy remisie na styku
  zawsze przewaga dwóch punktów, bez limitu, więc pola przyjmują liczby
  znacznie powyżej granicy seta.
- **ELO liczy się samymi zwycięstwami.** `wartoscWyniku()`: 2:0 → 1,0,
  2:1 → 0,85, 1:2 → 0,15, 0:2 → 0,0. Punkty w setach nie wchodzą wcale.
  Osobny rating dla debla i singla (`przelicz(wieczory, tryb)`).
  Przy nazwisku seria zwycięstw `×3 🔥` od dwóch z rzędu (`znaczekSerii`).
- **Żadnych forów.** Wyraźna decyzja użytkownika (2026-09-13): nikt nigdy
  nie dostaje punktów na start ani innych ułatwień. ELO służy wyłącznie
  do pokazania FORMY, procentowych szans par na ekranie 🏸ELO🏸.
  Samo słowo „fora/fory” ma nie występować w interfejsie.
- **Jedna definicja wygranej meczu** (sety, przy remisie różnica punktów)
  obowiązuje w tabeli, MVP i ELO. Jak ją zmieniasz, zmieniasz
  w `wynikMeczu()` i już.
- **Liczą się TYLKO mecze dograne do końca** (`meczKompletny`), nie sam fakt
  wpisania seta (`rozegrany`). Mecz w toku, np. 1:1 przed decydującym setem,
  nie dokłada zwycięstwa, punktów ani setów, dopóki się nie skończy. Bramka
  siedzi w `rekordyWieczoru` (tabela, MVP, statystyki), w `elo.js` i w pogromie
  z `rekordySezonu`. Zgłoszony bug 2026-09-21: wynik 1:1 z przewagą punktową
  liczył się jako wygrana (Piąteczka 3 W zamiast 2). `wynikMeczu().werdykt`
  dalej liczy się na bieżąco tylko do PODGLĄDU karty meczu, nie do statystyk.
  Karta zapisu liczy `zakonczone`, nie `rozegrane`, i ostrzega, że mecz w toku
  się nie policzy.
- **Sezon startuje 2026-09-15** (pierwszy wtorek), nie w październiku, decyzja
  użytkownika 2026-09-14, chcą grać od razu. `SEZON.pierwszy` w `dane.js`.
- **Tytuł (Big Boss + odznaka) po JEDNYM wtorku.** `MIN_WIECZOROW_NA_TYTUL = 1`
  w `tytuly.js`. Lider bieżącego, jeszcze niezamkniętego miesiąca pokazuje się
  od razu z odznaką i plakietką „na żywo” (klasa `.plakietka-live`); tytuł
  twardnieje z końcem miesiąca. Nie podnoś tego progu z powrotem.
- **Head-to-head i rekordy sezonu** liczy `liczenie.js` (`przeciwnicy`
  w rekordzie gracza, `rekordySezonu()`): wyprowadzone z samych wyników
  setów, bez dodatkowego wpisywania.
- **Czcionka nagłówkowa: Space Grotesk** (był Outfit): `index.html` + zmienna
  `--naglowkowy` w `styles.css`.
- **Przydomki: 3 poziomy (brąz/srebro/złoto), per-gracz, na bieżąco.**
  Liczone z sezonowych statystyk (`przydomekGracza` / `przydomkiGraczy`
  w `tytuly.js`); zawsze nosisz najlepszy, na jaki się łapiesz, a w obrębie
  poziomu rotują z wieczorami. Gracz Miesiąca NIE ma osobnego znaczka ani
  4. poziomu, jego przydomek zostaje
  w swoim kolorze, dostaje tylko poświatę w tym kolorze + koronę (`reign` w
  `godlo()`). Godła to SVG z metalicznym gradientem wg poziomu. Nazwy poziomów
  w UI po polsku (Brąz/Srebro/Złoto); id w kodzie ascii (braz/srebro/zloto).
  Kolejność w katalogu: brąz→srebro→złoto. NIE dawaj forów/4. poziomu.
- **Kolory godeł siedzą w CSS, nie w JS** (`--metal-1`/`--metal-2` na klasach
  `.godlo-braz|srebro|zloto|puste`, osobny komplet dla motywu jasnego).
  Powód: wcześniej były na sztywno w `tytuly.js` i górny stop srebra
  (#EDF3FB) miał na białej karcie kontrast **1,12:1**: odznaka była
  niewidoczna. Jak ruszasz metale, przelicz kontrast (min. 3:1 na białym).
- **Gradient godeł MUSI mieć `gradientUnits="userSpaceOnUse"`.** Domyślnie SVG
  liczy gradient względem ramki KAŻDEGO kształtu z osobna, a ramka pojedynczej
  pionowej albo poziomej kreski ma zerową szerokość lub wysokość, taki kształt
  zostaje niepomalowany i po prostu znika. Siedziało to cicho w 13 ścieżkach
  w 8 godłach (m.in. przednie skrzydło bolidu, nóżka pucharu, tułów ludka
  z Formy Kwincioka, cały gwóźdź w „Masz Wbite"). Nie wracaj do domyślnych
  jednostek; jak rysujesz prostą kreskę, sprawdź, że widać ją na zrzucie.
- **Zero pauz w tekstach.** Pauza (`U+2014`) i półpauza (`U+2013`) nie mają prawa
  pojawić się nigdzie: ani w interfejsie, ani w instrukcjach, ani w komentarzach
  czy dokumentacji. Zamiast nich idzie forma słowna (`czyli`, `bo`, `więc`, `a`,
  `to`), dwukropek, nawias albo nowe zdanie. Absolutna ostateczność to krótki
  myślnik `-`, a na pustą wartość `·`. Pełne zasady:
  `.claude/skills/bez-pauzy/SKILL.md`. Kontrola:
  `grep -rn "$(printf '\u2014')" piateczka` ma nic nie zwracać.
- **Glify rysujemy bryłą + obrysem**, nie samym cienkim konturem: wypełnienie
  gradientem na 0,18 do 0,3 krycia plus stroke 2,6, a najważniejszy detal
  (iskra, żar, oko) solidny. Sam kontur przy 56 px znikał.
- **Jeden przedmiot pod kątem bije każdą scenkę.** „Masz Wbite" przeszło przez
  młotek z gwoździem, deską, iskrami i smugami ruchu, wychodziła kamera na
  statywie albo stempel. Skończyło się na trzech kształtach: obuch, jaśniejsze
  czoło, trzonek, całość w `<g transform="rotate(45 32 32)">` (gradient jest
  `userSpaceOnUse`, więc obraca się razem z bryłą i nic nie znika). Jak glif
  nie czyta się po dwóch poprawkach, wyrzucaj elementy, nie dorzucaj.
- **Fala: asymetria i piana, bez zdobników.** Symetryczny łuk czytał się jak
  tęcza, ciasno zawinięta grzywa jak ślimak, domknięty obrys jak liść.
  Działa wzór z infografik: stroma ściana z lewej, grzywa zawinięta w prawo,
  długi ogon i osobna smuga wody pod spodem, dwie bryły, zero kresek.
- **Zwierzę składaj z osobnych brył, nie z jednej sylwetki.** Pies z „Psim
  Swędem" jako jeden ciągły kształt wyszedł żółwiem. Czytelny jest dopiero
  z kółka-łba, kufy-klina, walca-tułowia i czterech nóg osobno, wtedy widać
  szyję i opuszczony łeb (czyli węszenie).
- **FIRESTORE NIE PRZYJMUJE TABLICY W TABLICY.** Set trzymamy jako `[a, b]`,
  więc `mecz.sety` to tablica tablic i każdy zapis meczu Z WYNIKIEM leciał
  wyjątkiem jeszcze w SDK, zanim cokolwiek poszło na serwer. Wyjątek ginął
  w cichym `catch`, do bazy szła tylko pusta struktura (`sety: []`) i zamek,
  więc apka działała na localStorage, a po restarcie wyniki znikały. Kosztowało
  to kilka dni zgadywania (reguły, wyścigi, cache), zanim znalazło się źródło.
  Na granicy bazy tłumaczymy kształt: `setyDoBazy` robi `[{a, b}]`, `setyZBazy`
  wraca do `[[a, b]]`, a `polaDoBazy`/`wieczorZBazy` robią to dla całej mapy
  `mecze`. Reszta apki i kopia lokalna zostają przy `[a, b]`.
  **Jak dokładasz nowe pole do meczu albo wieczoru, sprawdź, czy nie jest
  tablicą tablic.** Tablica map (jak `zagrania`) jest OK, tablica tablic nie.
- **Błąd zapisu ma być widoczny, nie połknięty.** Każdy `catch` przy zapisie
  woła `zapisPadl()`, które przestawia kropkę łącza na „lokalnie”. Cichy
  `console.warn` ukrywał powyższy bug tygodniami. Nie wracaj do samego `warn`.
- **Migawka z serwera nie kasuje lokalnych, niepotwierdzonych zapisów.**
  `baza.js` trzyma `brudne` (mapa data -> licznik zapisów w locie). Każdy zapis
  robi `brudnyPlus`, a `brudnyMinus` dopiero po potwierdzeniu z Firestore; gdy
  zapis się odbije (np. reguły), licznik zostaje i data jest chroniona. W
  `onSnapshot` `scalZBrudnymi` dla brudnych dat zostawia wersję lokalną zamiast
  serwerowej. Bez tego świeżo wpisane wyniki znikały: zapis leciał do kolejki,
  a kolejna migawka nadpisywała `ostatnie` i localStorage pustym dokumentem
  (zgłoszony bug 2026-09-21, „wieczór Zaczęty, brak wyników"). To ratuje
  utratę w obrębie sesji; po reloadzie chroni tyle, ile jest w localStorage.
- **Ustawianie meczów NADPISUJE dokument, reszta zapisów SCALA.** `zapiszWieczor`
  ma flagę `{ zastap: true }`: `setDoc` bez `merge`, pełne nadpisanie. Używa jej
  tylko „Zatwierdź skład” (`#ustaw-mecze`). Bez tego `setDoc(merge)` scalał mapę
  `mecze` ze starą i przy ponownym ustawianiu tego samego wieczoru odżywały mecze
  z poprzedniego układu (zgłoszony bug 2026-09-20). Zapis pojedynczego meczu i
  przełączniki dalej scalają (`merge`), żeby dwie osoby mogły pisać naraz.
- **„Zatwierdź” jest ważniejsze kolorystycznie niż „Zapisz”** (prośba
  użytkownika 2026-09-20). „Zatwierdź i zamknij” to zielony wypełniony
  `.btn-zatwierdz` (biały tekst na jasnym; ciemny na ciemnym, kontrast liczony),
  „Zapisz i wyjdź” to zwykły `.btn-obrys`. Złoto zostaje przy zaszczytach, nie na
  tym przycisku.
- **Zapisany wieczór jest zamknięty.** Wyniki zapisują się na bieżąco (autosave).
  „Zapisz i wyjdź” tylko wychodzi (wieczór zostaje otwarty, wraca się do niego
  z kalendarza). „Zatwierdź i zamknij” ustawia `wieczor.zamkniety === true`; odblokowanie wymaga kodu administratora
  (`js/zamek.js`, SHA-256). Reguły Firestore przepuszczają zapis do
  zamkniętego dokumentu TYLKO gdy zdejmuje zamek i niesie prawidłowy skrót.
  **Zmiana kodu = podmiana skrótu w DWÓCH miejscach**: `js/zamek.js`
  i sekcja `piateczkaWieczory` w `jaka-to-melodia/firestore.rules`.
  Jawny kod nigdy nie trafia do repozytorium. To nie sejf i tak jest
  opisane w apce, nie udawaj, że to zabezpieczenie kryptograficzne.
- **Dopisane osoby (goście) żyją tylko w swoim wieczorze**:
  `wieczor.goscie = { gosc1: 'Michał' }`, imię czyta `imieW(wieczor, id)`.
  Poza tabelą i poza ELO. `gracz()` bez kontekstu wieczoru zwraca dla nich
  ogólne „Gość”: nigdy surowego id.
- **Przydomki: NIKT nie startuje z przydomkiem.** Poprzednia wersja dawała
  każdemu startowy, użytkownik to skasował 2026-09-15. `przydomekGracza`
  i `przydomkiGraczy` zwracają `null`, gdy nic nie pasuje; `godlo(null)`
  rysuje pustą tarczę. Katalog: 16 pozycji, brąz = pocieszne (za pech),
  srebro = solidne, złoto = wyczyn.
- **`liderId` wymaga choć jednej wygranej.** Bez tego „Hounter" (pokonałeś
  lidera) dawał się zdobyć na kimś, kto nie wygrał nic, wystarczyło, że
  reszta zagrała po jednym meczu i wypadła spod progu. Ta sama pułapka
  siedziała w przydomku za 1. miejsce w singlu, dlatego „Samotny Wilk"
  liczy się dziś z procentów (≥60% w singlu, ≤35% w deblu), a nie z miejsca
  w tabeli. Złapane testem 2026-09-16; `pasujacePrzydomki(id, wieczory)`
  pokazuje WSZYSTKIE trafione warunki, nie tylko zwycięski, bez tego
  słabszy trafiony warunek jest niewidoczny i takie wpadki przechodzą.
- **Liczba meczów jest dowolna.** `ukladMeczow(..., ile)` generuje tyle meczów,
  ile poprosisz, zapętlając wzór rotacji, więc kolejność par zostaje ta sama
  (czwórka w deblu, 5 meczów = 1-2-3-1-2). `dlugoscCyklu()` zwraca długość
  pełnej rotacji, ale to tylko podpowiedź na ekranie. Przepływ: wybór rodzaju,
  „Zatwierdź skład”, dopiero potem „Ile meczów gracie?”. Zmiana składu albo
  rodzaju cofa zatwierdzenie, bo zmienia się długość rotacji.
- **Cofanie wpisu żyje tylko w sesji.** `cofanie` w `ekran-wieczor.js` trzyma
  stany meczu SPRZED zmiany (max 20), pasek stoi nad kartami meczów i nazywa
  mecz oraz set. Czyści się przy zmianie dnia i nie pokazuje się przy zamku.
  Świadomie nie zapisujemy tego do bazy: to ma ratować literówkę sprzed chwili,
  a nie być historią zmian.
- **Nazwy w UI: „Gra” i „Forma”.** Ekran wpisywania to w menu i w tytule „Gra”
  (nie „Wieczór”), a rating to „Forma” (nie „ELO”), decyzja użytkownika
  2026-09-16. W tekstach widocznych piszemy Gra/Forma. ALE trasy (`#/wieczor`,
  `#/elo`), nazwy modułów (`ekran-wieczor.js`, `ekran-elo.js`, `elo.js`),
  klucze pomocy (`elo`, `wieczor`) i komentarze techniczne (to wciąż rating
  Elo) zostają, żeby nic nie popsuć. Słowo „wieczór” jako SESJA gry
  (np. „Zapisz wieczór”, „wynik wieczoru”, „wieczór towarzyski”) też zostaje,
  bo to co innego niż pozycja menu.
- **Noszony przydomek można wybrać ręcznie i jest to WSPÓLNE.** Gdy gracz łapie
  się na kilka, sam wskazuje, który nosi (karta gracza na „Przydomkach” i wiersz
  w tabeli, komponent `js/wybor-przydomka.js`). Wybór leci do wszystkich przez
  nowy dokument `piateczkaUstawienia/przydomki` (mapa id gracza -> id przydomka),
  obsługiwany w `baza.js` (`wybory()`, `zapiszWybor()`), z kopią w localStorage.
  `wybierz()` w `tytuly.js` respektuje wybór TYLKO gdy dany przydomek nadal się
  łapie, inaczej spada na automat (najlepszy). „Auto” czyści wybór.
  **To wymaga wdrożenia reguł Firestore** (nowy `match /piateczkaUstawienia`),
  do tego czasu wybór działa lokalnie na jednym urządzeniu i zsynchronizuje się
  po `firebase deploy --only firestore:rules`.
- **Hasła przydomków zawierają DOSŁOWNE cytaty użytkownika.** „Robisz strzał
  i miażdżysz przeciwników”, „Spaliłeś się dziś smyku za mocno”, „Forma top,
  rozjebałbyś Kwintę”, „Zapierdalasz, ale formą w dół”, „Nie pykło, ale nie
  łam się, #NiePłakał”. Wyraźna prośba, nie łagodź ich i nie parafrazuj.
- **Zmiana ksywek: świadomie NIE robiona.** Zostają Jacek/Tomek/Kafaar/
  Piąteczka na sztywno w `GRACZE` (dane.js); zmiana na życzenie = edycja w
  kodzie, bez edytora w apce (decyzja użytkownika 2026-09-15).
- **Złoto tylko przy zaszczytach, reszta to neutralny `--akcent`.** Złote
  zostaje: pierwsze miejsce, MVP, Gracz Miesiąca, Puchar, seria zwycięstw,
  poziom złota w przydomkach i logo „Pan Piąteczka” w pasku. WSZYSTKO inne
  (przycisk główny, linki, aktywna zakładka menu, wybrane chipy, kropki ⓘ,
  notki pomocy, Twój wiersz w tabeli, ramka fokusu) jedzie na tokenach
  `--akcent` / `--akcent-jasne` / `--akcent-mgla` / `--na-akcencie`.
  Akcent jest monochromatyczny i związany z tekstem: w ciemnym motywie biel,
  w jasnym atrament. Przycisk główny to więc biały guzik z granatowym tekstem
  albo atramentowy z białym. Decyzja użytkownika 2026-11-28, bo złoto było
  dosłownie wszędzie (96 użyć) i przestało cokolwiek znaczyć.
  **Dokładasz nowy element UI? Bierzesz `--akcent`, nie `--zloto`.** Złoto
  tylko wtedy, gdy element NAGRADZA kogoś za wynik. Kolor trybu singla
  (`--tryb-singiel`) to coś innego niż złoto-zaszczyt, choć wygląda podobnie:
  znacznik trybu bierze `--tryb-singiel`, nigdy `--zloto`.
- **„zmień” i inne przyciski udające link mają klasę `naglowek-link` na
  `<button>`, więc potrzebują resetu (`button.naglowek-link`).** Bez niego
  przeglądarka dokładała jasne tło i ramkę, a w ciemnym motywie biały tekst
  znikał na białym prostokącie.
- **„Rozegrany” znaczy wszędzie to samo: DOGRANY.** `wieczorRozegrany`
  i `trybyWieczoru` patrzą na `meczKompletny`, nie na sam wpisany set.
  Wcześniej wystarczył jeden set i kalendarz chwalił się „Rozegrany · singiel”
  wieczorem, z którego do tabeli, MVP i Formy nie wchodziło NIC. Wyglądało to
  jak zgubiony wynik (zgłoszone 2026-11-28, wieczór 24.11). Jest też
  `wieczorNiedograny`: coś wpisane, nic dograne. Kalendarz mówi wtedy wprost
  „Niedograny, jeszcze się nie liczy”. Dogracie decydujący set i dzień liczy
  się natychmiast, nic nie przepada.
- **Zmiana miejsca liczy się względem OSTATNIEGO dnia danego trybu.**
  `miejsceGracza(wieczory, tryb, id)` w `liczenie.js` zwraca miejsce, ilu
  sklasyfikowanych, wygrane i `zmiana` (dodatnia to awans). Debel i singiel mają
  swoje ostatnie dni, więc porównanie robi się per tryb. Bez ruchu nie rysujemy
  strzałki, żeby kafel nie szumiał.
- **Historia ELO ma punkt dla KAŻDEGO gracza w każdym liczonym dniu**, także
  dla tego, który tego dnia nie grał w danym trybie (jego rating po prostu
  stoi). Wcześniej punkt dostawali tylko ci, którym rating drgnął, więc serie
  miały różne długości, a wykres rysuje je po indeksie: wyniki lądowały pod
  złymi datami, a linie urywały się przed końcem sezonu. Najmocniej biło to
  w dniu, w którym grano i singla, i debla (zgłoszony bug 2026-11-27).
  `przelicz()` zwraca też `dni`, czyli listę dni liczonych w tym trybie, i to
  z niej `ekran-elo.js` robi oś X. **Nie licz dni osobno w ekranie**: tamten
  filtr brał mecze ledwo zaczęte, a ELO liczy tylko dograne, co znowu
  rozjeżdżało oś.
- **„Kim jesteś?” pyta przy starcie, raz, i wymaga POTWIERDZENIA.** Dwa klucze
  w localStorage, czyli per telefon: `pp:ja` (kto) i `pp:ja-potwierdzone` (ten
  telefon świadomie wskazał). Samo `pp:ja` nie wystarcza do uznania sprawy za
  załatwioną, bo wcześniejsza, pasywna karta na Starcie potrafiła je ustawić
  mimochodem i wtedy pytanie nigdy nie padało (zgłoszone 2026-11-28). „Później”
  świadomie NIE stawia ptaszka, więc arkusz wróci przy kolejnym wejściu.
  Arkusz podświetla bieżącą ksywkę.
- **„zmień” OTWIERA arkusz (`ctx.wybierzJa`), nie kasuje ksywki.** Kasowanie
  wyglądało jak znikający box: karta z wyborem renderuje się dopiero na dole
  Startu, więc po kliknięciu nic nie było widać aż do przeładowania.
  Regresja na to: `narzedzia/test-ksywka.html`, odpalana z serwera lokalnego,
  przeklikuje cały przepływ i wszystkie linie mają wyjść na TAK.
  Świadomie JEDNA zaczepka na start: podpowiedź o dymkach ⓘ czeka wtedy na
  kolejne wejście, żeby nie nachodziły na siebie.
- **Start zaczyna się od karty „Twoje statystyki”** (`kartaTwojeStaty`, prośba
  użytkownika 2026-11-29: „coś, w co każdy chce kliknąć od razu po włączeniu”).
  Godło i przydomek, miejsce w deblu i singlu (kafle z paskiem w kolorze trybu,
  medal tylko za podium), trzy liczby z sezonu (bilans, skuteczność, MVP)
  i duży przycisk do panelu z błyskiem (wyłączonym przy `prefers-reduced-motion`).
  Zastąpiła „Twoje miejsce” i kafel „Twoje statystyki” w menu. Bez ksywki prosi
  o nią w tym samym miejscu.
- **Nigdy samo „skuteczność”.** Procent ma mówić, czego dotyczy: „wygranych
  meczów” albo „wygranych setów”, z liczbą „9 z 41” pod spodem. Dwa kafle
  „skuteczność” z różnymi liczbami (22% mecze, 32% sety) myliły (2026-11-29).
- **Trzy liczby na karcie Startu to mini-kafle z grafiką**: pierścień
  skuteczności, wygrane:przegrane z paskiem zieleń/czerwień, korona MVP (złota,
  gdy MVP > 0). Same cyfry w rzędzie wyglądały blado (uwaga 2026-11-29).
- **Pasek „Ostatni wieczór” w karcie Startu** (`paskOstatniego`): wynik dnia
  (W:P), zmiana Formy w każdym granym trybie (rating z wieczorem minus bez niego)
  i 👑 MVP; prowadzi do podsumowania wieczoru. Powód: dwa wygrane deble 15.12
  „jakby się nie policzyły”, bo lider nie widział żadnej zmiany, a strzałka ▲
  z poprzedniego wieczoru znikała (2026-12-21). Liczenie było dobre: niezależne
  przeliczenie z surowych danych dało identyczną tabelę.
- **„Statystyki graczy” pod kartą Startu** (`kartaGracze`): pozostała trójka jako
  kafle (godło, miejsca D/S, pasek skuteczności), dotknięcie otwiera ich panel.
- **Podsumowanie gracza** (`js/podsumowanie-gracza.js`, czysta logika): na górze
  panelu ZAWSZE 3 mocne strony i 1-2 rzeczy do poprawy, w każdym panelu, nie
  tylko własnym (prośba użytkownika 2026-11-29). Reguły dorzucają kandydatów
  z wagą; najmocniejszy zostaje, reszta rotuje o jeden z każdym nowym
  rozegranym wieczorem (seed = liczba wieczorów). Gdy reguł brak, zapas: fakty
  z sezonu (plusy) i ogólne porady badmintonowe (uwagi). Uwagi mają być
  konkretne i do zrobienia na korcie, nie oceną. **Trzecia osoba, bez „Ty”**
  (panel czyta każdy, także cudzy; prośba 2026-11-29). Nazwiska w mianowniku
  („Trudny rywal: Tomek”), żeby nie odmieniać imion. Do reguł korzysta
  z `setyPrzewagaP` (sety przegrane na przewagi) w rekordzie gracza.
- **Statystyki gracza to JEDEN panel w całej apce** (`js/staty-gracza.js`,
  `pokazStatystyki(id, wieczory, { zakladka })`). Otwiera się z karty „Twoje
  statystyki” na górze Startu, ze skrótu tabeli, z pełnej tabeli i z rankingu
  Formy (ten od razu na sekcji „Forma”).
  Powód: liczby były w trzech miejscach pod trzema nazwami (Wyniki, Forma,
  Twoje staty), ludzie się gubili (2026-11-28 i 2026-11-29). Nazewnictwo w całej
  apce: „statystyki” (nie „staty”), „Forma” = ELO. **Jak dokładasz gdzieś listę
  graczy, zrób ją klikalną tym samym wejściem.**
- **„Co teraz” stoi NAD statystykami tylko wtedy, gdy trzeba działać**
  (`coTerazPilne`: wieczór w toku albo dziś wtorek bez wpisów). „Wieczór zapisany”
  i „Najbliższe granie” to informacja, więc idą pod statystyki jako cienki pasek
  (`kartaCoTeraz(w, { kompakt: true })`).
- **Start otwiera się od „co teraz”, nie od banera.** Duży nagłówek
  (powitanie + „Jak to działa”) jest tylko przy PIERWSZYM uruchomieniu; od
  następnego zwija się do jednej linijki (`pp:hero-zwiniety`). Stan czytany jest
  raz przy starcie modułu, więc w obrębie jednej sesji nagłówek nie skacze.
  Pod nim karta `kartaCoTeraz` z czterema stanami, od najpilniejszego: wieczór
  w toku dziś (zielona ramka, pulsująca kropka, „Wróć do wpisywania”), dziś już
  zapisany (link do podsumowania), dziś wtorek bez wpisów („Zaczynamy”) oraz
  w pozostałe dni najbliższy wtorek z odliczaniem i obsługą wolnych wtorków
  z `SEZON.wolne`. „Na żywo” jest ZIELONE, nie złote. Regresja:
  `node piateczka/narzedzia/test-co-teraz.mjs` podstawia datę i przechodzi przez
  wszystkie stany.
- **Panel statystyk to JEDNA przewijana strona z kafelkami** (wybór użytkownika
  2026-11-29, po tym, jak tabela 3-kolumnowa z ukrytymi wierszami „źle się
  czytała” i nie było widać, że coś jest schowane). Kolejno sekcje Liczby, Forma,
  Rywale, Przydomki; na górze przyklejony pasek skrótów (`.st-skroty`), który
  przewija do sekcji i podświetla bieżącą. W Liczbach przełącznik Razem / Debel /
  Singiel (wybrany w kolorze trybu) i karty tematyczne: Mecze, Sety, Punkty,
  Serie, Obecność, Z sędziowania. Kafel = duża liczba, etykieta, krótka
  podpowiedź; procenty z paskiem. Na górze w trybie miejsce i Forma, w „razem”
  MVP i Gracz Miesiąca (złoty kafel tylko, gdy jest czym się chwalić).
  **Nic nie chowamy pod przyciskiem rozwijania**: to właśnie nie działało.
  `pokazStatystyki(id, wieczory, { zakladka, tryb })`: `zakladka` przewija do
  sekcji, `tryb` wybiera kafle (Start i Tabela przekazują swój tryb).
  Arkusz daje fokus przyciskowi z `preventScroll`, bo inaczej długi arkusz
  otwierał się na samym dole.
- **Krzywa wieczoru** (`krzywaWieczoru` w `liczenie.js`): skuteczność w pierwszej
  i drugiej połowie wieczoru, z wieczorów o min. 4 dogranych meczach. Świadomie
  NIE liczy się do niczego, to ciekawostka, i zawsze pokazuje próbkę („5 z 12”),
  bo przy tych liczbach łatwo o nadinterpretację.
- **Ekran „Tytuły” nazywa się „Przydomki”** (menu dolne, nagłówek, kafel Startu;
  prośba użytkownika 2026-11-29). Trasa `#/tytuly` i nazwy plików bez zmian,
  żeby nie psuć zakładek i linków.
- **Zaznaczenie ma być widać od razu, w obu motywach.** Wybrany chip (format
  meczu, skład, zakres tabeli, sędzia, ksywka) jest PEŁNY w kolorze akcentu
  z ptaszkiem ✓, a nie lekką mgiełką. Mgiełka po przejściu na monochromatyczny
  akcent przestała się różnić od niewybranego (zgłoszone 2026-11-29). Nowy
  przełącznik: użyj `.chip.wybrany` albo daj mu równie mocną różnicę (tło + znak),
  nigdy sam odcień. W „Dograj mecz” wybrany zawodnik jest pełny w kolorze strony
  (lewa `--zielen`, prawa `--akcent`) z plakietką L/P, a pod spodem stoi słownie
  „Lewa: ... vs prawa: ...”. Pułapka: plakietka miała `background: currentColor`
  przy kolorze tła karty i znikała.
- **Ludzie na zielono, ustawienia na atramentowo.** Wybrany zawodnik (skład
  „Kto przyszedł?”, „Kim jesteś?”, sędzia, lewa strona w „Dograj mecz”) ma klasę
  `.chip-gracz` i zielone wypełnienie; format i zakres zostają w `--akcent`.
- **Nowa wersja wchodzi sama.** Telefon trzyma PWA w tle i po powrocie jej nie
  przeładowuje, więc po wdrożeniu ludzie dalej widzieli starą apkę (2026-11-29).
  `app.js`: przy każdym powrocie do apki `rej.update()`, a gdy nowy service worker
  przejmie stronę (`controllerchange`), strona sama się przeładowuje; jeśli ktoś
  coś wpisuje albo ma otwarty arkusz, czeka do wyjścia z apki. `sw.js`: instalacja
  z `cache: 'reload'`, zwykłe pliki z `cache: 'no-cache'` (nawigacji nie ruszamy).
  Dalej obowiązuje: każda zmiana plików = podbij `POLKA`.
- **Statystyki z zegarka** (od 2026-12-30, na razie zegarek Honor ma tylko
  Piąteczka). Zegarek daje raport z JEDNEJ gry, trendów nie łączy, więc robi to
  apka. Moduły: `js/zegarek.js` (pola, pięciokąt, rekordy, pierwszy raport),
  `js/zegarek-odczyt.js` (odczyt zrzutu: Tesseract.js z CDN, ładowany dopiero
  przy użyciu, plus czysta funkcja `czytajTekst`), `js/zegarek-widok.js`
  (sekcja „Z zegarka” w panelu, okno dodawania, ikona). Dane w kolekcji
  `piateczkaZegarek`, id `gracz_RRRR-MM-DD_GGMM`; bez nowej reguły Firestore
  raport zostaje na telefonie (`_lokalne`) i wysyła się sam, gdy reguła wejdzie.
  **Nazwy po polsku, nie kalki Honora** (użytkownik uczulał dwa razy):
  Podbicia = **lifty**, Przycisk zasilania = **Moc**, Przechwycenie = **Przechwyty**
  (ang. interceptions, NIE „Tempo”: poprawka użytkownika 2026-12-30), Częstotliwość
  zamachu = **częstotliwość zamachów** (to jest dobrze przetłumaczone),
  Przedłużone wymiany = **długie wymiany**, Czas aktywności = **czas w grze**,
  Inne = **płaskie i slajsy**. Dropy (znad głowy − cleary − smecze) i gra przy
  siatce z obroną z dołu (od dołu − lifty) to SZACUNEK i zawsze tak podpisane.
  Pięciokąt liczy apka jawnym wzorem (`OSIE`), stałe skalibrowane do wykresu
  zegarka z 29.12 (zmierzone: Moc 20, Obrona 40, Wytrzymałość 21, Przechwyty 61,
  Atak 60); kolejność osi jak w zegarku. Pola `hMoc`... w raporcie to pomiar
  z wykresu Honora: po kilku grach dopasuj stałe. Ikona zegarka przy KAŻDYM
  graczu na Starcie, wyszarzona bez raportów; dotknięcie otwiera sekcję, która
  wtedy proponuje „Dodaj swój pierwszy raport z zegarka”. Regresja odczytu:
  `node piateczka/narzedzia/test-zegarek.mjs` (teksty z prawdziwych zrzutów).
  Każdą grę da się otworzyć osobno: chipy dni w sekcji, lista raportów (✎ to
  poprawianie) i karta „Z zegarka tego dnia” w podsumowaniu wieczoru
  (`pokazStatystyki(..., { zakladka: 'zegarek', gra })`). Porównanie zawsze do
  średniej z POZOSTAŁYCH gier, w kaflu znaczek ▲/▼ w trzech siłach (3-10%,
  10-25%, od 25%: pełne tło); `MIARY` mówią, co jest „lepiej” (zieleń/czerwień),
  a co tylko stylem gry (szare). Nad pięciokątem lista 3 największych zmian;
  użytkownik nie był jej pewny (2026-12-30), łatwo usunąć (`coSieZmienilo`).
- **„Lista Obecności”**: brązowy przydomek za samą frekwencję, dla kogoś, kto
  bywa na min. 80% wieczorów (min. 5) przy skuteczności poniżej 35% i min. 15
  meczach. Hasło to dosłowny cytat użytkownika: „Fajnie że jesteś. Szkoda że
  tylko »jesteś«...”. Glif to kartka z dwiema linijkami i grubym ptaszkiem;
  pierwsze podejście (ławka) nie czytało się jako obecność.
- **Kolory serii na wykresach są przypisane do gracza, nie do miejsca**
  w tabeli, i przeszły walidację kontrastu i daltonizmu. Nie podmieniaj
  ich bez ponownego sprawdzenia.

- **Tryb sędziego liczy zagrania, ale NIC nie waży.** `mecz.zagrania` to lista
  `{k, kto}` z sześcioma rodzajami (`ZDARZENIA` w `sedzia.js`). Świadomie poza
  tabelą i poza ELO (decyzja użytkownika 2026-09-16): nie każdy mecz będzie
  sędziowany, więc porównywanie tych liczb byłoby nieuczciwe.
  **Sprawdzone na żywo:** pole siedzi WEWNĄTRZ `mecze.<nr>`, a reguły Firestore
  ograniczają tylko klucze najwyższego poziomu, dopisanie go nie wymagało
  wdrażania reguł od nowa. Jak dokładasz kolejne pola do meczu, masz tę samą
  swobodę; pola na poziomie dokumentu wymagają już zmiany `hasOnly`.
- **Statystyki sędziowania: tylko to, co da się policzyć uczciwie.** Z zagrań
  liczymy winnery (winner + as), błędy (aut + siatka + błąd serwisu + błąd),
  bilans i skuteczność (`wskazniki()` w `sedzia.js`). **Nie ma „% udanych
  serwisów”** i nie dopisuj go: zapisujemy tylko BŁĘDY serwisowe i asy, łącznej
  liczby serwisów nikt nie kliknie, a z samego wyniku setu nie da się jej
  wyprowadzić (trzeba by znać kolejność wymian). Procent byłby zmyślony.
- **Numer setu siedzi w zagraniu (`z.s`).** Wybiera się go chipami na ekranie
  sędziego, bo w trakcie meczu pola wyniku bywają jeszcze puste i nie da się
  go wywnioskować. Zagrania sprzed tej zmiany nie mają `s` i lecą do `bezSetu`.
- **Tryb na żywo pisze od razu, bez zatwierdzania** (decyzja użytkownika
  2026-09-17): przy otwartym mikrofonie nikt nie klika po każdej akcji.
  Poprawia się istniejącym „↶ Cofnij” i ✕ przy wpisie. WakeLock trzyma ekran,
  a `onend` restartuje silnik, bo przeglądarka urywa nasłuch sama z siebie.
- **Parser transkrypcji nigdy nie zapisuje po cichu.** `parsujTranskrypcje`
  zwraca `{ zdarzenia, nierozumiane }`, ekran pokazuje jedno i drugie, a zapis
  idzie dopiero po zatwierdzeniu. Rozpoznawanie mowy (`SpeechRecognition`)
  działa na Androidzie/Chrome; na iPhonie zostaje mikrofon z klawiatury i to
  jest w apce napisane wprost. Pliku audio nie przerobi ani apka, ani model.

## Mapa modułów

| plik | za co odpowiada |
|---|---|
| `js/dane.js` | skład, formaty, kalendarz sezonu, same stałe |
| `js/liczenie.js` | rotacja par, tryby, klasyfikacja, MVP |
| `js/elo.js` | rating osobno dla debla i singla, seria zwycięstw, szanse par |
| `js/zamek.js` | kod administratora do zapisanych wieczorów |
| `js/sedzia.js` | katalog zdarzeń, bilanse zagrań, parser polskiej transkrypcji |
| `js/ekran-sedzia.js` | ekran sędziego: klikanie, dyktowanie, podgląd parsera |
| `js/podsumowanie-gracza.js` | 3 mocne strony i 1-2 uwagi do panelu statystyk, rotacja z wieczorami |
| `js/zegarek*.js` | statystyki z zegarka: dane i pięciokąt, odczyt zrzutu, widok |
| `js/staty-gracza.js` | Jeden panel statystyk gracza dla całej apki: jedna strona, skróty sekcji, kafle |
| `js/tytuly.js` | Gracz Miesiąca, przydomki (3 poziomy, per-gracz), godła SVG z gradientem |
| `js/wybor-przydomka.js` | wspólny wybór noszonego przydomka (lista + podpięcie) |
| `js/pomoc.js` | **wszystkie** teksty regulaminu |
| `js/wykresy.js` | iskry w tabeli, wykres ELO, paleta serii |
| `js/baza.js` | Firestore + kopia w localStorage + tryb offline |
| `js/pochwal.js` | udostępnianie wieczoru (Web Share + fallback schowek) |
| `js/ekran-podsumowanie.js` | laurka wieczoru pod link `#/podsumowanie/<data>` |
| `js/ekran-sezon.js` | zbiorcze podsumowanie sezonu, gotowe do wysłania na grupę |
| `js/ekran-*.js` | po jednym module na ekran, każdy eksportuje `render()` |
| `narzedzia/ikony.py` | generator ikon PWA (bez Pillow, własny zapis PNG) |

### Ton instrukcji

Rzeczowo i krótko. Zasada, a uzasadnienie tylko tam, gdzie bez niego reguła
wygląda na przypadkową. **Żadnych „dzięki temu jest fajnie", „i o to chodzi",
„nie będzie tak źle"**: wyraźna uwaga użytkownika z 2026-09-16, że ekran
„Zasady" tłumaczył za dużo. Przy dopisywaniu hasła: sprawdź, czy da się je
skrócić o połowę bez utraty treści; zwykle da się.

### Wyróżnione hasła w instrukcji

`kluczowe: true` przy haśle w `POMOC` sprawia, że ekran „Zasady” rysuje je
w wyróżnionym boksie z plakietką „Najważniejsze” (`.haslo-klucz`; od
2026-11-28 w neutralnym akcencie, nie w złocie, bo to pomoc, a nie zaszczyt): tym samym,
co karta „W 20 sekund” (`.karta-esencja`). To jeden język wizualny dla
„to musisz przeczytać”; nie rozmnażaj wariantów.

### Podpowiedzi i instrukcja to jeden plik

`js/pomoc.js` jest jedynym źródłem prawdy. Te same hasła lecą do dymków ⓘ
przy nagłówkach kart **i** składają się na ekran „Zasady”. Dopisując regułę:
hasło do `POMOC`, klucz do `SEKCJE`, `dymek('klucz')` przy karcie. Nic więcej
- i nie pisz tekstu regulaminu bezpośrednio w ekranie, bo się rozjedzie.

## Testowanie w tym sandboksie

Firestore jest **nieosiągalny** (proxy blokuje `gstatic.com`), więc każdy test
przeglądarkowy leci w trybie lokalnym. To nie jest usterka, tak ma być.

```sh
# serwer
python3 -m http.server 8099 --bind 127.0.0.1     # z katalogu repo

# logika, bez przeglądarki
node --input-type=module -e "import('/home/user/Claude-mobile/piateczka/js/liczenie.js')..."

# render + błędy JS + przepełnienia w poziomie na 360 px
# (wzorzec: iframe 360 px w stronie pomocniczej, obejście minimum 500 px
#  szerokości okna w headless Chromium)
/opt/pw-browsers/chromium-1194/chrome-linux/chrome --headless --no-sandbox \
  --disable-gpu --window-size=500,1600 --virtual-time-budget=6000 \
  --screenshot=out.png 'http://127.0.0.1:8099/piateczka/#/tabela'
```

Dane testowe wsiewa się przez `localStorage['pp:wieczory']` (tablica wieczorów
w tym samym kształcie co dokumenty Firestore): najprościej stroną pomocniczą,
która to zapisuje, odpaloną w tym samym profilu przeglądarki.

Szybki test logiki bez przeglądarki siedzi w scratchpadzie sesji
(`test2.mjs`): sprawdza werdykty, obie tabele, MVP, ELO, format i przydomki.
Do testów klikalnych (arkusz formatu, „Dograj mecz”, zapis + odblokowanie
kodem) używałem strony pomocniczej w iframe, która steruje apką z zewnątrz
i zbiera log, wzorzec wart odtworzenia, bo inaczej nie da się sprawdzić
arkuszy.

**Uwaga z pierwszej sesji:** podmiany w plikach przez `str.replace` w Pythonie
potrafią cicho nie trafić (jeden znak różnicy w cytowanym fragmencie) i wtedy
`node --check` niczego nie wykryje, bo plik jest po prostu stary. Po każdej
takiej podmianie sprawdź `grep`-em, że nowy tekst faktycznie jest w pliku.

## Preferencje użytkownika

- Rozmowa po polsku.
- Ceni oszczędność tokenów: krótkie statusy, bez narracji.
- Testuje realnie na swoich urządzeniach (iOS + PC) i zgłasza konkretne bugi.
- Przy większych zmianach mechaniki dopytaj (AskUserQuestion), zamiast zgadywać.
