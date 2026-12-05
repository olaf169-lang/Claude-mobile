/* ==========================================================================
   Talia Płomienia. Sześć poziomów, od rozmowy do finału.
   --------------------------------------------------------------------------
   Gracz 0 to on, gracz 1 to ona. Karta mówi do osoby, która ją wykonuje
   („ty”), a o partnerze mówi zaimkami, bo imion po polsku nie da się
   bezpiecznie odmieniać przez przypadki. Znaczniki:

     [forma, gdy wykonuje on|forma, gdy wykonuje ona]
     <forma, gdy partnerem jest on|forma, gdy partnerem jest ona>
     {cz}   czas z pola cz, odmieniony: „30 sekund”, „minutę”, „2 minuty”

   Pola karty:
     kat  kategoria (KATEGORIE niżej)
     dla  k (każde z was), on, ona, raz (oboje naraz; wykonuje osoba z kolejką)
     cz   sekundy na licznik
     z    potrzebne rzeczy; bez nich karta nie wypada
     g    klimat, który musi być włączony u obojga; 'dom' znaczy dominację
          osoby wykonującej (dom_on albo dom_ona)
     kl   klasyk: może wracać w każdej grze, jeśli tak ustawicie

   Identyfikator karty to skrót z jej treści, więc ulubione przeżywają
   dopisywanie nowych kart. Poprawka tekstu karty zmienia jej identyfikator.
   ========================================================================== */

export const POZIOMY = [
  null,
  { nr: 1, nazwa: 'Iskra', opis: 'Rozmowa, spojrzenia, flirt. Ubrania zostają na miejscu.' },
  { nr: 2, nazwa: 'Rozgrzewka', opis: 'Pocałunki i dotyk przez ubranie. Pierwsze rzeczy lądują na podłodze.' },
  { nr: 3, nazwa: 'Żar', opis: 'Bielizna, olejek i dłonie, które błądzą coraz śmielej.' },
  { nr: 4, nazwa: 'Ogień', opis: 'Nago. Usta, palce i pierwsze zabawki.' },
  { nr: 5, nazwa: 'Bez tajemnic', opis: 'Władza, kajdanki, pilot w cudzej dłoni.' },
  { nr: 6, nazwa: 'Finał', opis: 'Już tylko wy. Do samego końca.' },
];

export const KATEGORIE = {
  rozmowa: { nazwa: 'Rozmowa', ikona: '💬' },
  zmysly: { nazwa: 'Zmysły', ikona: '🪶' },
  pocalunki: { nazwa: 'Pocałunki', ikona: '💋' },
  dotyk: { nazwa: 'Dotyk', ikona: '🤲' },
  rozbieranie: { nazwa: 'Rozbieranie', ikona: '👗' },
  masaz: { nazwa: 'Masaż', ikona: '💆' },
  oral: { nazwa: 'Usta', ikona: '👅' },
  zabawki: { nazwa: 'Zabawki', ikona: '🎁' },
  dominacja: { nazwa: 'Władza', ikona: '👑' },
  klapsy: { nazwa: 'Klapsy', ikona: '🍑' },
  fantazje: { nazwa: 'Fantazje', ikona: '🎭' },
  seks: { nazwa: 'Seks', ikona: '🔥' },
};

export const RZECZY = [
  { id: 'jajko', nazwa: 'Jajeczko z pilotem', ikona: '🥚' },
  { id: 'pierscien', nazwa: 'Pierścień wibrujący', ikona: '💍' },
  { id: 'wibrator', nazwa: 'Wibrator, masażer', ikona: '🪄' },
  { id: 'dildo', nazwa: 'Dildo', ikona: '🍆' },
  { id: 'kajdanki', nazwa: 'Kajdanki', ikona: '⛓️' },
  { id: 'pejcz', nazwa: 'Pejczyk, packa', ikona: '🏇' },
  { id: 'opaska', nazwa: 'Opaska na oczy', ikona: '🙈' },
  { id: 'ponczochy', nazwa: 'Pończochy', ikona: '🦵' },
  { id: 'okulary', nazwa: 'Jej okulary', ikona: '👓' },
  { id: 'olejek', nazwa: 'Olejek', ikona: '💧' },
  { id: 'lubrykant', nazwa: 'Lubrykant', ikona: '💦' },
  { id: 'lod', nazwa: 'Kostki lodu', ikona: '🧊' },
  { id: 'piorko', nazwa: 'Piórko', ikona: '🪶' },
];

export const KLIMATY = [
  { id: 'oral', nazwa: 'Pieszczoty ustami', ikona: '👅', domyslnie: true },
  { id: 'klaps', nazwa: 'Klapsy i pejczyk', ikona: '🍑', domyslnie: true },
  { id: 'wiazanie', nazwa: 'Wiązanie, kajdanki', ikona: '⛓️', domyslnie: true },
  { id: 'dom_ona', nazwa: 'Ona rządzi', ikona: '👠', domyslnie: true },
  { id: 'dom_on', nazwa: 'On rządzi', ikona: '🖤', domyslnie: true },
  { id: 'anal', nazwa: 'Pieszczoty analne', ikona: '🌶️', domyslnie: false },
];

/* --------------------------------------------------------------- talia */

const T = [];
/** Dopisuje karty jednego poziomu. Wiersz: [kategoria, dla, tekst, opcje]. */
function poziom(p, wiersze) {
  for (const [kat, dla, tx, o = {}] of wiersze) T.push({ p, kat, dla, tx, ...o });
}

