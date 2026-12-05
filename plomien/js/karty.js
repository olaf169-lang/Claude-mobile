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
  ['rozmowa', 'k', 'Kiedy pierwszy raz [pomyślałeś|pomyślałaś], że chcesz <go|ją> rozebrać? Opowiedz.'],
  ['rozmowa', 'k', 'Który wasz numerek wspominasz najczęściej? Opowiedz go <mu|jej> do ucha.'],
  ['zmysly', 'raz', 'Patrzcie sobie w oczy przez {cz}. Kto pierwszy się zaśmieje, daje buziaka tam, gdzie wskaże drugie.', { cz: 30 }],
  ['rozmowa', 'k', 'Dokończ trzy razy: „Najbardziej mnie kręcisz, kiedy...”.', { kl: 1 }],
  ['rozmowa', 'k', 'Powiedz <mu|jej>, co najbardziej lubisz w <jego|jej> ciele. Konkretnie, bez ogólników.'],
  ['rozmowa', 'k', 'Pokaż palcem miejsce na <jego|jej> ciele, które dziś najbardziej chcesz dotknąć. Na razie bez dotykania.'],
  ['zmysly', 'k', 'Zatańcz dla <niego|niej> przez {cz}. Wolno, biodrami, jeszcze w ciuchach.', { cz: 60 }],
  ['rozmowa', 'k', 'Opisz trzema słowami, na co masz dziś ochotę. <On|Ona> może dopytywać, ale odpowiadasz tylko „tak” albo „nie”.'],
  ['rozmowa', 'k', 'Gdzie poza sypialnią [chciałbyś|chciałabyś] się z <nim|nią> kochać? Opisz to miejsce.'],
  ['pocalunki', 'k', 'Całuj <go|ją> powoli: dłoń, nadgarstek, zgięcie łokcia. Na tym koniec.'],
  ['rozmowa', 'raz', 'Toast. Każde mówi, co w ciele drugiego lubi najbardziej.'],
  ['rozmowa', 'k', 'Co <on|ona> ma dziś na sobie, co Cię kusi? Powiedz, co z tym później zrobisz.'],
  ['zmysly', 'raz', 'Czoło przy czole. Oddychajcie razem przez {cz}.', { cz: 45 }],
  ['rozmowa', 'k', 'Co takiego <on|ona> robi, że od razu masz na <niego|nią> ochotę?'],
  ['rozmowa', 'k', 'Opowiedz swój najgorętszy sen z <nim|nią>. Możesz trochę podkoloryzować.'],
  ['zmysly', 'k', 'Przez {cz} wodź palcem po <jego|jej> ustach, brwiach i szyi. <On|Ona> ma zamknięte oczy.', { cz: 30 }],
  ['rozmowa', 'k', 'Wybierz: zdradź fantazję, o której <on|ona> nie wie, albo pokaż na sobie, gdzie lubisz dotyk.'],
  ['pocalunki', 'k', 'Pocałuj <go|ją> tak jak na początku znajomości: łapczywie i trochę niezdarnie.'],
  ['zmysly', 'k', 'Powąchaj <jego|jej> szyję od ucha do obojczyka. Powiedz, czym pachnie.'],
  ['rozmowa', 'k', 'Dokończ: „Dziś w nocy chcę, żebyś...”. Jedno życzenie, konkretne.', { kl: 1 }],
  ['fantazje', 'on', 'Poproś ją, żeby założyła okulary. Popatrz na nią przez {cz} i powiedz, co Ci chodzi po głowie.', { cz: 30, z: ['okulary'] }],
  ['fantazje', 'ona', 'Załóż okulary i nic nie mów. Zobacz, jak szybko on zareaguje.', { z: ['okulary'] }],
  ['rozmowa', 'k', 'Jaką minę <on|ona> robi w łóżku, która Cię kręci? Spróbuj ją zrobić.'],
  ['dotyk', 'k', 'Przytul <go|ją> od tyłu i przez {cz} chuchaj <mu|jej> w kark.', { cz: 30 }],
  ['rozmowa', 'raz', 'Każde mówi jedną rzecz, na którą dziś ma ochotę, i jedną, na którą nie. Bez dyskusji.'],
  ['pocalunki', 'k', 'Zbliż usta do <jego|jej> ust i stop. Przez {cz} <on|ona> nie może się przysunąć.', { cz: 20 }],
  ['zmysly', 'k', 'Przez {cz} szepcz <mu|jej> do ucha pojedyncze słowa. Im mniej przyzwoite, tym lepiej.', { cz: 30 }],
  ['rozmowa', 'k', 'Kiedy ostatnio [myślałeś|myślałaś] o <nim|niej> w ciągu dnia w nieprzyzwoity sposób? Gdzie [byłeś|byłaś] i co sobie [wyobrażałeś|wyobrażałaś]?'],
  ['pocalunki', 'raz', 'Długi pocałunek z ręką na karku. Przez {cz}, bez pośpiechu.', { cz: 45, kl: 1 }],
  ['dotyk', 'k', 'Całuj po kolei <jego|jej> palce. Ostatni weź do ust.'],
  ['fantazje', 'ona', 'Powiedz mu, że masz na później niespodziankę. Pokaż tylko kawałek koronki od pończoch.', { z: ['ponczochy'] }],
  ['rozmowa', 'k', 'Gdzie prawie się kiedyś kochaliście, ale coś przeszkodziło? Opowiedz, co by było dalej.'],
  ['zmysly', 'k', 'Głaszcz <go|ją> po karku i włosach przez {cz}. Tylko tyle.', { cz: 45 }],
  ['rozmowa', 'raz', 'Połóżcie pejczyk na widoku. Każde mówi, do czego by go dziś użyło.', { z: ['pejcz'], g: 'klaps' }],
]);

