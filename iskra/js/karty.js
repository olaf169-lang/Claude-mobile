/* ==========================================================================
   Talia kart. Sześć poziomów, od flirtu do finału.
   --------------------------------------------------------------------------
   Gracz 0 to on, gracz 1 to ona. Karta jest pisana do osoby, która ją
   ciągnie („ty”), a o partnerze mówi zaimkami, bo imion po polsku nie da się
   bezpiecznie odmieniać przez przypadki. Dwa znaczniki:

     [forma gdy ciągnie on|forma gdy ciągnie ona]   rodzaj osoby z kartą
     <forma gdy partner to on|forma gdy partner to ona>   rodzaj partnera

   Pola karty:
     p    poziom 1..6
     t    typ: pyt (pytanie), wyz (wyzwanie), zab (zabawka), sek (sekret),
          raz (razem, dla obojga), poj (pojedynek: na końcu wskazujecie,
          kto wygrał, a zwycięzca bierze premię)
     dla  k (ktokolwiek), on, ona
     cz   sekundy na licznik (opcjonalnie)
     z    potrzebne zabawki (lista), karta znika, jeśli ich nie macie
     g    granica (oral, klaps, wiazanie, anal), karta znika, jeśli
          którekolwiek z was ją wyłączy
   ========================================================================== */

export const POZIOMY = [
  null,
  { nr: 1, nazwa: 'Iskra', ikona: '✨', opis: 'Rozmowa, spojrzenia, flirt. Ubrania zostają na miejscu.' },
  { nr: 2, nazwa: 'Rozgrzewka', ikona: '💋', opis: 'Pocałunki i dotyk. Pierwsze rzeczy lądują na podłodze.' },
  { nr: 3, nazwa: 'Żar', ikona: '🔥', opis: 'Bielizna, olejek, dłonie, które błądzą coraz śmielej.' },
  { nr: 4, nazwa: 'Ogień', ikona: '🌶️', opis: 'Nago. Usta, dłonie i pierwsze zabawki.' },
  { nr: 5, nazwa: 'Bez tajemnic', ikona: '⛓️', opis: 'Kontrola, kajdanki, pilot w cudzej dłoni.' },
  { nr: 6, nazwa: 'Finał', ikona: '❤️‍🔥', opis: 'Już nie ma się czego wstydzić. Do samego końca.' },
];

export const TYPY = {
  pyt: { nazwa: 'Pytanie', ikona: '💬' },
  wyz: { nazwa: 'Wyzwanie', ikona: '🎯' },
  zab: { nazwa: 'Zabawka', ikona: '🎁' },
  sek: { nazwa: 'Sekret', ikona: '🤫' },
  raz: { nazwa: 'Razem', ikona: '💞' },
  kos: { nazwa: 'Kości', ikona: '🎲' },
  poj: { nazwa: 'Pojedynek', ikona: '⚔️' },
};

export const ZABAWKI = [
  { id: 'jajko', nazwa: 'Jajeczko z pilotem', ikona: '🥚' },
  { id: 'pierscien', nazwa: 'Pierścień wibrujący', ikona: '💍' },
  { id: 'wibrator', nazwa: 'Wibrator / masażer', ikona: '🪄' },
  { id: 'dildo', nazwa: 'Dildo', ikona: '🍆' },
  { id: 'kajdanki', nazwa: 'Kajdanki', ikona: '⛓️' },
  { id: 'pejcz', nazwa: 'Packa / pejczyk', ikona: '🏓' },
  { id: 'opaska', nazwa: 'Opaska na oczy', ikona: '🙈' },
  { id: 'piorko', nazwa: 'Piórko', ikona: '🪶' },
  { id: 'olejek', nazwa: 'Olejek do masażu', ikona: '💧' },
  { id: 'lod', nazwa: 'Kostki lodu', ikona: '🧊' },
];