poziom(1, [
  ['rozmowa', 'k', 'Opowiedz <mu|jej>, w którym momencie wasz pierwszy pocałunek przestał być niewinny. Ze szczegółami.'],
  ['rozmowa', 'k', 'Który wasz wspólny wieczór wraca do Ciebie najczęściej, kiedy jesteś [sam|sama]? Opowiedz go szeptem.'],
  ['zmysly', 'raz', 'Patrzcie sobie w oczy przez {cz}, bez słowa. Kto pierwszy się uśmiechnie, ten całuje drugie tam, gdzie ono wskaże.', { cz: 30 }],
  ['rozmowa', 'k', 'Dokończ, patrząc <mu|jej> w oczy: „Najbardziej podniecasz mnie, kiedy...”. Trzy różne zakończenia.', { kl: 1 }],
  ['rozmowa', 'k', 'Szepnij <mu|jej> do ucha komplement o <jego|jej> ciele, którego jeszcze nigdy nie [powiedziałeś|powiedziałaś] na głos.'],
  ['rozmowa', 'k', 'Którą część <jego|jej> ciała najbardziej lubisz dotykać? Pokaż palcem, ale jeszcze nie dotykaj.'],
  ['zmysly', 'k', 'Zatańcz dla <niego|niej> przez {cz} do piosenki, którą [sam|sama] wybierzesz. Powoli, biodrami.', { cz: 60 }],
  ['rozmowa', 'k', 'Opisz <mu|jej> trzema słowami, na co masz dziś ochotę. <On|Ona> może zadać jedno pytanie, a Ty odpowiadasz tylko „tak” albo „nie”.'],
  ['rozmowa', 'k', 'Gdzie poza sypialnią najbardziej [chciałbyś|chciałabyś] się z <nim|nią> kochać? Opisz to miejsce tak, żeby <on|ona> je zobaczył<|a>.'],
  ['pocalunki', 'k', 'Pocałuj <go|ją> powoli w dłoń, w nadgarstek i we wnętrze łokcia. Jak na pierwszej randce, której nie chcesz kończyć.'],
  ['rozmowa', 'raz', 'Wznieście toast. Każde z was mówi jedną rzecz w ciele drugiego, za którą dziś dziękuje.'],
  ['rozmowa', 'k', 'Co <on|ona> ma dziś na sobie, co najbardziej Cię kusi? Powiedz, co chcesz z tym zrobić później.'],
  ['zmysly', 'raz', 'Usiądźcie czołem przy czole i oddychajcie razem przez {cz}. Wdech i wydech w jednym rytmie.', { cz: 45 }],
  ['rozmowa', 'k', 'Co <on|ona> robi takiego, że od razu masz na <niego|nią> ochotę, chociaż <on|ona> nawet o tym nie wie?'],
  ['rozmowa', 'k', 'Opowiedz swój najgorętszy sen z <nim|nią> w roli głównej. Wolno trochę ubarwić.'],
  ['zmysly', 'k', 'Przez {cz} wodź opuszkami palców po <jego|jej> twarzy: brwi, policzki, usta. <On|Ona> ma zamknięte oczy.', { cz: 30 }],
  ['rozmowa', 'k', 'Wybierz: zdradź <mu|jej> fantazję, o której jeszcze nie [mówiłeś|mówiłaś], albo pokaż na sobie, gdzie lubisz być [dotykany|dotykana].'],
  ['pocalunki', 'k', 'Pocałuj <go|ją> tak, jak [całowałeś|całowałaś] na samym początku waszej znajomości. Przypomnij sobie ten pośpiech.'],
  ['zmysly', 'k', 'Powąchaj <jego|jej> szyję, powoli, od ucha do obojczyka. Powiedz <mu|jej>, czym pachnie.'],
  ['rozmowa', 'k', 'Dokończ zdanie: „Dziś w nocy chcę, żebyś...”. Jedno życzenie, ale konkretne.', { kl: 1 }],
  ['fantazje', 'on', 'Poproś ją, żeby założyła okulary. Przez {cz} tylko na nią patrz, a potem powiedz, co chodzi Ci po głowie.', { cz: 30, z: ['okulary'] }],
  ['rozmowa', 'k', 'Która <jego|jej> mina w łóżku najbardziej Cię kręci? Spróbuj ją zrobić.'],
  ['dotyk', 'k', 'Usiądź za <nim|nią> i przytul <go|ją> od tyłu. Przez {cz} tylko oddychaj <mu|jej> w kark.', { cz: 30 }],
  ['rozmowa', 'raz', 'Każde z was mówi jedną rzecz, na którą dziś na pewno ma ochotę, i jedną, na którą dziś nie. Bez dyskusji, tylko zapamiętajcie.'],
  ['pocalunki', 'k', 'Zbliż usta do <jego|jej> ust i zatrzymaj się centymetr przed nimi. Trzymaj tak przez {cz}. <On|Ona> nie może się przysunąć.', { cz: 20 }],
  ['zmysly', 'k', 'Przez {cz} szepcz <mu|jej> do ucha, ale samymi oddechami i pojedynczymi słowami.', { cz: 30 }],
  ['rozmowa', 'k', 'Kiedy ostatnio [myślałeś|myślałaś] o <nim|niej> w ciągu dnia w nieprzyzwoity sposób? [Gdzie wtedy byłeś|Gdzie wtedy byłaś] i co sobie [wyobrażałeś|wyobrażałaś]?'],
  ['pocalunki', 'raz', 'Długi pocałunek przez {cz}, z dłonią na <jego|jej> karku. Bez pośpiechu.', { cz: 45, kl: 1 }],
  ['dotyk', 'k', 'Weź <jego|jej> dłoń i całuj po kolei każdy palec. Ostatni weź na chwilę do ust.'],
  ['fantazje', 'ona', 'Powiedz mu, że masz dla niego niespodziankę na później. Nie zdradzaj, że chodzi o pończochy. Pokaż mu tylko kawałek koronki.', { z: ['ponczochy'] }],
  ['rozmowa', 'k', 'Opowiedz o miejscu, w którym kiedyś prawie się kochaliście, ale coś wam przeszkodziło. Co by było, gdyby nie przeszkodziło?'],
  ['zmysly', 'k', 'Pogłaszcz <go|ją> po włosach i karku przez {cz}. Tak, jakby <on|ona> miał<|a> zaraz zasnąć, tylko że wcale nie o sen chodzi.', { cz: 45 }],
]);