poziom(2, [
  ['pocalunki', 'k', 'Całuj <jego|jej> szyję przez {cz}. Tylko szyję, nawet jak <on|ona> prosi o więcej.', { cz: 45, kl: 1 }],
  ['masaz', 'k', 'Masuj <mu|jej> kark i ramiona przez {cz}. Wolno, aż usłyszysz westchnienie.', { cz: 60 }],
  ['pocalunki', 'raz', 'Całujcie się przez {cz} samymi wargami, bez języka.', { cz: 30 }],
  ['pocalunki', 'k', 'Pokaż <mu|jej> miejsce, w którym lubisz pocałunki, a o którym <on|ona> pewnie nie wie. Niech tam całuje.'],
  ['rozbieranie', 'k', 'Zdejmij z <niego|niej> jedną rzecz, używając tylko ust i jednej ręki.'],
  ['zmysly', 'k', 'Piórkiem po <jego|jej> karku, plecach i bokach przez {cz}. Na koniec narysuj literę do zgadnięcia.', { cz: 60, z: ['piorko'] }],
  ['pocalunki', 'k', 'Przygryź <mu|jej> płatek ucha i szepnij, co chcesz dziś z <nim|nią> robić.'],
  ['pocalunki', 'raz', 'Całujcie się przez {cz} z rękami za plecami. Kto pierwszy użyje rąk, zdejmuje coś z siebie.', { cz: 45 }],
  ['dotyk', 'k', '[Posadź ją sobie na kolanach|Usiądź mu na kolanach, przodem do niego] i całujcie się przez {cz}.', { cz: 60, kl: 1 }],
  ['rozmowa', 'k', 'Jaką fantazję [chciałbyś|chciałabyś] z <nim|nią> spełnić w tym roku? Ze szczegółami.'],
  ['zmysly', 'k', 'Przeciągnij kostką lodu po <jego|jej> szyi i obojczykach, a potem rozgrzej to miejsce ustami.', { z: ['lod'] }],
  ['rozbieranie', 'k', 'Zdejmij z siebie jedną rzecz, najwolniej jak potrafisz. <On|Ona> tylko patrzy.'],
  ['dotyk', 'k', 'Wsuń ręce pod <jego|jej> ubranie i przez {cz} głaszcz plecy i brzuch. Niczego nie zdejmuj.', { cz: 45 }],
  ['zmysly', 'k', 'Zawiąż <mu|jej> oczy. Pocałuj w trzy miejsca, a <on|ona> zgaduje, gdzie będzie czwarte.', { z: ['opaska'] }],
  ['pocalunki', 'k', 'Przez {cz} całuj albo liż <jego|jej> szyję, od ucha w dół do dekoltu.', { cz: 30 }],
  ['dotyk', 'k', 'Przez {cz} przesuwaj rękę po <jego|jej> udzie, przez ubranie, coraz wyżej. Krocza nie ruszasz.', { cz: 30 }],
  ['rozbieranie', 'k', 'Rozepnij <mu|jej> guzik albo zamek. Każdy odsłonięty kawałek skóry całujesz.'],
  ['dotyk', 'raz', 'Przytulcie się i bujajcie przez {cz}, jakby leciała wolna piosenka.', { cz: 60 }],
  ['zmysly', 'k', 'Przez {cz} dmuchaj <mu|jej> w kark, raz ciepło, raz chłodno.', { cz: 30 }],
  ['rozmowa', 'k', 'Powiedz, co [poczułeś|poczułaś] przy ostatnim pocałunku i gdzie dokładnie.'],
  ['dominacja', 'ona', 'Popchnij go na łóżko albo fotel i usiądź na nim okrakiem. Przez {cz} on się nie rusza, a całujesz tylko Ty.', { cz: 45, g: 'dom' }],
  ['dominacja', 'on', 'Przyprzyj ją do ściany, złap za nadgarstki i całuj przez {cz}.', { cz: 30, g: 'dom' }],
  ['fantazje', 'ona', 'Załóż pończochy, a jak masz, to i szpilki. Wróć bez słowa i usiądź tak, żeby widział koronkę.', { z: ['ponczochy'] }],
  ['fantazje', 'ona', 'Załóż okulary i spójrz na niego znad oprawek. Przez {cz} mów do niego szeptem, jak niegrzeczna bibliotekarka.', { cz: 60, z: ['okulary'] }],
  ['masaz', 'k', 'Masuj <mu|jej> stopy przez {cz}. Na koniec pocałuj kostkę od środka.', { cz: 60 }],
  ['pocalunki', 'k', 'Znajdź miejsce, w którym jeszcze <go|jej> nie [całowałeś|całowałaś]. Masz na to {cz}.', { cz: 30 }],
  ['dotyk', 'k', 'Usiądź za <nim|nią> i przez {cz} głaszcz <jego|jej> brzuch pod ubraniem, z ustami przy uchu.', { cz: 45 }],
  ['rozbieranie', 'raz', 'Rozbierzcie się nawzajem do pasa, rzecz po rzeczy. Po każdej buziak.'],
  ['zmysly', 'k', 'Przez {cz} muskaj <jego|jej> skórę samymi wargami, bez całowania.', { cz: 30 }],
  ['rozmowa', 'k', 'Wybierz jedną rzecz, którą <on|ona> zrobi Ci dziś później. Powiedz szeptem. <On|Ona> odpowiada tylko: „zrobię”.'],
  ['dotyk', 'k', 'Wpleć palce w <jego|jej> włosy i przyciągnij do pocałunku. Pociągnij lekko, jeśli <on|ona> lubi.', { kl: 1 }],
  ['klapsy', 'k', 'Jeden klaps przez ubranie. Zostaw rękę na miejscu i zapytaj, czy jeszcze.', { g: 'klaps' }],
  ['masaz', 'k', 'Wmasuj olejek w <jego|jej> ramiona i dłonie. Masz {cz}.', { cz: 60, z: ['olejek'] }],
  ['pocalunki', 'k', 'Całuj <go|ją> przez {cz} tak, jak [sam|sama] lubisz być [całowany|całowana]. Potem <on|ona> oddaje.', { cz: 30, kl: 1 }],
  ['fantazje', 'on', 'Zdejmij jej okulary, pocałuj w powieki i załóż je z powrotem. Jeśli się zgodzi, zostają do końca gry.', { z: ['okulary'] }],
  ['zmysly', 'raz', 'Jedno ma zawiązane oczy, drugie przez {cz} całuje je gdzie popadnie. Potem zmiana.', { cz: 60, z: ['opaska'] }],
  ['rozmowa', 'k', 'Co Cię najbardziej kręci w tym, jak <on|ona> pachnie, smakuje albo jęczy?'],
  ['dotyk', 'on', 'Przez {cz} głaszcz jej piersi przez ubranie, patrząc jej w oczy.', { cz: 30 }],
  ['dotyk', 'ona', 'Przejedź ręką po jego rozporku przez {cz}, a potem udawaj, że nic się nie stało.', { cz: 20 }],
  ['pocalunki', 'k', 'Całuj <go|ją> po karku, łopatkach i w dół kręgosłupa.'],
  ['fantazje', 'raz', 'Wyciągnijcie kajdanki. Każde mówi, kogo dziś w nich widzi i co by wtedy zrobiło.', { z: ['kajdanki'], g: 'wiazanie' }],
  ['klapsy', 'ona', 'Weź pejczyk i przesuń nim powoli po jego udzie. Nic więcej. Niech wie, że jeszcze się przyda.', { z: ['pejcz'], g: ['klaps', 'dom'] }],
]);