export const GRANICE = [
  { id: 'oral', nazwa: 'Seks oralny', ikona: '👅', domyslnie: true },
  { id: 'klaps', nazwa: 'Klapsy', ikona: '🍑', domyslnie: true },
  { id: 'wiazanie', nazwa: 'Wiązanie i kajdanki', ikona: '⛓️', domyslnie: true },
  { id: 'anal', nazwa: 'Pieszczoty analne', ikona: '🍩', domyslnie: false },
];

const K = (p, t, dla, tx, extra = {}) => ({ p, t, dla, tx, ...extra });

const TALIA = [
  /* ---------------------------------------------------------- 1. Iskra */
  K(1, 'pyt', 'k', 'Co [zauważyłeś|zauważyłaś] w <nim|niej> jako pierwsze, kiedy się poznaliście? Opowiedz ze szczegółami.'),
  K(1, 'pyt', 'k', 'Który wasz wspólny wieczór wspominasz najgoręcej? Opowiedz go tak, żeby <on|ona> znowu poczuł<|a> tamte emocje.'),
  K(1, 'raz', 'k', 'Patrzcie sobie w oczy bez słowa. Kto pierwszy się zaśmieje, ten daje drugiemu buziaka tam, gdzie ono wskaże.', { cz: 30 }),
  K(1, 'wyz', 'k', 'Patrząc <mu|jej> w oczy, dokończ zdanie: „Najbardziej seksowne w tobie jest...”. Trzy rzeczy, żadna nie może dotyczyć charakteru.'),
  K(1, 'wyz', 'k', 'Szepnij <mu|jej> do ucha komplement, którego jeszcze nigdy nie [powiedziałeś|powiedziałaś] na głos.'),
  K(1, 'pyt', 'k', 'Którą część <jego|jej> ciała najbardziej lubisz dotykać? Pokaż palcem, ale jeszcze bez dotykania.'),
  K(1, 'wyz', 'k', 'Zatańcz dla <niego|niej> do muzyki, którą nucisz. Im bardziej uwodzicielsko, tym więcej punktów.', { cz: 45 }),
  K(1, 'sek', 'k', 'Pomyśl o jednej rzeczy, na którą masz dziś ochotę. Opisz ją <mu|jej> tylko trzema słowami. Jeśli <on|ona> zgadnie, ta rzecz trafia do planu wieczoru.'),
  K(1, 'pyt', 'k', 'Gdzie poza sypialnią najbardziej [chciałbyś|chciałabyś] się z <nim|nią> kochać? Opisz to miejsce.'),
  K(1, 'wyz', 'k', 'Pocałuj <go|ją> w dłoń, w nadgarstek i we wnętrze łokcia. Powoli, jak na pierwszej randce.'),
  K(1, 'raz', 'k', 'Toast! Unieście kieliszki i niech każde z was powie jedną rzecz z tego tygodnia, za którą dziękuje drugiemu.'),
  K(1, 'pyt', 'k', 'Która rzecz z garderoby na <nim|niej> najbardziej Cię kręci? I dlaczego właśnie ta?'),
  K(1, 'wyz', 'k', 'Rozśmiesz <go|ją> bez dotykania. Udało się? Zgarniasz punkty.', { cz: 20 }),
  K(1, 'raz', 'k', 'Usiądźcie czoło przy czole i oddychajcie razem, wdech i wydech w tym samym rytmie.', { cz: 30 }),
  K(1, 'pyt', 'k', 'Co <on|ona> robi takiego, że od razu masz na <niego|nią> ochotę, chociaż <on|ona> nawet o tym nie wie?'),

  /* ----------------------------------------------------- 2. Rozgrzewka */
  K(2, 'wyz', 'k', 'Całuj <jego|jej> szyję. Tylko szyję, nic więcej.', { cz: 30 }),
  K(2, 'wyz', 'k', 'Masuj <mu|jej> kark i ramiona. Powoli, z czułością, aż <on|ona> westchnie.', { cz: 60 }),
  K(2, 'raz', 'k', 'Pocałunek w zwolnionym tempie: usta ledwie się stykają, zero języka.', { cz: 20 }),
  K(2, 'pyt', 'k', 'Gdzie lubisz być [całowany|całowana], a <on|ona> chyba o tym nie wie? Pokaż <mu|jej> to miejsce.'),
  K(2, 'wyz', 'k', 'Zdejmij z <niego|niej> jedną rzecz. Tylko ustami i jedną ręką.'),
  K(2, 'zab', 'k', 'Piórkiem rysuj wzory na <jego|jej> karku i plecach. <On|Ona> zgaduje, co [narysowałeś|narysowałaś].', { z: ['piorko'], cz: 60 }),
  K(2, 'wyz', 'k', 'Delikatnie ugryź <go|ją> w płatek ucha i szepnij, co chcesz dziś z <nim|nią> zrobić.'),
  K(2, 'raz', 'k', 'Pocałunek bez rąk: oboje trzymacie ręce za plecami. Kto pierwszy użyje rąk, zdejmuje coś z siebie.', { cz: 45 }),
  K(2, 'wyz', 'k', '[Posadź ją sobie na kolanach|Usiądź mu na kolanach, przodem do niego] i całujcie się bez przerwy.', { cz: 60 }),
  K(2, 'pyt', 'k', 'Opowiedz o fantazji, którą [chciałbyś|chciałabyś] z <nim|nią> spełnić jeszcze w tym roku.'),
  K(2, 'zab', 'k', 'Przesuń kostkę lodu powoli po <jego|jej> szyi i obojczykach, a potem rozgrzej to miejsce ustami.', { z: ['lod'] }),
  K(2, 'wyz', 'k', 'Zdejmij z siebie jedną rzecz tak powoli, jak tylko potrafisz. <On|Ona> nie może pomagać, może tylko patrzeć.'),
  K(2, 'sek', 'k', 'Na następnej karcie <jego|jej>, za każdym razem gdy <on|ona> coś mówi, przesuń dłoń po <jego|jej> udzie odrobinę wyżej. Udawaj, że nic się nie dzieje.'),
  K(2, 'zab', 'k', 'Zawiąż <mu|jej> oczy. Pocałuj <go|ją> w trzy różne miejsca, a <on|ona> zgaduje, gdzie wyląduje czwarty pocałunek.', { z: ['opaska'] }),
  K(2, 'wyz', 'k', 'Wsuń dłonie pod <jego|jej> koszulkę i pieść plecy, nie zdejmując niczego.', { cz: 45 }),

  /* ------------------------------------------------------------ 3. Żar */
  K(3, 'wyz', 'k', 'Rozbierz <go|ją> do bielizny. Każdy odsłonięty kawałek ciała przywitaj pocałunkiem.'),
  K(3, 'zab', 'k', 'Masaż z olejkiem: plecy, pośladki, uda. Dłonie mogą błądzić, ale omijają miejsca najczulsze.', { z: ['olejek'], cz: 120 }),
  K(3, 'wyz', 'k', 'Striptiz do jednej piosenki. Włącz coś, co lubisz, i zdejmij tyle, ile zdążysz. <On|Ona> tylko patrzy.', { cz: 180 }),
  K(3, 'wyz', 'k', 'Całuj <jego|jej> brzuch tuż nad linią bielizny. Ani milimetra niżej.', { cz: 30 }),
  K(3, 'pyt', 'k', 'Co najbardziej Cię podnieca, kiedy <on|ona> jest nad tobą? Powiedz konkretnie, bez owijania w bawełnę.'),
  K(3, 'wyz', 'on', 'Całuj i pieść jej piersi. Ona podpowiada tylko dwoma słowami: „mocniej” albo „delikatniej”.', { cz: 60 }),
  K(3, 'wyz', 'ona', 'Zejdź pocałunkami od jego szyi aż do pępka. Każdy pocałunek trwa co najmniej trzy sekundy.'),
  K(3, 'raz', 'k', 'Lustro: jedno dotyka siebie, drugie powtarza ten sam ruch na partnerze. Po połowie czasu zamiana.', { cz: 90 }),
  K(3, 'zab', 'k', 'Zawiąż <mu|jej> oczy. Dotykaj <go|ją> wszędzie poza bielizną. <On|Ona> może mówić tylko „tak” albo „jeszcze”.', { z: ['opaska'], cz: 60 }),
  K(3, 'wyz', 'k', 'Dotykaj <go|ją> dłonią przez bieliznę, a kiedy licznik się skończy, nagle przestań.', { cz: 30 }),
  K(3, 'sek', 'k', 'Szepnij <mu|jej> do ucha, co dokładnie zrobisz z <nim|nią> na następnym poziomie. Bez cenzury.'),
  K(3, 'zab', 'k', 'Kostka lodu na <jego|jej> piersi i brzuchu, a tuż za lodem Twoje gorące usta.', { z: ['lod'], cz: 45 }),
  K(3, 'wyz', 'k', 'Jeden porządny klaps. A potem pocałuj to miejsce na przeprosiny.', { g: 'klaps' }),
  K(3, 'pyt', 'k', 'Jaki <jego|jej> dźwięk najbardziej Cię nakręca? Zademonstruj, a <on|ona> ma go powtórzyć.'),
  K(3, 'zab', 'k', 'Muśnij <go|ją> wibratorem na najniższym trybie: kark, sutki, wnętrze ud. Bez dotykania bielizny.', { z: ['wibrator'], cz: 45 }),

  /* ---------------------------------------------------------- 4. Ogień */
  K(4, 'raz', 'k', 'Zdejmijcie resztę. Nago, tylko się przytulacie, skóra przy skórze.', { cz: 30 }),
  K(4, 'zab', 'ona', 'Włóż jajeczko albo poproś, żeby on Ci je włożył. Pilota oddajesz jemu. Od teraz on decyduje, kiedy i jak mocno, aż do końca poziomu.', { z: ['jajko'] }),
  K(4, 'zab', 'on', 'Załóż pierścień wibrujący. Ona go włącza i patrzy, jak reagujesz, dotykając Cię tylko dłonią.', { z: ['pierscien'], cz: 45 }),
  K(4, 'wyz', 'on', 'Pieść ją ustami. Ona dyktuje tempo, kładąc Ci dłoń na głowie.', { cz: 120, g: 'oral' }),
  K(4, 'wyz', 'ona', 'Pieść go ustami. On nie może się ruszać ani Cię dotykać.', { cz: 120, g: 'oral' }),
  K(4, 'zab', 'k', 'Przesuwaj wibrator po wnętrzu <jego|jej> ud, coraz bliżej, ale nie dotykaj celu, dopóki licznik nie zadzwoni.', { z: ['wibrator'], cz: 45 }),
  K(4, 'wyz', 'k', 'Dłonią doprowadź <go|ją> blisko szczytu i zatrzymaj się. <On|Ona> mówi „stop”, kiedy jest na krawędzi.'),
  K(4, 'raz', 'k', '69. Kto pierwszy przerwie, bo nie wytrzyma, ten oddaje punkt.', { cz: 60, g: 'oral' }),
  K(4, 'sek', 'on', 'Masz pilota. W trakcie następnej karty włącz najmocniejszy tryb w najmniej spodziewanym momencie.', { z: ['jajko'] }),
  K(4, 'wyz', 'k', 'Pokaż <mu|jej> na sobie, jak dokładnie lubisz być [dotykany|dotykana]. <On|Ona> patrzy i się uczy.', { cz: 45 }),
  K(4, 'zab', 'k', '[Pieść ją dildem powoli, w rytmie, który ona dyktuje słowami|Pobaw się dildem, a on niech dyktuje słowami tempo i głębokość].', { z: ['dildo'], cz: 60 }),
  K(4, 'zab', 'k', 'Wibrator na <jego|jej> najczulszym miejscu. Potem dziesięć sekund przerwy i jeszcze raz.', { z: ['wibrator'], cz: 45 }),
  K(4, 'wyz', 'k', 'Całuj <go|ją> wszędzie, tylko nie tam, gdzie <on|ona> najbardziej tego chce. Słodka tortura.', { cz: 60 }),
  K(4, 'zab', 'ona', 'Załóż mu pierścień, włącz wibracje i ocieraj się o niego, siedząc na nim, ale jeszcze bez wchodzenia.', { z: ['pierscien'], cz: 45 }),
  K(4, 'wyz', 'on', 'Połóż ją na brzuchu i całuj od karku po pośladki, a palcami wędruj po wnętrzu jej ud.', { cz: 60 }),

  /* ---------------------------------------------------- 5. Bez tajemnic */
  K(5, 'zab', 'k', 'Kajdanki dla <niego|niej>. Robisz, co chcesz, a <on|ona> może tylko prosić.', { z: ['kajdanki'], g: 'wiazanie', cz: 120 }),
  K(5, 'zab', 'on', 'Ona z jajeczkiem w środku, Ty z pilotem. Ona pieści Cię ustami, a Ty sterujesz jej przyjemnością. Kiedy ona przestaje, Ty wyłączasz.', { z: ['jajko'], g: 'oral', cz: 120 }),
  K(5, 'wyz', 'k', 'Wydawaj <mu|jej> polecenia. <On|Ona> wykonuje wszystko, co mieści się w waszych granicach.', { cz: 60 }),
  K(5, 'zab', 'k', 'Pięć klapsów packą. <On|Ona> odlicza każdy na głos i dziękuje. Po każdym pocałunek.', { z: ['pejcz'], g: 'klaps' }),
  K(5, 'zab', 'k', 'Oczy zawiązane, ręce skute. Na zmianę używaj ust, palców, lodu i zabawek. <On|Ona> zgaduje, co czuje.', { z: ['opaska', 'kajdanki'], g: 'wiazanie', cz: 90 }),
  K(5, 'wyz', 'k', 'Edging: doprowadź <go|ją> na skraj trzy razy z rzędu i za każdym razem przestań. Dopiero potem zdecydujesz, co dalej.'),
  K(5, 'wyz', 'k', 'Wymyśl zasadę, która obowiązuje do końca gry, na przykład „mówisz do mnie tylko szeptem”. Ogłoś ją teraz.'),
  K(5, 'zab', 'ona', 'Jemu pierścień na najmocniejszym trybie, Ty siadasz na nim i poruszasz się. On nie może się ruszać.', { z: ['pierscien'], cz: 60 }),
  K(5, 'pyt', 'k', 'Jaką jedną rzecz [chciałbyś|chciałabyś], żeby <on|ona> zrobił<|a> Ci bez pytania? Powiedz to teraz, a zgoda jest z góry.'),
  K(5, 'raz', 'k', 'Jeśli oboje macie ochotę: delikatne pieszczoty pośladków palcem z lubrykantem. Powoli i z ciągłą rozmową.', { g: 'anal' }),
  K(5, 'zab', 'k', 'Przytrzymaj <mu|jej> ręce nad głową i pieść wibratorem. <On|Ona> nie może dojść bez Twojego pozwolenia.', { z: ['wibrator'], cz: 90 }),
  K(5, 'sek', 'ona', 'Podaj mu pilota do jajeczka i powiedz tylko: „Rób ze mną, co chcesz”. Nie zdradzaj, że to była karta.', { z: ['jajko'] }),
  K(5, 'wyz', 'k', 'Całuj <jego|jej> stopy, wnętrze kolan i uda, powoli w górę. Na końcu jeden pocałunek tam, gdzie kończy się droga.', { cz: 60 }),
  K(5, 'wyz', 'k', 'Przytrzymaj <go|ją> za nadgarstki i całuj tak, jakby to był ostatni raz.', { cz: 45 }),
  K(5, 'zab', 'on', 'Dildo w jej dłoni, a Ty patrzysz z bliska i mówisz, co ma robić. Nie wolno Ci jej dotknąć.', { z: ['dildo'], cz: 90 }),

  /* ----------------------------------------------------------- 6. Finał */
  K(6, 'raz', 'k', 'Na jeźdźca: ona na górze, on leży nieruchomo. Ona decyduje o wszystkim.', { cz: 120 }),
  K(6, 'raz', 'k', 'Na łyżeczkę: powoli, blisko, z szeptami do ucha.', { cz: 120 }),
  K(6, 'raz', 'k', 'Misjonarz z pierścieniem. Niech wibracje dotykają jej łechtaczki. Nikt nie może przyspieszyć.', { z: ['pierscien'], cz: 60 }),
  K(6, 'raz', 'k', 'Od tyłu, z jajeczkiem przyłożonym do jej łechtaczki. Pilot trzyma ona.', { z: ['jajko'], cz: 90 }),
  K(6, 'raz', 'k', 'Od tyłu. On trzyma ją za biodra, ona mówi, kiedy mocniej.', { cz: 90 }),
  K(6, 'wyz', 'k', 'Zatrzymaj się w środku. Bez ruchu, tylko patrzycie sobie w oczy. Potem wróćcie, wolniej niż przedtem.', { cz: 20 }),
  K(6, 'raz', 'k', 'On siedzi, ona na nim, twarzą w twarz. Całujecie się bez przerwy.', { cz: 60 }),
  K(6, 'zab', 'k', 'Wibrator na jej łechtaczce w trakcie. Trzyma go on, a ona musi powiedzieć „stop”, zanim dojdzie.', { z: ['wibrator'], cz: 90 }),
  K(6, 'wyz', 'k', 'Wybierz pozycję i szepnij ją <mu|jej> do ucha. Wchodzicie w nią teraz.', { cz: 120 }),
  K(6, 'sek', 'k', 'Zmieniaj tempo co kilka sekund: wolno, szybko, wolno. <On|Ona> nie wie, co będzie dalej.', { cz: 60 }),
  K(6, 'raz', 'k', 'Kajdanki: [ona skuta, Ty prowadzisz|on skuty, Ty prowadzisz]. Nikt nie może dojść, zanim prowadzący na to pozwoli.', { z: ['kajdanki'], g: 'wiazanie', cz: 120 }),
  K(6, 'raz', 'k', 'Na krawędzi łóżka: ona leży, on stoi. Ona trzyma go wzrokiem przez cały czas.', { cz: 90 }),

  /* -------------------------------------------------------- pojedynki
     Pojedynek wypada co kilka tur. Na końcu zaznaczacie, kto wygrał. */
  K(1, 'poj', 'k', 'Pojedynek na spojrzenia: kto pierwszy mrugnie albo odwróci wzrok, przegrywa.'),
  K(1, 'poj', 'k', 'Kto lepiej zna drugie? Każde z was mówi, jaki jest ulubiony zapach tej drugiej osoby. Trafny wygrywa, a przy remisie wygrywa ten, kto zrobił to bardziej uroczo.'),
  K(2, 'poj', 'k', 'Kto dłużej wytrzyma bez dotykania? Siedzicie blisko, możecie kusić tylko słowami i oddechem.', { cz: 60 }),
  K(2, 'poj', 'k', 'Wyścig: kto szybciej zdejmie z partnera skarpetki, używając tylko stóp?'),
  K(3, 'poj', 'k', 'Kto dłużej utrzyma pocałunek bez przerwy na oddech? Rekordzista wygrywa.'),
  K(3, 'poj', 'k', 'Na zmianę po jednym słowie opisujecie, co lubicie w ciele partnera. Kto pierwszy się zatnie albo zarumieni, przegrywa.'),
  K(4, 'poj', 'k', 'Pieścicie się nawzajem dłońmi. Kto pierwszy jęknie, przegrywa.', { cz: 60 }),
  K(4, 'poj', 'k', 'Kto dłużej wytrzyma z wibratorem przyłożonym do najczulszego miejsca bez jednego dźwięku? Po jednej rundzie dla każdego.', { z: ['wibrator'] }),
  K(5, 'poj', 'k', 'Pojedynek na edging: pieścicie się nawzajem. Kto pierwszy poprosi o przerwę, przegrywa.', { cz: 90 }),
  K(5, 'poj', 'k', 'Ona z jajeczkiem, on z pierścieniem, oboje na średnim trybie. Rozmawiacie normalnie o pogodzie. Kto pierwszy się złamie, przegrywa.', { z: ['jajko', 'pierscien'], cz: 60 }),
  K(6, 'poj', 'k', 'Kto dłużej wytrzyma w bezruchu, będąc w sobie? Pierwszy ruch oznacza porażkę.', { cz: 60 }),
];