poziom(2, [
  ['pocalunki', 'k', 'Przez {cz} całuj <jego|jej> szyję. Tylko szyję, nawet jeśli <on|ona> prosi o więcej.', { cz: 45, kl: 1 }],
  ['masaz', 'k', 'Masuj <mu|jej> kark i ramiona przez {cz}. Wolno, z czułością, aż usłyszysz westchnienie.', { cz: 60 }],
  ['pocalunki', 'raz', 'Pocałunek w zwolnionym tempie. Przez {cz} usta ledwie się stykają, bez języka.', { cz: 30 }],
  ['pocalunki', 'k', 'Gdzie lubisz być [całowany|całowana], a <on|ona> chyba o tym nie wie? Pokaż <mu|jej> to miejsce i daj się tam pocałować.'],
  ['rozbieranie', 'k', 'Zdejmij z <niego|niej> jedną rzecz, używając tylko ust i jednej ręki.'],
  ['zmysly', 'k', 'Przez {cz} wodź piórkiem po <jego|jej> karku, plecach i bokach. Na koniec narysuj literę, a <on|ona> ma ją zgadnąć.', { cz: 60, z: ['piorko'] }],
  ['pocalunki', 'k', 'Delikatnie przygryź <mu|jej> płatek ucha i szepnij, co chcesz dziś z <nim|nią> zrobić.'],
  ['pocalunki', 'raz', 'Całujcie się przez {cz} z rękami za plecami. Kto pierwszy użyje rąk, zdejmuje coś z siebie.', { cz: 45 }],
  ['dotyk', 'k', '[Posadź ją sobie na kolanach|Usiądź mu na kolanach, przodem do niego] i całujcie się przez {cz}.', { cz: 60, kl: 1 }],
  ['rozmowa', 'k', 'Opowiedz o fantazji, którą [chciałbyś|chciałabyś] z <nim|nią> spełnić jeszcze w tym roku. Dziś może być pierwszy krok.'],
  ['zmysly', 'k', 'Przesuń kostkę lodu po <jego|jej> szyi i obojczykach, a potem ogrzej każde mokre miejsce ustami.', { z: ['lod'] }],
  ['rozbieranie', 'k', 'Zdejmij z siebie jedną rzecz tak powoli, jak tylko potrafisz. <On|Ona> tylko patrzy i nie może pomagać.'],
  ['dotyk', 'k', 'Wsuń dłonie pod <jego|jej> ubranie i przez {cz} pieść plecy i brzuch, niczego nie zdejmując.', { cz: 45 }],
  ['zmysly', 'k', 'Zawiąż <mu|jej> oczy. Pocałuj <go|ją> w trzy niespodziewane miejsca, a <on|ona> zgaduje, gdzie wyląduje czwarty pocałunek.', { z: ['opaska'] }],
  ['pocalunki', 'k', 'Całuj albo liż delikatnie <jego|jej> szyję, od ucha w dół, aż do dekoltu. Przez {cz}, powoli.', { cz: 30 }],
  ['dotyk', 'k', 'Przez {cz} przesuwaj dłoń po <jego|jej> udzie przez ubranie, za każdym razem odrobinę wyżej. Celu nie dotykasz.', { cz: 30 }],
  ['rozbieranie', 'k', 'Rozepnij <mu|jej> jeden guzik albo zamek, albo zdejmij jedną rzecz. Każdy odsłonięty kawałek skóry całujesz.'],
  ['dotyk', 'raz', 'Stańcie ciało przy ciele i kołyszcie się przez {cz}, jakby grała wasza piosenka.', { cz: 60 }],
  ['zmysly', 'k', 'Przez {cz} dmuchaj na <jego|jej> kark na zmianę ciepło i chłodno.', { cz: 30 }],
  ['rozmowa', 'k', 'Powiedz <mu|jej>, co dokładnie [poczułeś|poczułaś] przy ostatnim pocałunku. Po kolei, gdzie w ciele.'],
  ['dominacja', 'ona', 'Popchnij go lekko na łóżko albo fotel i usiądź na nim okrakiem. Przez {cz} on się nie rusza, a całować możesz tylko Ty.', { cz: 45, g: 'dom' }],
  ['dominacja', 'on', 'Oprzyj ją delikatnie o ścianę, przytrzymaj nadgarstki i całuj przez {cz}. Ona może tylko oddychać.', { cz: 30, g: 'dom' }],
  ['fantazje', 'ona', 'Załóż pończochy, a jeśli masz, także szpilki. Wróć do niego bez słowa i usiądź tak, żeby widział koronkę.', { z: ['ponczochy'] }],
  ['fantazje', 'ona', 'Załóż okulary i spójrz na niego znad oprawek. Przez {cz} mów do niego tylko szeptem, jak bardzo grzeczna bibliotekarka, która wcale grzeczna nie jest.', { cz: 60, z: ['okulary'] }],
  ['masaz', 'k', 'Masuj <jego|jej> stopy przez {cz}. Na koniec pocałuj wnętrze kostki.', { cz: 60 }],
  ['pocalunki', 'k', 'Pocałuj <go|ją> w miejsce, w którym jeszcze nigdy <go|jej> nie [całowałeś|całowałaś]. Na poszukiwania masz {cz}.', { cz: 30 }],
  ['dotyk', 'k', 'Usiądź za <nim|nią> i przez {cz} pieść <jego|jej> brzuch pod ubraniem, z ustami przy <jego|jej> uchu.', { cz: 45 }],
  ['rozbieranie', 'raz', 'Rozbierzcie się nawzajem do pasa, po jednej rzeczy na zmianę. Po każdej rzeczy pocałunek.'],
  ['zmysly', 'k', 'Przez {cz} muskaj ustami <jego|jej> skórę, nie całując. Tylko usta i oddech.', { cz: 30 }],
  ['rozmowa', 'k', 'Wybierz jedną rzecz, którą <on|ona> zrobi Ci dziś później. Powiedz to szeptem, a <on|ona> odpowiada tylko „zrobię”.'],
  ['dotyk', 'k', 'Wpleć palce w <jego|jej> włosy i przyciągnij <go|ją> do pocałunku. Lekko pociągnij, jeśli <on|ona> to lubi.', { kl: 1 }],
  ['klapsy', 'k', 'Jeden lekki klaps przez ubranie. Zostaw dłoń na tym miejscu i zapytaj szeptem, czy <on|ona> chce jeszcze.', { g: 'klaps' }],
  ['masaz', 'k', 'Wmasuj odrobinę olejku w <jego|jej> dłonie i ramiona przez {cz}, jak w spa, które zaraz przestanie być niewinne.', { cz: 60, z: ['olejek'] }],
  ['pocalunki', 'k', 'Całuj <go|ją> przez {cz} dokładnie tak, jak chcesz być [całowany|całowana]. Potem <on|ona> oddaje Ci ten pocałunek.', { cz: 30, kl: 1 }],
  ['fantazje', 'on', 'Zdejmij jej okulary, pocałuj ją w powieki i załóż je z powrotem. Jeśli się zgodzi, okulary zostają już do końca gry.', { z: ['okulary'] }],
  ['zmysly', 'raz', 'Jedno z was ma zawiązane oczy, drugie przez {cz} całuje je w różne miejsca. Potem zamiana.', { cz: 60, z: ['opaska'] }],
  ['rozmowa', 'k', 'Opowiedz, co najbardziej Cię podnieca w tym, jak <on|ona> pachnie, smakuje albo brzmi.'],
  ['dotyk', 'on', 'Pieść jej piersi przez ubranie, powoli, przez {cz}. Patrz jej w oczy.', { cz: 30 }],
  ['dotyk', 'ona', 'Przesuń dłonią po jego spodniach tam, gdzie pewnie już coś się dzieje. Przez {cz}, a potem udawaj, że nic się nie stało.', { cz: 20 }],
  ['pocalunki', 'k', 'Pocałuj <go|ją> w kark, potem w łopatki, potem w krzyż. Wolno, przez ubranie albo pod nim, jak wolisz.'],
]);