poziom(3, [
  ['rozbieranie', 'k', 'Rozbierz <go|ją> do bielizny. Każdy odsłonięty kawałek całuj.', { kl: 1 }],
  ['masaz', 'k', 'Masaż z olejkiem przez {cz}: plecy, pośladki, uda. Ręce wędrują, ale omijają krocze.', { cz: 180, z: ['olejek'] }],
  ['rozbieranie', 'k', 'Striptiz do jednej piosenki. <On|Ona> patrzy i nie może dotykać.', { cz: 180 }],
  ['pocalunki', 'k', 'Przez {cz} całuj albo liż <jego|jej> brzuch tuż nad bielizną. Niżej nie wolno.', { cz: 45 }],
  ['rozmowa', 'k', 'Co najbardziej lubisz, kiedy <on|ona> jest na Tobie? Konkretnie.'],
  ['dotyk', 'on', 'Całuj i ugniataj jej piersi przez {cz}. Ona mówi tylko „mocniej” albo „delikatniej”.', { cz: 60, kl: 1 }],
  ['pocalunki', 'ona', 'Zejdź pocałunkami od jego szyi do pępka. Powoli.'],
  ['dotyk', 'raz', 'Lustro: jedno dotyka siebie, a drugie powtarza to samo na partnerze. Każde prowadzi przez {cz}.', { cz: 60 }],
  ['zmysly', 'k', 'Zawiąż <mu|jej> oczy. Przez {cz} dotykaj wszędzie poza bielizną. Wolno <mu|jej> mówić tylko „tak” i „jeszcze”.', { cz: 60, z: ['opaska'] }],
  ['dotyk', 'k', 'Pocieraj <go|ją> przez bieliznę przez {cz}, a potem nagle przestań.', { cz: 30 }],
  ['rozmowa', 'k', 'Szepnij <mu|jej>, co zrobisz z <nim|nią> na następnym poziomie. Bez owijania w bawełnę.'],
  ['zmysly', 'k', 'Kostka lodu po <jego|jej> piersiach i brzuchu, a zaraz za nią Twoje usta. Przez {cz}.', { cz: 45, z: ['lod'] }],
  ['klapsy', 'k', 'Trzy klapsy w tyłek, każdy mocniejszy. Po każdym pocałuj to miejsce.', { g: 'klaps' }],
  ['rozmowa', 'k', 'Jaki <jego|jej> dźwięk w łóżku najbardziej Cię kręci? Spróbuj go z <niego|niej> wydobyć.'],
  ['zabawki', 'k', 'Wibrator na najsłabszym biegu: kark, sutki, wnętrze ud. Przez {cz}, z dala od bielizny.', { cz: 45, z: ['wibrator'] }],
  ['dotyk', 'on', 'Wsuń rękę w jej majtki tylko na chwilę. Sprawdź, czy jest mokra, i powiedz, co poczułeś.', { kl: 1 }],
  ['dotyk', 'ona', 'Wsuń rękę w jego bokserki i złap go. Przez {cz} nie ruszaj ręką, tylko patrz mu w oczy.', { cz: 20 }],
  ['fantazje', 'ona', 'Zostań w samych pończochach i majtkach. Przejdź się przed nim tam i z powrotem. Wolno mu dotknąć tylko koronki.', { z: ['ponczochy'] }],
  ['fantazje', 'on', 'Całuj jej nogę od kostki w górę, przez pończochę, aż do koronki. Tam stop.', { z: ['ponczochy'] }],
  ['fantazje', 'ona', 'Okulary na nos, stanik zdejmij. Usiądź mu na kolanach. Przez {cz} może tylko patrzeć.', { cz: 30, z: ['okulary'] }],
  ['dominacja', 'ona', 'Teraz Ty rządzisz. Przez {cz} on robi, co każesz, i mówi do Ciebie „pani”.', { cz: 120, g: 'dom' }],
  ['dominacja', 'on', 'Przez {cz} wydajesz polecenia: jak ma się ułożyć, co zdjąć, gdzie trzymać ręce.', { cz: 90, g: 'dom' }],
  ['klapsy', 'on', 'Pejczykiem po jej plecach i udach, raz lekko, raz mocniej. Ona mówi, ile jeszcze.', { z: ['pejcz'], g: 'klaps' }],
  ['klapsy', 'ona', 'Przejedź pejczykiem po jego klatce i udach, a potem raz porządnie smagnij.', { z: ['pejcz'], g: ['klaps', 'dom'] }],
  ['masaz', 'k', 'Usiądź <mu|jej> okrakiem na tyłku i masuj plecy przez {cz}. Biodra mogą pracować.', { cz: 90 }],
  ['oral', 'k', 'Całuj <go|ją> przez bieliznę przez {cz}. Gorący oddech dozwolony.', { cz: 30, g: 'oral' }],
  ['dotyk', 'raz', 'Połóżcie się w samej bieliźnie. Przez {cz} dotykacie się tylko opuszkami palców.', { cz: 90 }],
  ['zmysly', 'k', 'Przez {cz} wodź ustami po <jego|jej> brzuchu, ledwo dotykając. Na koniec jeden mocny buziak.', { cz: 30 }],
  ['rozbieranie', 'k', 'Zdejmij <mu|jej> bieliznę zębami albo jedną ręką. Wybierz [sam|sama].'],
  ['rozmowa', 'raz', 'Na zmianę mówicie, co chcecie dziś poczuć. Po trzy rzeczy, każda śmielsza.'],
  ['dotyk', 'on', 'Pocieraj ją przez majtki dwoma palcami, małymi kółkami, przez {cz}. Ona ma się nie ruszać.', { cz: 60, kl: 1 }],
  ['dotyk', 'ona', 'Pocieraj go przez bokserki przez {cz}, tak wolno, żeby zaczął prosić.', { cz: 60, kl: 1 }],
  ['dominacja', 'k', 'Zwiąż <mu|jej> nadgarstki paskiem od szlafroka albo szalem. Przez {cz} całujesz, gdzie chcesz.', { cz: 60, g: 'wiazanie' }],
  ['zmysly', 'k', 'Piórkiem po wnętrzu ud, brzuchu i piersiach. Przez {cz}.', { cz: 60, z: ['piorko'] }],
  ['zabawki', 'ona', 'Pokaż mu jajeczko i pilota. Powiedz, że niedługo jedno z was dostanie pilota. Niech zgaduje które.', { z: ['jajko'] }],
  ['dotyk', 'k', 'Złap <go|ją> za tyłek i przyciągnij do siebie. Przez {cz} ocierajcie się przez bieliznę.', { cz: 45, kl: 1 }],
  ['fantazje', 'raz', 'Przez {cz} nie znacie się i podrywacie w hotelowym barze. Zaczyna osoba z kartą.', { cz: 120 }],
  ['dotyk', 'on', 'Odsuń palcem jej majtki na bok i tylko patrz. Powiedz, co widzisz.'],
  ['zabawki', 'k', 'Wybierz: wibrator przez bieliznę albo palce pod nią. Przez {cz}.', { cz: 45, z: ['wibrator'] }],
  ['klapsy', 'on', 'Przełóż ją przez kolano. Pięć klapsów, ona liczy na głos.', { g: ['klaps', 'dom'] }],
  ['dominacja', 'ona', 'Każ mu uklęknąć. Przez {cz} wolno mu całować tylko Twoje stopy i łydki, powoli w górę.', { cz: 60, g: 'dom' }],
  ['pocalunki', 'k', 'Przez {cz} całuj albo liż wnętrze <jego|jej> ud, nad kolanami. Wyżej nie.', { cz: 30 }],
  ['rozmowa', 'k', 'Powiedz, w jakiej bieliźnie chcesz <go|ją> zobaczyć następnym razem. Kolor i krój.'],
  ['klapsy', 'ona', 'W pończochach, z pejczykiem w ręku: każ mu się rozebrać. Za każde ociąganie lekkie smagnięcie.', { z: ['ponczochy', 'pejcz'], g: ['klaps', 'dom'] }],
  ['dominacja', 'on', 'Skuj jej ręce z przodu. Przez {cz} całujesz ją i rozbierasz, a ona nie może pomóc.', { cz: 90, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
]);

poziom(4, [
  ['dotyk', 'raz', 'Zdejmijcie resztę i przez {cz} po prostu się przytulajcie, skóra przy skórze.', { cz: 30, kl: 1 }],
  ['zabawki', 'ona', 'Włóż jajeczko albo daj je sobie włożyć. Pilota oddajesz jemu, do końca poziomu.', { z: ['jajko'] }],
  ['zabawki', 'on', 'Załóż pierścień. Ona go włącza i przez {cz} patrzy, jak reagujesz. Dotyka Cię tylko jedną ręką.', { cz: 60, z: ['pierscien'] }],
  ['oral', 'on', 'Liż ją przez {cz}. Ona trzyma Cię za głowę i ustawia tempo.', { cz: 180, g: 'oral', kl: 1 }],
  ['oral', 'ona', 'Weź go do ust na {cz}. On nie może się ruszać ani Cię dotykać.', { cz: 180, g: 'oral', kl: 1 }],
  ['zabawki', 'k', 'Przez {cz} prowadź wibrator po wnętrzu <jego|jej> ud, coraz bliżej, ale celu nie dotykasz.', { cz: 45, z: ['wibrator'] }],
  ['dotyk', 'k', 'Ręką doprowadź <go|ją> na krawędź i stop. <On|Ona> mówi, kiedy.'],
  ['oral', 'raz', '69 przez {cz}. Bez wyścigu.', { cz: 120, g: 'oral' }],
  ['dotyk', 'k', 'Pokaż na sobie, jak lubisz być [dotykany|dotykana]. <On|Ona> patrzy przez {cz}, potem powtarza.', { cz: 60 }],
  ['zabawki', 'k', '[Wsuwaj w nią dildo powoli, a tempo dyktuje ona|Pobaw się dildem, a on mówi, jak szybko i jak głęboko. Dotykać nie może]. Przez {cz}.', { cz: 90, z: ['dildo'] }],
  ['zabawki', 'k', 'Wibrator na <jego|jej> najczulsze miejsce na {cz}. Dziesięć sekund przerwy i jeszcze raz.', { cz: 45, z: ['wibrator'] }],
  ['pocalunki', 'k', 'Przez {cz} całuj <go|ją> wszędzie, tylko nie tam, gdzie <on|ona> najbardziej chce.', { cz: 60 }],
  ['zabawki', 'ona', 'Załóż mu pierścień, włącz i przez {cz} ocieraj się o niego, siedząc na nim. Jeszcze bez wkładania.', { cz: 60, z: ['pierscien'] }],
  ['dotyk', 'on', 'Połóż ją na brzuchu. Przez {cz} całuj od karku po tyłek, a palcami jedź po wnętrzu ud.', { cz: 90 }],
  ['oral', 'on', 'Przez {cz} liż wnętrze jej ud. Potem jeden raz przez sam środek i z powrotem na uda.', { cz: 60, g: 'oral' }],
  ['oral', 'ona', 'Przez {cz} liż wnętrze jego ud. Potem jeden ruch językiem od jąder po czubek i z powrotem na uda.', { cz: 60, g: 'oral' }],
  ['dotyk', 'on', 'Wsuń w nią jeden palec, potem dwa. Przez {cz} szukaj miejsca, przy którym przestaje oddychać.', { cz: 90, kl: 1 }],
  ['dotyk', 'ona', 'Złap go i przez {cz} rób mu dobrze ręką, jak najwolniej. Druga ręka robi, co chce.', { cz: 90, kl: 1 }],
  ['fantazje', 'ona', 'Tylko pończochy. Połóż się, rozchyl nogi i daj mu się napatrzeć przez {cz}. Bez dotykania.', { cz: 30, z: ['ponczochy'] }],
  ['fantazje', 'on', 'Ona w okularach, Ty na kolanach. Liż ją przez {cz}, a ona patrzy na Ciebie znad oprawek.', { cz: 120, z: ['okulary'], g: 'oral' }],
  ['fantazje', 'ona', 'W okularach weź go do ust na {cz}. Patrz mu przy tym w oczy.', { cz: 90, z: ['okulary'], g: 'oral' }],
  ['dominacja', 'ona', 'Usiądź mu na twarzy. Przez {cz} Ty decydujesz o wszystkim, także o tym, kiedy może przestać.', { cz: 120, g: ['dom', 'oral'] }],
  ['dominacja', 'on', 'Przytrzymaj jej ręce nad głową i przez {cz} pieść ją palcami. Nie wolno jej dojść bez Twojej zgody.', { cz: 90, g: 'dom' }],
  ['klapsy', 'on', 'Ona na czworakach. Pięć razy pejczykiem w tyłek, ona liczy na głos. Po każdym pogłaszcz.', { z: ['pejcz'], g: 'klaps' }],
  ['klapsy', 'ona', 'On na kolanach, ręce za plecami. Pięć smagnięć pejczykiem, za każde ma podziękować.', { z: ['pejcz'], g: ['klaps', 'dom'] }],
  ['zabawki', 'on', 'Masz pilota. Przez {cz} włączasz jajeczko, kiedy chcesz, a ona w tym czasie robi Ci dobrze ręką.', { cz: 90, z: ['jajko'] }],
  ['dotyk', 'raz', 'Leżąc twarzą w twarz, róbcie sobie nawzajem dobrze rękami przez {cz}. Oczy otwarte.', { cz: 90, kl: 1 }],
  ['oral', 'k', 'Kostka lodu do ust i przez {cz} pieść <go|ją> zimnym językiem. Potem ogrzej to samo miejsce.', { cz: 60, z: ['lod'], g: 'oral' }],
  ['zabawki', 'on', 'Ona z zasłoniętymi oczami. Przez {cz} na zmianę palce i dildo, a ona zgaduje, co w niej jest.', { cz: 60, z: ['dildo', 'opaska'] }],
  ['dotyk', 'on', 'Poproś, żeby się dla Ciebie dotykała przez {cz}. Patrz z bliska i mów, co widzisz.', { cz: 60 }],
  ['dotyk', 'ona', 'Każ mu się dotykać przez {cz}. Patrz i mów mu, jak ma to robić.', { cz: 60 }],
  ['oral', 'ona', 'Wybierz: przez {cz} sam język albo same usta. Powiedz mu przed startem.', { cz: 60, g: 'oral' }],
  ['oral', 'on', 'Ona wybiera: przez {cz} sam język albo język z palcami.', { cz: 90, g: 'oral' }],
  ['zabawki', 'k', 'Trzymasz wibrator, ale <on|ona> mówi, gdzie i jak mocno. Słuchasz przez {cz}.', { cz: 60, z: ['wibrator'] }],
  ['oral', 'k', 'Zejdź pocałunkami od <jego|jej> ust przez szyję, piersi i brzuch na sam dół. Tam zostań chwilę i wróć na górę.', { g: 'oral' }],
  ['zmysly', 'k', '<On|Ona> z zasłoniętymi oczami. Przez {cz} na zmianę usta, palce i oddech. Ma zgadywać, co czuje.', { cz: 90, z: ['opaska'] }],
  ['dotyk', 'on', 'Palcami łechtaczka, ustami sutki. Przez {cz}, najpierw wolno, potem szybciej.', { cz: 90 }],
  ['dotyk', 'ona', 'Usiądź mu między nogami i przez {cz} rób mu dobrze obiema rękami. Patrz, jak traci kontrolę.', { cz: 60 }],
  ['fantazje', 'raz', 'Scenka na {cz}: ona szefowa, on nowy pracownik, który bardzo chce się wykazać. Albo odwrotnie, wybiera ona.', { cz: 180 }],
  ['dominacja', 'k', 'Skuj <mu|jej> ręce. Przez {cz} robisz, co chcesz, a <on|ona> może tylko prosić.', { cz: 120, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['dotyk', 'raz', 'Ocierajcie się nago przez {cz}, bez wkładania. Kto pierwszy poprosi o więcej, spełnia życzenie drugiego.', { cz: 60 }],
  ['zabawki', 'ona', 'Pokaż mu, jak używasz wibratora, kiedy jesteś sama. Przez {cz} on tylko patrzy.', { cz: 90, z: ['wibrator'] }],
  ['oral', 'on', 'Połóż ją na brzegu łóżka, uklęknij i przez {cz} całuj jej uda, coraz bliżej cipki.', { cz: 45, g: 'oral', kl: 1 }],
  ['dotyk', 'ona', 'Połóż go na plecach, usiądź mu na udach i przez {cz} rób mu dobrze ręką. Nie wolno mu wstać.', { cz: 60 }],
  ['oral', 'ona', 'Bierz go do ust bardzo powoli, przez {cz}. Przestań, kiedy zacznie dyszeć.', { cz: 45, g: 'oral' }],
  ['oral', 'on', 'Rozchyl ją palcami i przez {cz} liż samym czubkiem języka, w kółko.', { cz: 60, g: 'oral' }],
  ['dominacja', 'ona', 'Nie pozwalasz mu dojść. Przez {cz} rób mu dobrze ręką i przerywaj, gdy jest blisko. Ma prosić.', { cz: 120, g: 'dom' }],
  ['dominacja', 'on', 'Złap ją za włosy, pewnie, ale nie mocno. Przez {cz} prowadzisz jej usta tam, gdzie chcesz.', { cz: 60, g: ['dom', 'oral'] }],
  ['dotyk', 'k', 'Z lubrykantem: przez {cz} głaszcz palcem <jego|jej> tyłek i okolice. Tylko tyle, ile <on|ona> chce.', { cz: 60, z: ['lubrykant'], g: 'anal' }],
  ['rozmowa', 'k', 'Powiedz <mu|jej>, jak to się dziś ma skończyć. Pozycja, tempo, wszystko.'],
  ['dotyk', 'on', 'Sprawdź, jak bardzo jest mokra. Pokaż jej swoje palce i powiedz, co z tym zrobisz.', { kl: 1 }],
  ['dotyk', 'ona', 'Pokaż mu, jak bardzo jesteś mokra. Weź jego palce i poprowadź, gdzie chcesz.', { kl: 1 }],
  ['fantazje', 'ona', 'W samych pończochach usiądź na brzegu łóżka. Niech klęknie i liże Cię przez {cz}, trzymając za uda.', { cz: 120, z: ['ponczochy'], g: 'oral' }],
]);

poziom(5, [
  ['dominacja', 'k', 'Skuj <mu|jej> ręce za plecami, zasłoń oczy, jeśli macie czym. Przez {cz} usta i ręce, tempo zmieniasz bez ostrzeżenia.', { cz: 120, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['zabawki', 'on', 'Ona z jajeczkiem w środku, Ty z pilotem. Ona bierze Cię do ust, Ty sterujesz. Przestaje, to wyłączasz. Przez {cz}.', { cz: 180, z: ['jajko'], g: 'oral' }],
  ['dominacja', 'k', 'Przez {cz} wydajesz rozkazy. <On|Ona> robi wszystko w granicach, które ustaliliście.', { cz: 120, g: 'dom' }],
  ['klapsy', 'k', 'Pięć klapsów, ręką albo pejczykiem. <On|Ona> liczy na głos i za każdy dziękuje.', { g: 'klaps' }],
  ['zmysly', 'k', 'Oczy zasłonięte, ręce skute. Przez {cz} na zmianę usta, palce, lód i zabawki. Niech zgaduje.', { cz: 120, z: ['opaska', 'kajdanki'], g: 'wiazanie' }],
  ['dotyk', 'k', 'Doprowadź <go|ją> na krawędź trzy razy z rzędu i za każdym razem przestań. Co potem, decydujesz Ty.'],
  ['dominacja', 'k', 'Ustal zasadę do końca gry, na przykład „mówisz do mnie szeptem” albo „pytasz, zanim mnie dotkniesz”.', { g: 'dom' }],
  ['zabawki', 'ona', 'Załóż mu pierścień na najmocniejszy bieg, usiądź na nim i ujeżdżaj go przez {cz}. On ma leżeć bez ruchu.', { cz: 120, z: ['pierscien'] }],
  ['rozmowa', 'k', 'Co [chciałbyś|chciałabyś], żeby <on|ona> Ci zrobił<|a> bez pytania? Powiedz teraz. Zgoda jest z góry.'],
  ['dotyk', 'k', 'Z lubrykantem wsuń w <niego|nią> czubek palca i się zatrzymaj. <On|Ona> mówi, czy dalej. Przez {cz}.', { cz: 60, z: ['lubrykant'], g: 'anal' }],
  ['zabawki', 'k', 'Przytrzymaj <mu|jej> ręce nad głową, a wibrator tam, gdzie trzeba. Przez {cz}. Dojść wolno dopiero na Twoje słowo.', { cz: 120, z: ['wibrator'], g: 'dom' }],
  ['zabawki', 'ona', 'Daj mu pilota do jajeczka i powiedz: „Rób ze mną, co chcesz”. Przez {cz} nie wolno Ci go dotykać.', { cz: 120, z: ['jajko'] }],
  ['oral', 'k', 'Całuj <jego|jej> stopy, kolana i uda, powoli w górę. Na samej górze zostań na {cz}.', { cz: 60, g: 'oral' }],
  ['dominacja', 'k', 'Złap <go|ją> za nadgarstki i całuj tak, żeby nie mógł<|a> się wyrwać. Przez {cz}.', { cz: 45, g: 'dom' }],
  ['zabawki', 'on', 'Dildo w jej rękach. Przez {cz} mówisz jej, co ma z nim robić. Dotykać jej nie wolno.', { cz: 120, z: ['dildo'] }],
  ['dominacja', 'ona', 'On leży, Ty siadasz mu na klatce i przez {cz} dotykasz się przed jego twarzą. On tylko patrzy.', { cz: 90, g: 'dom' }],
  ['dominacja', 'ona', 'Skuj go i usiądź mu na twarzy. Przez {cz} bierzesz, co chcesz. Przestać może dopiero, jak pozwolisz.', { cz: 180, z: ['kajdanki'], g: ['dom', 'oral', 'wiazanie'] }],
  ['dominacja', 'on', 'Ustaw ją na kolanach, twarzą w poduszkę. Przez {cz} palcujesz ją od tyłu, drugą ręką trzymając za kark.', { cz: 90, g: 'dom' }],
  ['klapsy', 'on', 'Skuj jej ręce. Przez {cz} na zmianę pejczyk i pocałunki. Co chwilę pytasz, czy mocniej.', { cz: 120, z: ['pejcz', 'kajdanki'], g: ['klaps', 'wiazanie', 'dom'] }],
  ['klapsy', 'ona', 'On klęczy. Przez {cz} na zmianę pejczyk i ręka na jego tyłku i udach. Nie wolno mu się ruszyć.', { cz: 120, z: ['pejcz'], g: ['klaps', 'dom'] }],
  ['fantazje', 'ona', 'Pończochy, okulary i nic więcej. Usiądź na krześle i każ mu podejść na kolanach. Dalej rządzisz Ty.', { z: ['ponczochy', 'okulary'], g: 'dom' }],
  ['fantazje', 'on', 'Ona w pończochach. Kochaj się z nią przez {cz}, trzymając ręce tylko na koronce.', { cz: 120, z: ['ponczochy'] }],
  ['zabawki', 'raz', 'Ona z jajeczkiem, on z pierścieniem, oba na średnim. Przez {cz} gadacie o pogodzie. Kto pierwszy pęknie, spełnia życzenie drugiego.', { cz: 90, z: ['jajko', 'pierscien'] }],
  ['fantazje', 'k', 'Przez {cz} grasz [nieznajomego|nieznajomą], [którego|którą] <on|ona> <zaprosił|zaprosiła> do domu na jedną noc. Nie wychodź z roli.', { cz: 300 }],
  ['dominacja', 'k', 'Na kolana. <On|Ona> klęczy przed Tobą i przez {cz} robi ustami dokładnie to, co mówisz.', { cz: 120, g: ['dom', 'oral'] }],
  ['dominacja', 'k', 'Skuj <go|ją> i wyjdź na chwilę. Wróć po {cz} i zacznij od miejsca, którego się nie spodziewa.', { cz: 30, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['oral', 'k', 'Zasłonięte oczy, a potem na zmianę lód i gorące usta. Wszędzie, także tam. Przez {cz}.', { cz: 90, z: ['lod', 'opaska'], g: 'oral' }],
  ['rozmowa', 'raz', 'Każde zdradza fantazję, której jeszcze nie powiedziało na głos. Drugie odpowiada: „kiedyś”, „może dziś” albo „nie”.'],
  ['oral', 'on', 'Liż ją do samej krawędzi i przestań. Trzy razy. Za czwartym nie przestawaj, jeśli ładnie poprosi.', { g: 'oral' }],
  ['oral', 'ona', 'Ssij go do samej krawędzi i przestań. Trzy razy. Za czwartym zdecydujesz, czy skończyć.', { g: 'oral' }],
  ['zabawki', 'ona', 'Przyłóż mu wibrator u nasady i jednocześnie weź go do ust na {cz}. Ma być cicho.', { cz: 60, z: ['wibrator'], g: ['oral', 'dom'] }],
  ['dominacja', 'on', 'Mów jej krótko, czego chcesz. Przez {cz} może odpowiadać tylko „tak”.', { cz: 120, g: 'dom' }],
  ['dominacja', 'on', 'Zwiąż jej ręce za plecami i połóż na brzuchu. Przez {cz} liżesz ją i palcujesz od tyłu.', { cz: 120, g: ['wiazanie', 'dom', 'oral'] }],
  ['dotyk', 'on', 'Jedną ręką łechtaczka, drugą, z lubrykantem, jej tyłek. Delikatnie, przez {cz}. Ona mówi, ile chce.', { cz: 90, z: ['lubrykant'], g: 'anal' }],
  ['zmysly', 'raz', 'Przez {cz} dotykacie się wyłącznie ustami. Ręce leżą na łóżku.', { cz: 90 }],
  ['dotyk', 'k', 'Wybierz: przez {cz} <on|ona> leży bez ruchu, a Ty robisz swoje, albo odwrotnie.', { cz: 90 }],
  ['fantazje', 'ona', 'Idź do drugiego pokoju i zadzwoń do niego. Przez {cz} opowiadaj, co sobie robisz. Potem niech przyjdzie.', { cz: 60 }],
  ['zabawki', 'on', 'Jajeczko w niej, pilot u Ciebie. Wyślij ją do kuchni po coś do picia i baw się pilotem przez całą drogę.', { z: ['jajko'], g: 'dom' }],
  ['klapsy', 'k', 'Przez {cz} zadajesz <mu|jej> pytania. Każde „tak” to klaps.', { cz: 60, g: 'klaps' }],
  ['dominacja', 'ona', 'Przez {cz} on trzyma ręce za głową, a Ty robisz z nim, co chcesz. Ruszy rękami, zaczynasz od nowa.', { cz: 120, g: 'dom' }],
  ['dotyk', 'on', 'Doprowadź ją palcami do końca. Bez pośpiechu i bez licznika. Wolno jej mówić tylko „jeszcze”.'],
  ['dotyk', 'ona', 'Doprowadź go ręką albo ustami na krawędź i trzymaj tam przez {cz}.', { cz: 60 }],
  ['fantazje', 'raz', 'Ona w okularach i ich nie zdejmuje. Kochacie się przez {cz}, nawet jak zaparują.', { cz: 120, z: ['okulary'] }],
  ['zabawki', 'on', 'Wibrator na łechtaczce, dildo albo palce w środku. Przez {cz} ona ma tylko leżeć i brać.', { cz: 120, z: ['wibrator', 'dildo'] }],
  ['dominacja', 'ona', 'Usiądź mu na twarzy tyłem, żeby widzieć całe jego ciało. Przez {cz} on liże, a Ty robisz mu dobrze ręką.', { cz: 120, g: ['oral', 'dom'] }],
  ['dotyk', 'on', 'Zanim cokolwiek dostanie, ma Ci powiedzieć, jak bardzo jest mokra i czego chce.', { g: 'dom' }],
  ['klapsy', 'ona', 'Pończochy, szpilki, jeśli masz, i pejczyk w ręku. On zdejmuje z Ciebie wszystko poza pończochami. Za każdą pomyłkę smagnięcie.', { z: ['ponczochy', 'pejcz'], g: ['klaps', 'dom'] }],
  ['dominacja', 'on', 'Ona skuta, w samych okularach. Przez {cz} robisz z nią, co chcesz, a ona patrzy na Ciebie znad oprawek.', { cz: 120, z: ['kajdanki', 'okulary'], g: ['wiazanie', 'dom'] }],
]);

poziom(6, [
  ['seks', 'raz', 'Na jeźdźca. Ona na górze, on leży bez ruchu. Przez {cz} ona rządzi.', { cz: 180, kl: 1 }],
  ['seks', 'raz', 'Na łyżeczkę: powoli, blisko, z szeptem do ucha. Przez {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'raz', 'Na misjonarza z pierścieniem, tak żeby wibracje trafiały w jej łechtaczkę. Przez {cz} nikt nie przyspiesza.', { cz: 120, z: ['pierscien'] }],
  ['seks', 'raz', 'Na pieska, a jajeczko przy jej łechtaczce. Pilot ma ona. Przez {cz}.', { cz: 120, z: ['jajko'] }],
  ['seks', 'raz', 'Na pieska. On trzyma ją za biodra, ona mówi, kiedy mocniej. Przez {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'k', 'Zatrzymaj się w połowie. Przez {cz} bez ruchu, oczy w oczy. Potem wolniej niż przedtem.', { cz: 30 }],
  ['seks', 'raz', 'On siedzi, ona na nim, twarzą w twarz. Przez {cz} całujecie się bez przerwy.', { cz: 120 }],
  ['seks', 'raz', 'Wibrator na jej łechtaczce w trakcie. Trzyma go on, a ona ma powiedzieć „stop”, zanim dojdzie. Przez {cz}.', { cz: 120, z: ['wibrator'] }],
  ['seks', 'k', 'Wybierz pozycję i szepnij ją <mu|jej> do ucha. Wchodzicie w nią na {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'k', 'Przez {cz} zmieniasz tempo co kilka sekund. <On|Ona> nie wie, co będzie dalej.', { cz: 90 }],
  ['seks', 'raz', '[Ona skuta, Ty prowadzisz|On skuty, Ty prowadzisz]. Przez {cz} nikt nie dochodzi bez pozwolenia.', { cz: 180, z: ['kajdanki'], g: ['wiazanie', 'dom'] }],
  ['seks', 'raz', 'Ona na plecach na brzegu łóżka, on stoi. Przez {cz} ona nie spuszcza z niego wzroku.', { cz: 120 }],
  ['seks', 'raz', 'Ona w pończochach, nogi na jego ramionach. Przez {cz} on całuje jej łydki przez koronkę.', { cz: 120, z: ['ponczochy'] }],
  ['seks', 'raz', 'Ona w okularach, na górze. Przez {cz} patrzy na niego znad oprawek i nie pozwala mu zamknąć oczu.', { cz: 120, z: ['okulary'] }],
  ['seks', 'on', 'Weź ją od tyłu, trzymając za włosy albo za kark, tak jak lubi. Przez {cz}.', { cz: 120, g: 'dom' }],
  ['seks', 'ona', 'Ujeżdżaj go, przyciskając mu ręce do łóżka. Przez {cz} nie wolno mu dojść bez Twojej zgody.', { cz: 180, g: 'dom' }],
  ['seks', 'raz', 'Od tyłu, z klapsem co jakiś czas. Ona mówi, czy mocniej. Przez {cz}.', { cz: 120, g: 'klaps' }],
  ['seks', 'raz', 'Na stojąco, o ścianę albo szafę. Przez {cz}.', { cz: 90 }],
  ['seks', 'raz', 'Ona na brzuchu, nogi razem, on na niej. Wolno i głęboko, przez {cz}.', { cz: 180 }],
  ['seks', 'raz', 'Na boku, twarzą w twarz, nogi splecione. Przez {cz} powoli i z całowaniem.', { cz: 180 }],
  ['seks', 'k', 'Przez {cz} Ty nadajesz rytm, ale <on|ona> może rzucić „wolniej” albo „szybciej” i słuchasz.', { cz: 120 }],
  ['seks', 'raz', 'Ona na górze, tyłem do niego. On trzyma ją za biodra i patrzy. Przez {cz}.', { cz: 120 }],
  ['seks', 'raz', 'Ona na górze, on z pierścieniem. Przez {cz} ona tylko się ociera, prawie bez ruchu, i czeka, aż wibracje zrobią swoje.', { cz: 180, z: ['pierscien'] }],
  ['seks', 'raz', 'Jeśli oboje chcecie: dużo lubrykantu, dużo czasu, ona prowadzi. Na łyżeczkę, bardzo powoli.', { z: ['lubrykant'], g: 'anal' }],
  ['seks', 'raz', 'Przed lustrem, żebyście oboje widzieli. Przez {cz} ona patrzy na niego w lustrze.', { cz: 120 }],
  ['seks', 'raz', 'Ona na plecach, poduszka pod biodrami, on klęczy. Przez {cz} jego kciuk na jej łechtaczce.', { cz: 180, kl: 1 }],
  ['seks', 'k', 'Przez {cz} mów <mu|jej> do ucha, co czujesz, co widzisz i czego chcesz. Bez cenzury.', { cz: 120 }],
  ['seks', 'raz', 'Zmieńcie miejsce: fotel, kanapa, stół. Przez {cz}.', { cz: 180 }],
  ['seks', 'k', 'Przez {cz} <on|ona> leży bez ruchu, a Ty robisz wszystko. Ruszy się, zaczynasz od nowa.', { cz: 120, g: 'dom' }],
  ['seks', 'raz', 'Ona trzyma wibrator przy łechtaczce, on się w niej porusza. Przez {cz}.', { cz: 180, z: ['wibrator'] }],
  ['seks', 'on', 'Wyjdź z niej i liż ją przez {cz}. Potem wróć.', { cz: 60, g: 'oral' }],
  ['seks', 'ona', 'Zejdź z niego i weź go do ust na {cz}. Potem z powrotem na górę.', { cz: 60, g: 'oral' }],
  ['seks', 'raz', 'On oparty o wezgłowie, ona na nim tyłem. Jego ręce na jej piersiach i łechtaczce. Przez {cz}.', { cz: 180 }],
  ['seks', 'k', '<Jego|Jej> ulubiona pozycja, a Ty się starasz. Przez {cz}.', { cz: 180, kl: 1 }],
  ['seks', 'raz', 'Bardzo wolno, przez {cz}: jeden ruch na trzy oddechy. Kto pierwszy przyspieszy, wybiera następną pozycję dla drugiego.', { cz: 120 }],
  ['seks', 'on', 'Doprowadź ją do końca, zanim sam dojdziesz. Ręka, usta, zabawka, co działa. Bez licznika.'],
  ['seks', 'ona', 'Ty decydujesz, kiedy on dojdzie. Możesz go raz albo dwa razy zatrzymać.', { g: 'dom' }],
  ['seks', 'raz', 'Jajeczko w niej, pilot u niego, a ona robi mu dobrze ręką. Kto pierwszy nie wytrzyma, wybiera pozycję na koniec.', { z: ['jajko'] }],
  ['seks', 'raz', 'Na misjonarza, czoło przy czole. Przez {cz} nie zamykacie oczu.', { cz: 120, kl: 1 }],
  ['seks', 'raz', 'Ona z rękami związanymi nad głową, on na niej. Przez {cz} każde jej „jeszcze” to rozkaz.', { cz: 120, g: 'wiazanie' }],
  ['seks', 'raz', 'Na kolanach, on za nią, oboje wyprostowani. Jego ręka na jej piersi, usta przy uchu. Przez {cz}.', { cz: 120 }],
  ['seks', 'k', 'Wybierz: szybko i mocno albo wolno i głęboko. Przez {cz}. Zdanie możesz zmienić raz.', { cz: 120 }],
  ['seks', 'raz', 'Ona w pończochach i okularach, na pieska. Przez {cz} on nie odrywa wzroku od koronki.', { cz: 120, z: ['ponczochy', 'okulary'] }],
  ['seks', 'ona', 'Ujeżdżasz go z pejczykiem w ręku. Przez {cz} każde jego przyspieszenie kończy się smagnięciem.', { cz: 120, z: ['pejcz'], g: ['dom', 'klaps'] }],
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
  tx: 'Koniec kart. Jak już będzie po wszystkim, zostańcie chwilę razem: woda, koc i jedno zdanie o tym, co było dziś najlepsze.',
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