export const KARTY = TALIA.map((karta, i) => ({ ...karta, id: i }));

/** Karta, którą zawsze kończy się gra. */
export const FINAL = {
  id: 'fin', p: 6, t: 'raz', dla: 'k',
  tx: 'Koniec zasad. Bez licznika, bez punktów, bez telefonu. Niech każde z was pomoże drugiemu dojść do samego końca.',
};

/* ------------------------------------------------------------ kości */

export const KOSCI = {
  akcje: [
    [2, 'Pocałuj'], [2, 'Muśnij ustami'], [2, 'Dmuchnij ciepło na'], [2, 'Pogłaszcz'], [2, 'Ugryź delikatnie'],
    [3, 'Poliż'], [3, 'Wymasuj'], [4, 'Ssij'], [4, 'Pieść językiem'],
  ],
  miejsca: [
    [2, 'szyję'], [2, 'ucho'], [2, 'kark'], [2, 'brzuch'], [2, 'plecy'], [2, 'nadgarstek'],
    [3, 'wnętrze ud'], [3, 'piersi'], [3, 'pośladki'], [3, 'obojczyki'],
    [4, 'najczulsze miejsce'], [4, 'miejsce, które <on|ona> wskaże'],
  ],
  czasy: [30, 45, 60],
};

/* ------------------------------------------------------------ nagrody */