poziom(3, [
  ['rozbieranie', 'k', 'Rozbierz <go|ją> do bielizny. Każdy odsłonięty kawałek skóry przywitaj pocałunkiem.', { kl: 1 }],
  ['masaz', 'k', 'Masaż z olejkiem przez {cz}: plecy, pośladki, uda. Dłonie mogą błądzić, ale omijają najczulsze miejsca.', { cz: 180, z: ['olejek'] }],
  ['rozbieranie', 'k', 'Striptiz do jednej piosenki. Zdejmij tyle, ile zdążysz. <On|Ona> tylko patrzy i nie może dotykać.', { cz: 180 }],
  ['pocalunki', 'k', 'Przez {cz} całuj albo liż <jego|jej> brzuch tuż nad linią bielizny. Ani milimetra niżej.', { cz: 45 }],
  ['rozmowa', 'k', 'Co najbardziej Cię podnieca, kiedy <on|ona> jest nad Tobą? Powiedz konkretnie, bez owijania w bawełnę.'],
  ['dotyk', 'on', 'Całuj i pieść jej piersi przez {cz}. Ona podpowiada tylko dwoma słowami: „mocniej” albo „delikatniej”.', { cz: 60, kl: 1 }],
  ['pocalunki', 'ona', 'Zejdź pocałunkami od jego szyi do pępka. Każdy pocałunek trwa co najmniej trzy sekundy.'],
  ['dotyk', 'raz', 'Lustro: jedno z was dotyka siebie, drugie powtarza ten sam ruch na partnerze. Każde prowadzi przez {cz}.', { cz: 60 }],
  ['zmysly', 'k', 'Zawiąż <mu|jej> oczy. Przez {cz} dotykaj <go|ją> wszędzie poza bielizną. <On|Ona> może mówić tylko „tak” albo „jeszcze”.', { cz: 60, z: ['opaska'] }],
  ['dotyk', 'k', 'Pieść <go|ją> dłonią przez bieliznę przez {cz}, a potem nagle przestań i spójrz <mu|jej> w oczy.', { cz: 30 }],
  ['rozmowa', 'k', 'Szepnij <mu|jej> do ucha, co dokładnie zrobisz z <nim|nią> na następnym poziomie. Bez cenzury.'],
  ['zmysly', 'k', 'Kostka lodu na <jego|jej> piersi i brzuchu, a tuż za nią Twoje gorące usta. Przez {cz}.', { cz: 45, z: ['lod'] }],
  ['klapsy', 'k', 'Trzy klapsy w pośladki, każdy trochę mocniejszy. Po każdym pocałuj to miejsce.', { g: 'klaps' }],
  ['rozmowa', 'k', 'Jaki <jego|jej> dźwięk najbardziej Cię nakręca? Pokaż, a potem postaraj się go z <niego|niej> wydobyć.'],
  ['zabawki', 'k', 'Muśnij <go|ją> wibratorem na najsłabszym trybie: kark, sutki, wnętrze ud. Przez {cz}, z daleka od bielizny.', { cz: 45, z: ['wibrator'] }],
  ['dotyk', 'on', 'Wsuń dłoń w jej majtki tylko na chwilę. Sprawdź, czy jest już mokra, i szepnij jej, co poczułeś.', { kl: 1 }],
  ['dotyk', 'ona', 'Wsuń dłoń w jego bokserki i obejmij go. Przez {cz} nie ruszaj ręką, tylko patrz mu w oczy.', { cz: 20 }],
  ['fantazje', 'ona', 'Pończochy zostają, reszta znika. Przejdź się przed nim powoli tam i z powrotem, a potem pozwól mu dotknąć tylko koronki.', { z: ['ponczochy'] }],
  ['fantazje', 'on', 'Całuj jej nogę od kostki w górę, przez pończochę, aż do miejsca, gdzie kończy się koronka. Tam się zatrzymaj.', { z: ['ponczochy'] }],
  ['fantazje', 'ona', 'Okulary na nosie, nic więcej na górze. Usiądź mu na kolanach i przez {cz} pozwól mu tylko patrzeć.', { cz: 30, z: ['okulary'] }],
  ['dominacja', 'ona', 'Rządzisz. Przez {cz} on robi tylko to, co mu każesz, i zwraca się do Ciebie „pani”.', { cz: 120, g: 'dom' }],
  ['dominacja', 'on', 'Przez {cz} prowadzisz Ty. Mów jej, jak ma się ułożyć, co zdjąć i gdzie położyć dłonie. Ona słucha.', { cz: 90, g: 'dom' }],
  ['klapsy', 'on', 'Pejczykiem muśnij jej plecy i uda, raz delikatnie, raz mocniej. Ona mówi, ile jeszcze.', { z: ['pejcz'], g: 'klaps' }],
  ['klapsy', 'ona', 'Weź pejczyk. Przeciągnij nim powoli po jego klatce i udach, a potem jeden raz stanowczo. Masz go w garści.', { z: ['pejcz'], g: ['klaps', 'dom'] }],
  ['masaz', 'k', 'Usiądź na <nim|niej> okrakiem, gdy <on|ona> leży na brzuchu. Masuj <jego|jej> plecy przez {cz}, ocierając się biodrami.', { cz: 90 }],
  ['oral', 'k', 'Całuj <go|ją> przez bieliznę. Tylko przez materiał, przez {cz}. Ciepły oddech jest dozwolony.', { cz: 30, g: 'oral' }],
  ['dotyk', 'raz', 'Połóżcie się blisko w samej bieliźnie. Przez {cz} dotykacie się tylko opuszkami palców.', { cz: 90 }],
  ['zmysly', 'k', 'Przez {cz} wodź ustami po <jego|jej> brzuchu, ledwie dotykając skóry. Na koniec jeden mocny pocałunek.', { cz: 30 }],
  ['rozbieranie', 'k', 'Zdejmij <mu|jej> bieliznę zębami albo jedną ręką, patrząc <mu|jej> w oczy. Wybierz [sam|sama].'],
  ['rozmowa', 'raz', 'Powiedzcie sobie na zmianę po trzy rzeczy, które chcecie dziś poczuć. Szeptem, coraz bardziej konkretnie.'],
  ['dotyk', 'on', 'Pieść ją przez majtki dwoma palcami, powolnymi kółkami, przez {cz}. Ona nie może ruszać biodrami.', { cz: 60, kl: 1 }],
  ['dotyk', 'ona', 'Pieść go przez bokserki przez {cz}, tak powoli, żeby zaczął prosić.', { cz: 60, kl: 1 }],
  ['dominacja', 'k', 'Zwiąż <mu|jej> nadgarstki czymś miękkim, paskiem od szlafroka albo szalem. Przez {cz} całujesz, gdzie chcesz.', { cz: 60, g: 'wiazanie' }],
  ['zmysly', 'k', 'Piórkiem po wnętrzu ud, po brzuchu i piersiach. Przez {cz}, wolno jak oddech.', { cz: 60, z: ['piorko'] }],
  ['zabawki', 'ona', 'Pokaż mu jajeczko i pilota. Powiedz, że na następnym poziomie albo odda Ci władzę, albo ją przejmie. Niech się zastanawia.', { z: ['jajko'] }],
  ['dotyk', 'k', 'Złap <go|ją> za pośladki i przyciągnij do siebie. Przez {cz} ocierajcie się przez bieliznę, całując się.', { cz: 45, kl: 1 }],
  ['fantazje', 'raz', 'Przez {cz} nie znacie się. Spotykacie się w hotelowym barze. Zaczyna osoba z kartą.', { cz: 120 }],
  ['dotyk', 'on', 'Odsuń palcem jej majtki na bok i tylko popatrz. Powiedz jej, co widzisz.'],
  ['zabawki', 'k', 'Wybierz: wibrator przez bieliznę albo dłoń pod bielizną. Przez {cz}. <On|Ona> nie wie, co wybierzesz.', { cz: 45, z: ['wibrator'] }],
  ['klapsy', 'on', 'Przełóż ją sobie przez kolano. Pięć klapsów, ona odlicza je na głos.', { g: ['klaps', 'dom'] }],
  ['dominacja', 'ona', 'Każ mu uklęknąć. Przez {cz} wolno mu całować tylko Twoje stopy i łydki, wolno w górę.', { cz: 60, g: 'dom' }],
  ['pocalunki', 'k', 'Przez {cz} całuj albo liż wnętrze <jego|jej> ud, nad kolanami. Wyżej nie wolno.', { cz: 30 }],
  ['rozmowa', 'k', 'Powiedz <mu|jej>, jaką część bielizny chcesz zobaczyć na <nim|niej> następnym razem. Opisz kolor i krój.'],
]);

poziom(4, [
  ['dotyk', 'raz', 'Zdejmijcie resztę. Przez {cz} tylko się przytulacie, skóra przy skórze.', { cz: 30, kl: 1 }],
  ['zabawki', 'ona', 'Włóż jajeczko albo poproś, żeby on Ci je włożył. Pilota oddajesz jemu. Do końca poziomu to on decyduje, kiedy i jak mocno.', { z: ['jajko'] }],
  ['zabawki', 'on', 'Załóż pierścień wibrujący. Ona go włącza i przez {cz} patrzy, jak reagujesz, dotykając Cię tylko jedną dłonią.', { cz: 60, z: ['pierscien'] }],
  ['oral', 'on', 'Pieść ją ustami przez {cz}. Ona dyktuje tempo dłonią na Twojej głowie.', { cz: 180, g: 'oral', kl: 1 }],
  ['oral', 'ona', 'Pieść go ustami przez {cz}. On nie może się ruszać ani Cię dotykać.', { cz: 180, g: 'oral', kl: 1 }],
  ['zabawki', 'k', 'Przez {cz} wodź wibratorem po wnętrzu <jego|jej> ud, coraz bliżej, ale celu nie dotykaj.', { cz: 45, z: ['wibrator'] }],
  ['dotyk', 'k', 'Dłonią doprowadź <go|ją> blisko szczytu i zatrzymaj się. <On|Ona> mówi „stop”, kiedy jest na krawędzi.'],
  ['oral', 'raz', '69 przez {cz}. Powoli, bez wyścigu, w rytmie tego, kto pierwszy zacznie jęczeć.', { cz: 120, g: 'oral' }],
  ['dotyk', 'k', 'Pokaż <mu|jej> na sobie, jak lubisz być [dotykany|dotykana]. Przez {cz} <on|ona> patrzy, a potem powtarza.', { cz: 60 }],
  ['zabawki', 'k', '[Pieść ją dildem, powoli, w rytmie, który ona dyktuje słowami|Pobaw się dildem na jego oczach. On mówi Ci tempo i głębokość, ale nie może dotknąć]. Przez {cz}.', { cz: 90, z: ['dildo'] }],
  ['zabawki', 'k', 'Wibrator na <jego|jej> najczulsze miejsce przez {cz}. Potem dziesięć sekund przerwy i jeszcze raz.', { cz: 45, z: ['wibrator'] }],
  ['pocalunki', 'k', 'Przez {cz} całuj <go|ją> wszędzie, tylko nie tam, gdzie <on|ona> najbardziej tego chce. Słodka tortura.', { cz: 60 }],
  ['zabawki', 'ona', 'Załóż mu pierścień, włącz wibracje i przez {cz} ocieraj się o niego, siedząc na nim, jeszcze bez wchodzenia.', { cz: 60, z: ['pierscien'] }],
  ['dotyk', 'on', 'Połóż ją na brzuchu. Przez {cz} całuj ją od karku po pośladki, a palcami wędruj po wnętrzu jej ud.', { cz: 90 }],
  ['oral', 'on', 'Przez {cz} całuj albo liż wnętrze jej ud. Potem jeden powolny ruch językiem przez sam środek i z powrotem na uda.', { cz: 60, g: 'oral' }],
  ['oral', 'ona', 'Przez {cz} całuj i liż wnętrze jego ud. Potem jeden długi ruch językiem od dołu do góry i z powrotem na uda.', { cz: 60, g: 'oral' }],
  ['dotyk', 'on', 'Wsuń w nią palec, potem dwa. Przez {cz} szukaj miejsca, przy którym ona przestaje oddychać.', { cz: 90, kl: 1 }],
  ['dotyk', 'ona', 'Obejmij go dłonią i pieść przez {cz} tak wolno, jak tylko potrafisz. Druga dłoń błądzi, gdzie chce.', { cz: 90, kl: 1 }],
  ['fantazje', 'ona', 'Tylko pończochy. Połóż się na plecach, rozchyl nogi i każ mu patrzeć przez {cz}. Dotykać mu nie wolno.', { cz: 30, z: ['ponczochy'] }],
  ['fantazje', 'on', 'Ona w okularach, Ty klęczysz przed nią. Pieść ją ustami przez {cz}, a ona patrzy na Ciebie znad oprawek.', { cz: 120, z: ['okulary'], g: 'oral' }],
  ['fantazje', 'ona', 'Załóż okulary i pieść go ustami przez {cz}, patrząc mu w oczy.', { cz: 90, z: ['okulary'], g: 'oral' }],
  ['dominacja', 'ona', 'Usiądź mu na twarzy. Przez {cz} Ty decydujesz o wszystkim: jak mocno, jak szybko i czy w ogóle wolno mu przestać.', { cz: 120, g: ['dom', 'oral'] }],
  ['dominacja', 'on', 'Przytrzymaj jej nadgarstki nad głową i pieść ją palcami przez {cz}. Nie wolno jej dojść bez Twojej zgody.', { cz: 90, g: 'dom' }],
  ['klapsy', 'on', 'Ona na czworakach. Pięć smagnięć pejczykiem po pośladkach, każde odliczane na głos. Po każdym pogłaszcz.', { z: ['pejcz'], g: 'klaps' }],
  ['klapsy', 'ona', 'On na kolanach, ręce za plecami, pejczyk w Twojej dłoni. Pięć smagnięć, za każde on dziękuje.', { z: ['pejcz'], g: ['klaps', 'dom'] }],
  ['zabawki', 'on', 'Masz pilota. Przez {cz} włączasz i wyłączasz jajeczko, kiedy chcesz. Ona w tym czasie pieści Cię dłonią i nie może przerwać.', { cz: 90, z: ['jajko'] }],
  ['dotyk', 'raz', 'Leżąc twarzą w twarz, pieśćcie się nawzajem dłońmi przez {cz}. Cały czas patrzcie sobie w oczy.', { cz: 90, kl: 1 }],
  ['oral', 'k', 'Weź kostkę lodu do ust i przez {cz} pieść <go|ją> zimnym językiem. Potem ogrzej to samo miejsce ciepłym.', { cz: 60, z: ['lod'], g: 'oral' }],
  ['zabawki', 'on', 'Dildo albo palce, wybierasz Ty. Ona ma zawiązane oczy i przez {cz} zgaduje, co w niej jest.', { cz: 60, z: ['dildo', 'opaska'] }],
  ['dotyk', 'on', 'Poproś, żeby dotykała się dla Ciebie przez {cz}. Patrzysz z bliska i opowiadasz jej, co widzisz.', { cz: 60 }],
  ['dotyk', 'ona', 'Każ mu się dotykać przez {cz}. Patrzysz i mówisz mu, jak ma to robić.', { cz: 60 }],
  ['oral', 'ona', 'Wybierz: przez {cz} sam język bez ust albo same usta bez języka. Powiedz mu, które, zanim zaczniesz.', { cz: 60, g: 'oral' }],
  ['oral', 'on', 'Wybierz: przez {cz} sam język albo język i palce. Ona mówi, które woli.', { cz: 90, g: 'oral' }],
  ['zabawki', 'k', 'Wibrator dla <niego|niej>, ale to <on|ona> mówi, gdzie i jak mocno. Przez {cz} jesteś tylko posłuszną dłonią.', { cz: 60, z: ['wibrator'] }],
  ['oral', 'k', 'Zejdź pocałunkami od <jego|jej> ust w dół: szyja, piersi, brzuch, aż na sam dół. Tam jeden długi pocałunek i z powrotem w górę.', { g: 'oral' }],
  ['zmysly', 'k', '<On|Ona> ma zawiązane oczy. Przez {cz} na zmianę usta, palce, oddech i lód, jeśli macie. <On|Ona> zgaduje, co czuje.', { cz: 90, z: ['opaska'] }],
  ['dotyk', 'on', 'Pieść jej łechtaczkę palcami, a ustami jej piersi. Przez {cz}, najpierw wolno, potem coraz szybciej.', { cz: 90 }],
  ['dotyk', 'ona', 'Usiądź mu między nogami i pieść go oburącz przez {cz}. Patrz, jak traci kontrolę.', { cz: 60 }],
  ['fantazje', 'raz', 'Odegrajcie scenkę przez {cz}: ona jest szefową, on nowym pracownikiem, który bardzo chce się wykazać. Albo odwrotnie, wybiera ona.', { cz: 180 }],
  ['dominacja', 'k', 'Skuj <mu|jej> ręce. Przez {cz} robisz, co chcesz, a <on|ona> może tylko prosić.', { cz: 120, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['dotyk', 'raz', 'Ocierajcie się o siebie nago przez {cz}, bez wchodzenia. Kto pierwszy poprosi o więcej, spełnia jedno życzenie drugiego.', { cz: 60 }],
  ['zabawki', 'ona', 'Pokaż mu, jak używasz wibratora, kiedy jesteś sama. Przez {cz} on tylko patrzy.', { cz: 90, z: ['wibrator'] }],
  ['oral', 'on', 'Połóż ją na krawędzi łóżka, uklęknij i całuj wnętrze jej ud przez {cz}, coraz bliżej.', { cz: 45, g: 'oral', kl: 1 }],
  ['dotyk', 'ona', 'Połóż go na plecach i usiądź mu na udach. Przez {cz} pieść go dłonią i nie pozwól mu się podnieść.', { cz: 60 }],
  ['oral', 'ona', 'Bierz go do ust powoli, centymetr po centymetrze, przez {cz}. Zatrzymaj się, kiedy zacznie dyszeć.', { cz: 45, g: 'oral' }],
  ['oral', 'on', 'Rozchyl ją palcami i przez {cz} pieść tylko czubkiem języka, wolno, w kółko.', { cz: 60, g: 'oral' }],
  ['dominacja', 'ona', 'Nie pozwalasz mu dojść. Pieść go dłonią przez {cz} i zatrzymuj się, ilekroć jest blisko. On ma prosić.', { cz: 120, g: 'dom' }],
  ['dominacja', 'on', 'Złap ją za włosy, delikatnie, ale pewnie. Przez {cz} prowadzisz jej usta tam, gdzie chcesz.', { cz: 60, g: ['dom', 'oral'] }],
  ['dotyk', 'k', 'Z lubrykantem: przez {cz} pieść palcem <jego|jej> pośladki i ich okolice. Powoli i rozmawiając, tylko tyle, na ile <on|ona> ma ochotę.', { cz: 60, z: ['lubrykant'], g: 'anal' }],
  ['rozmowa', 'k', 'Powiedz <mu|jej> szeptem, jak chcesz, żeby to się dziś skończyło. Pozycja, tempo, wszystko.'],
  ['dotyk', 'on', 'Sprawdź, jak bardzo jest mokra. Pokaż jej to na swoich palcach i powiedz, co z tym zrobisz.', { kl: 1 }],
  ['dotyk', 'ona', 'Pokaż mu, jak bardzo jesteś mokra. Weź jego palce i poprowadź je tam, gdzie chcesz.', { kl: 1 }],
]);

poziom(5, [
  ['dominacja', 'k', 'Skuj <mu|jej> ręce za plecami i zawiąż oczy, jeśli macie opaskę. Przez {cz} pieść <go|ją> ustami i dłońmi, zmieniając tempo bez ostrzeżenia.', { cz: 120, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['zabawki', 'on', 'Ona z jajeczkiem w środku, Ty z pilotem. Ona pieści Cię ustami, a Ty sterujesz jej przyjemnością. Kiedy ona przestaje, Ty wyłączasz. Przez {cz}.', { cz: 180, z: ['jajko'], g: 'oral' }],
  ['dominacja', 'k', 'Przez {cz} wydajesz <mu|jej> polecenia. <On|Ona> wykonuje wszystko, co mieści się w waszych granicach.', { cz: 120, g: 'dom' }],
  ['klapsy', 'k', 'Pięć klapsów pejczykiem albo dłonią. <On|Ona> odlicza każdy na głos i dziękuje. Po każdym pocałunek.', { g: 'klaps' }],
  ['zmysly', 'k', 'Oczy zawiązane, ręce skute. Przez {cz} na zmianę usta, palce, lód i zabawki. <On|Ona> zgaduje, co czuje.', { cz: 120, z: ['opaska', 'kajdanki'], g: 'wiazanie' }],
  ['dotyk', 'k', 'Doprowadź <go|ją> na skraj trzy razy z rzędu i za każdym razem przestań. Dopiero potem zdecydujesz, co dalej.'],
  ['dominacja', 'k', 'Ustal zasadę, która obowiązuje do końca gry. Na przykład „mówisz do mnie tylko szeptem” albo „pytasz o pozwolenie, zanim mnie dotkniesz”.', { g: 'dom' }],
  ['zabawki', 'ona', 'Załóż mu pierścień na najmocniejszy tryb. Usiądź na nim i poruszaj się przez {cz}. On nie może się ruszać.', { cz: 120, z: ['pierscien'] }],
  ['rozmowa', 'k', 'Jaką jedną rzecz [chciałbyś|chciałabyś], żeby <on|ona> Ci zrobił<|a> bez pytania? Powiedz to teraz, zgoda jest z góry.'],
  ['dotyk', 'k', 'Z lubrykantem, powoli: wsuń w <niego|nią> czubek palca i się zatrzymaj. <On|Ona> mówi, czy dalej. Przez {cz}.', { cz: 60, z: ['lubrykant'], g: 'anal' }],
  ['zabawki', 'k', 'Przytrzymaj <mu|jej> ręce nad głową i pieść wibratorem przez {cz}. Nie wolno <mu|jej> dojść bez Twojego pozwolenia.', { cz: 120, z: ['wibrator'], g: 'dom' }],
  ['zabawki', 'ona', 'Daj mu pilota do jajeczka i powiedz tylko: „Rób ze mną, co chcesz”. Przez {cz} nie wolno Ci go dotknąć, możesz tylko jęczeć.', { cz: 120, z: ['jajko'] }],
  ['oral', 'k', 'Całuj <jego|jej> stopy, wnętrze kolan i uda, powoli w górę. Na końcu drogi zostań przez {cz}.', { cz: 60, g: 'oral' }],
  ['dominacja', 'k', 'Przytrzymaj <go|ją> za nadgarstki i całuj tak, jakby to był ostatni raz. Przez {cz} <on|ona> nie może się wyrwać.', { cz: 45, g: 'dom' }],
  ['zabawki', 'on', 'Dildo w jej dłoni. Patrzysz z bliska i przez {cz} mówisz jej, co ma robić. Nie wolno Ci jej dotknąć.', { cz: 120, z: ['dildo'] }],
  ['dominacja', 'ona', 'On leży, Ty siadasz mu na klatce. Przez {cz} pieścisz się sama tuż przed jego twarzą. Może patrzeć, dotknąć nie może.', { cz: 90, g: 'dom' }],
  ['dominacja', 'ona', 'Skuj go. Usiądź mu na twarzy i pozwól sobie na wszystko przez {cz}. Ty decydujesz, kiedy wolno mu przestać.', { cz: 180, z: ['kajdanki'], g: ['dom', 'oral', 'wiazanie'] }],
  ['dominacja', 'on', 'Ułóż ją na kolanach, z twarzą w poduszce. Przez {cz} pieść ją palcami od tyłu, drugą ręką trzymając ją za kark.', { cz: 90, g: 'dom' }],
  ['klapsy', 'on', 'Skuj jej ręce. Przez {cz} pejczyk na zmianę z pocałunkami. Na każde Twoje pytanie ona odpowiada kolorem: zielony, żółty, czerwony.', { cz: 120, z: ['pejcz', 'kajdanki'], g: ['klaps', 'wiazanie', 'dom'] }],
  ['klapsy', 'ona', 'On klęczy. Przez {cz} muskasz pejczykiem jego plecy, pośladki i uda, przeplatając to pieszczotą dłoni. Nie wolno mu się ruszyć.', { cz: 120, z: ['pejcz'], g: ['klaps', 'dom'] }],
  ['fantazje', 'ona', 'Pończochy, okulary i nic więcej. Usiądź na krześle i każ mu podejść na kolanach. Co dalej, decydujesz Ty.', { z: ['ponczochy', 'okulary'] }],
  ['fantazje', 'on', 'Ona w pończochach. Kochaj się z nią przez {cz}, trzymając dłonie tylko na koronce.', { cz: 120, z: ['ponczochy'] }],
  ['zabawki', 'raz', 'Ona z jajeczkiem, on z pierścieniem, oboje na średnim trybie. Przez {cz} rozmawiacie normalnie o pogodzie. Kto pierwszy się złamie, spełnia życzenie drugiego.', { cz: 90, z: ['jajko', 'pierscien'] }],
  ['fantazje', 'k', 'Przez {cz} grasz kogoś obcego, kogo <on|ona> <zaprosił|zaprosiła> do domu na jedną noc. Nie wychodź z roli.', { cz: 300 }],
  ['dominacja', 'k', 'Na kolana. <On|Ona> klęczy przed Tobą i przez {cz} robi ustami dokładnie to, co mówisz. Słowo po słowie.', { cz: 120, g: ['dom', 'oral'] }],
  ['dominacja', 'k', 'Skuj <go|ją> i odejdź na chwilę. Wróć po {cz} i zacznij całować tam, gdzie <on|ona> najmniej się spodziewa.', { cz: 30, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['oral', 'k', 'Opaska na oczy, a potem na zmianę kostka lodu i gorące usta. Wszędzie, także tam. Przez {cz}.', { cz: 90, z: ['lod', 'opaska'], g: 'oral' }],
  ['rozmowa', 'raz', 'Każde z was wyznaje jedną fantazję, której jeszcze nigdy nie powiedziało na głos. Drugie odpowiada tylko: „kiedyś”, „może dziś” albo „nie”.'],
  ['oral', 'on', 'Pieść ją ustami aż do krawędzi i przestań. Trzy razy. Za czwartym możesz już nie przestawać, jeśli ona ładnie poprosi.', { g: 'oral' }],
  ['oral', 'ona', 'Pieść go ustami aż do krawędzi i przestań. Trzy razy. Za czwartym Ty decydujesz, czy przestać.', { g: 'oral' }],
  ['zabawki', 'ona', 'Przyłóż wibrator u nasady i jednocześnie pieść go ustami przez {cz}. On ma być cicho.', { cz: 60, z: ['wibrator'], g: ['oral', 'dom'] }],
  ['dominacja', 'on', 'Powiedz jej, czego chcesz, krótko i stanowczo. Przez {cz} ona może odpowiadać tylko „tak”.', { cz: 120, g: 'dom' }],
  ['dominacja', 'on', 'Zwiąż jej ręce za plecami i połóż ją na brzuchu. Przez {cz} pieść ją od tyłu ustami i palcami.', { cz: 120, g: ['wiazanie', 'dom', 'oral'] }],
  ['dotyk', 'on', 'Jedną ręką pieść jej łechtaczkę, drugą, z lubrykantem, delikatnie jej pośladki. Przez {cz}. Ona mówi, ile chce.', { cz: 90, z: ['lubrykant'], g: 'anal' }],
  ['zmysly', 'raz', 'Przez {cz} dotykacie się wyłącznie ustami. Dłonie leżą na łóżku.', { cz: 90 }],
  ['dotyk', 'k', 'Wybierz: przez {cz} <on|ona> leży bez ruchu, a Ty pieścisz, albo przez {cz} <on|ona> pieści Ciebie, a Ty nie możesz się ruszyć.', { cz: 90 }],
  ['fantazje', 'ona', 'Idź do drugiego pokoju i zadzwoń do niego. Przez {cz} opowiadaj przez telefon, co właśnie sama sobie robisz. Potem może przyjść.', { cz: 60 }],
  ['zabawki', 'on', 'Jajeczko w niej, pilot u Ciebie. Poproś, żeby przyniosła Ci coś do picia z kuchni. Bawisz się pilotem przez całą drogę.', { z: ['jajko'], g: 'dom' }],
  ['klapsy', 'k', 'Przez {cz} zadajesz <mu|jej> pytania. Każde „tak” kończy się klapsem.', { cz: 60, g: 'klaps' }],
  ['dominacja', 'ona', 'Zabierz mu ręce: przez {cz} trzyma je za głową, a Ty robisz z nim, co chcesz. Jeśli je ruszy, zaczynasz od nowa.', { cz: 120, g: 'dom' }],
  ['dotyk', 'on', 'Doprowadź ją palcami do samego szczytu. Bez pośpiechu i bez licznika. Ona może mówić tylko „jeszcze”.'],
  ['dotyk', 'ona', 'Doprowadź go dłonią albo ustami na samą krawędź i trzymaj go tam przez {cz}. Ani w górę, ani w dół.', { cz: 60 }],
  ['fantazje', 'k', 'Okulary na niej i tak zostają. Przez {cz} kochacie się, a ona nie może ich zdjąć, choćby zaparowały.', { cz: 120, z: ['okulary'] }],
  ['zabawki', 'on', 'Wibrator na zewnątrz, dildo albo palce w środku. Przez {cz} ona ma tylko leżeć i brać.', { cz: 120, z: ['wibrator', 'dildo'] }],
  ['dominacja', 'ona', 'Siadasz mu na twarzy tyłem, tak żebyś widziała całe jego ciało. Przez {cz} pieścisz go dłonią, a on Ciebie ustami.', { cz: 120, g: ['oral', 'dom'] }],
  ['dotyk', 'on', 'Ona mokra i chętna? Każ jej to powiedzieć na głos, zanim cokolwiek dostanie.', { g: 'dom' }],
]);

poziom(6, [
  ['seks', 'raz', 'Na jeźdźca: ona na górze, on leży nieruchomo. Przez {cz} ona decyduje o wszystkim.', { cz: 180, kl: 1 }],
  ['seks', 'raz', 'Na łyżeczkę: powoli, blisko, z szeptami do ucha. Przez {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'raz', 'Misjonarz z pierścieniem. Niech wibracje dotykają jej łechtaczki. Przez {cz} nikt nie może przyspieszyć.', { cz: 120, z: ['pierscien'] }],
  ['seks', 'raz', 'Od tyłu, z jajeczkiem przyłożonym do jej łechtaczki. Pilot trzyma ona. Przez {cz}.', { cz: 120, z: ['jajko'] }],
  ['seks', 'raz', 'Od tyłu. On trzyma ją za biodra, ona mówi, kiedy mocniej. Przez {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'k', 'Zatrzymaj się w środku. Przez {cz} bez ruchu, tylko patrzycie sobie w oczy. Potem wróćcie, wolniej niż przedtem.', { cz: 30 }],
  ['seks', 'raz', 'On siedzi, ona na nim, twarzą w twarz. Przez {cz} całujecie się bez przerwy.', { cz: 120 }],
  ['seks', 'raz', 'Wibrator na jej łechtaczce w trakcie. Trzyma go on, a ona musi powiedzieć „stop”, zanim dojdzie. Przez {cz}.', { cz: 120, z: ['wibrator'] }],
  ['seks', 'k', 'Wybierz pozycję i szepnij ją <mu|jej> do ucha. Wchodzicie w nią teraz, na {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'k', 'Przez {cz} zmieniasz tempo co kilka sekund: wolno, szybko, wolno. <On|Ona> nie wie, co będzie dalej.', { cz: 90 }],
  ['seks', 'raz', '[Ona skuta, Ty prowadzisz|On skuty, Ty prowadzisz]. Przez {cz} nikt nie dochodzi, dopóki prowadzący nie pozwoli.', { cz: 180, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['seks', 'raz', 'Na krawędzi łóżka: ona leży, on stoi. Przez {cz} ona nie spuszcza z niego wzroku.', { cz: 120 }],
  ['seks', 'raz', 'Ona w pończochach, nogi na jego ramionach. Przez {cz} on całuje jej łydki przez koronkę.', { cz: 120, z: ['ponczochy'] }],
  ['seks', 'raz', 'Ona w okularach, na górze. Przez {cz} patrzy na niego znad oprawek i nie pozwala mu zamknąć oczu.', { cz: 120, z: ['okulary'] }],
  ['seks', 'on', 'Weź ją od tyłu, trzymając za włosy albo za kark, tak jak lubi. Przez {cz}. Ona odpowiada tylko kolorami: zielony, żółty, czerwony.', { cz: 120, g: 'dom' }],
  ['seks', 'ona', 'Ujeżdżaj go, przyciskając jego ręce do łóżka. Przez {cz} nie wolno mu dojść bez Twojej zgody.', { cz: 180, g: 'dom' }],
  ['seks', 'raz', 'Od tyłu, co jakiś czas klaps. Ona mówi, czy mocniej. Przez {cz}.', { cz: 120, g: 'klaps' }],
  ['seks', 'raz', 'Na stojąco, przy ścianie albo przy szafie. Przez {cz}, jak w filmie, tylko lepiej.', { cz: 90 }],
  ['seks', 'raz', 'Ona na brzuchu, nogi razem, on na niej. Powoli i głęboko, przez {cz}.', { cz: 180 }],
  ['seks', 'raz', 'Na boku, twarzą w twarz, nogi splecione. Przez {cz} kochacie się bardzo powoli i nie przestajecie się całować.', { cz: 180 }],
  ['seks', 'k', 'Przez {cz} prowadzisz rytm, ale <on|ona> co jakiś czas mówi „wolniej” albo „szybciej”, a Ty słuchasz.', { cz: 120 }],
  ['seks', 'raz', 'Ona na górze, tyłem do niego. On trzyma ją za biodra i patrzy. Przez {cz}.', { cz: 120 }],
  ['seks', 'raz', 'Ona na górze, on z pierścieniem. Przez {cz} ona ociera się o niego, prawie się nie poruszając, aż wibracje zrobią swoje.', { cz: 180, z: ['pierscien'] }],
  ['seks', 'raz', 'Jeśli oboje macie ochotę: dużo lubrykantu, dużo czasu, ona prowadzi. Na łyżeczkę, powoli, bez żadnego celu.', { z: ['lubrykant'], g: 'anal' }],
  ['seks', 'raz', 'Kochajcie się przed lustrem, tak żebyście oboje widzieli. Przez {cz} ona patrzy na niego w lustrze.', { cz: 120 }],
  ['seks', 'raz', 'Ona na plecach, z poduszką pod biodrami, on klęczy. Przez {cz} jego kciuk pieści jej łechtaczkę.', { cz: 180, kl: 1 }],
  ['seks', 'k', 'Przez {cz} szepcz <mu|jej> do ucha: co czujesz, co widzisz, czego chcesz.', { cz: 120 }],
  ['seks', 'raz', 'Zmieńcie miejsce: fotel, kanapa, stół. Przez {cz}.', { cz: 180 }],
  ['seks', 'k', 'Przez {cz} <on|ona> leży nieruchomo, a Ty robisz wszystko. Jeśli się ruszy, zaczynasz od nowa.', { cz: 120, g: 'dom' }],
  ['seks', 'raz', 'Ona trzyma na sobie wibrator, on porusza się w niej. Przez {cz} tempo dyktuje wibrator.', { cz: 180, z: ['wibrator'] }],
  ['seks', 'on', 'Wyjdź z niej i pieść ją ustami przez {cz}. Potem wróć.', { cz: 60, g: 'oral' }],
  ['seks', 'ona', 'Zsuń się z niego i pieść go ustami przez {cz}, a potem wróć na górę.', { cz: 60, g: 'oral' }],
  ['seks', 'raz', 'On oparty o wezgłowie, ona na nim tyłem do niego. Jego dłonie pieszczą ją z przodu. Przez {cz}.', { cz: 180 }],
  ['seks', 'k', 'Ulubiona pozycja <jego|jej>, a Ty dajesz z siebie wszystko. Przez {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'raz', 'Bardzo wolno, przez {cz}: jeden ruch na trzy oddechy. Kto pierwszy przyspieszy, ten wybiera następną pozycję dla drugiego.', { cz: 120 }],
  ['seks', 'on', 'Doprowadź ją do szczytu, zanim sam dojdziesz. Dłoń, usta, zabawka, cokolwiek działa. Bez licznika.'],
  ['seks', 'ona', 'Ty decydujesz, kiedy on dojdzie. Możesz go zatrzymać raz albo dwa razy, zanim pozwolisz.', { g: 'dom' }],
  ['seks', 'raz', 'Jajeczko w niej, pilot u niego, a ona pieści go dłonią. Kto pierwszy nie wytrzyma, wybiera pozycję na finał.', { z: ['jajko'] }],
  ['seks', 'raz', 'Misjonarz, czoło przy czole. Przez {cz} patrzycie sobie w oczy i ich nie zamykacie.', { cz: 120, kl: 1 }],
  ['seks', 'raz', 'Ona z rękami związanymi nad głową, on nad nią. Przez {cz} każde jej „jeszcze” jest rozkazem.', { cz: 120, g: 'wiazanie' }],
  ['seks', 'raz', 'Na kolanach, oboje wyprostowani, on za nią. Jego dłoń na jej szyi albo piersi, usta przy jej uchu. Przez {cz}.', { cz: 120 }],
  ['seks', 'k', 'Wybierz: szybko i mocno albo powoli i głęboko. Przez {cz}, a zmienić zdanie wolno tylko raz.', { cz: 120 }],
]);

/* ---------------------------------------------------------- identyfikatory */

function skrot(tekst) {
  let h = 2166136261;
  for (let i = 0; i < tekst.length; i += 1) {
    h ^= tekst.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export const KARTY = T.map((k) => ({ ...k, g: k.g ? [].concat(k.g) : [], id: skrot(`${k.p}|${k.tx}`) }));
export const KARTA = Object.fromEntries(KARTY.map((k) => [k.id, k]));

/** Na koniec zawsze to samo: czułość. */
export const FINAL = {
  id: 'final', p: 6, kat: 'zmysly', dla: 'raz', g: [],
  tx: 'Bez licznika i bez telefonu. Kiedy już będzie po wszystkim, zostańcie chwilę blisko: woda, koc, przytulenie i jedno zdanie o tym, co było dziś najlepsze.',
};

/* ---------------------------------------------------------- odmiana */

function czas(s) {
  if (s < 60) return `${s} sekund`;
  if (s === 60) return 'minutę';
  if (s === 90) return 'półtorej minuty';
  const m = Math.round(s / 60);
  return `${m} ${m >= 2 && m <= 4 ? 'minuty' : 'minut'}`;
}

/**
 * Wstawia właściwe formy i czas do tekstu karty.
 * @param {object} karta
 * @param {number} aktor  0 on, 1 ona
 */
export function tekst(karta, aktor) {
  const partner = 1 - aktor;
  return karta.tx
    .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, z) => (aktor === 0 ? m : z))
    .replace(/<([^|>]*)\|([^>]*)>/g, (_, m, z) => (partner === 0 ? m : z))
    .replaceAll('{cz}', karta.cz ? czas(karta.cz) : '');
}

/** Klimaty, których karta wymaga przy danym wykonawcy. */
export function klimatyKarty(karta, aktor) {
  return karta.g.map((g) => (g === 'dom' ? (aktor === 0 ? 'dom_on' : 'dom_ona') : g));
}

/** Kto może wykonać kartę: lista graczy. */
export function wykonawcy(karta) {
  if (karta.dla === 'on') return [0];
  if (karta.dla === 'ona') return [1];
  return [0, 1];
}

/**
 * Czy karta jest dostępna dla danego wykonawcy przy waszych ustawieniach.
 * Zwraca null, gdy tak, albo powód blokady.
 */
export function blokada(karta, aktor, { rzeczy, klimaty }) {
  if (!wykonawcy(karta).includes(aktor)) return 'dla drugiej osoby';
  const brak = (karta.z || []).filter((z) => !rzeczy.includes(z));
  if (brak.length) return `brak: ${brak.map((z) => RZECZY.find((r) => r.id === z)?.nazwa.toLowerCase()).join(', ')}`;
  const wyl = klimatyKarty(karta, aktor).filter((g) => klimaty.some((k) => k && k[g] === false));
  if (wyl.length) return `wyłączone: ${wyl.map((g) => KLIMATY.find((k) => k.id === g)?.nazwa.toLowerCase()).join(', ')}`;
  return null;
}