export const NAGRODY = [
  { id: 'masaz', od: 1, tx: '<On|Ona> masuje Cię przez trzy minuty tam, gdzie wskażesz.' },
  { id: 'pas', od: 1, tx: 'Dodatkowy pas. Możesz bez kary odrzucić jeszcze jedną kartę.', efekt: 'pas' },
  { id: 'zyczenie', od: 1, tx: 'Życzenie. Szepnij <mu|jej> jedno życzenie. <On|Ona> spełni je w finale.', efekt: 'zyczenie' },
  { id: 'ubranie', od: 2, tx: 'Wybierasz, co <on|ona> zdejmuje teraz z siebie.' },
  { id: 'pocalunek', od: 1, tx: '<On|Ona> całuje Cię przez minutę dokładnie tam, gdzie chcesz.' },
  { id: 'pilot', od: 4, tx: 'Władza nad pilotem. Na całym następnym poziomie to Ty sterujesz zabawką.', z: ['jajko'] },
  { id: 'krol', od: 3, tx: '[Król|Królowa] poziomu: na następnym poziomie raz możesz zamienić kartę <jego|jej> na swoje polecenie.' },
];

/* ------------------------------------------------------------ odmiana */

/**
 * Wstawia właściwe formy do tekstu karty.
 * @param {string} tekst
 * @param {number} aktor  0 to on, 1 to ona
 */
export function odmien(tekst, aktor) {
  const partner = 1 - aktor;
  return tekst
    .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, z) => (aktor === 0 ? m : z))
    .replace(/<([^|>]*)\|([^>]*)>/g, (_, m, z) => (partner === 0 ? m : z));
}
