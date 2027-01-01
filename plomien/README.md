# Płomień

Gra dla dwojga dorosłych na jeden albo dwa telefony. Bez punktów i bez
rywalizacji: liczy się to, co robicie. Sześć poziomów, od rozmowy do finału:
Iskra, Rozgrzewka, Żar, Ogień, Bez tajemnic, Finał. Płomień na górze ekranu
rośnie z każdym poziomem.

## Trzy sposoby gry

- **Rozpalmy się**: karty losują się same, najpierw te, których jeszcze nie
  widzieliście. Historia zostaje w telefonie, więc kolejne wieczory są inne.
  Klasyki (karty oznaczone `kl`) mogą wracać w każdej grze, jeśli tak ustawicie.
- **Wybieranka**: przed każdym poziomem każde z was wybiera kilka kart dla
  drugiego. Gracie tylko te karty, po równo.
- **Nasze ulubione**: tylko karty z serduszkiem, od najłagodniejszych.

Do tego **Talia**: wszystkie zadania z poziomem, rodzajem, czasem, rzeczami
i informacją, czy pasują do waszych ustawień (a jeśli nie, to dlaczego).

## Ustawienia przed grą

Kreator krok po kroku: imiona, jeden czy dwa telefony, ile czasu (4, 6 albo
8 kart na poziom), od którego poziomu zaczynacie, co macie pod ręką (zabawki,
pończochy, okulary, lubrykant...) i na jakie klimaty macie ochotę (usta,
klapsy i pejczyk, wiązanie, ona rządzi, on rządzi, anal). Na końcu liczby:
ile kart w grze, ile pasuje do ustawień, ile jeszcze nowych.

## W trakcie

- Raz na poziom każde z was może zamienić kartę na inną.
- Wiele kart ma wbudowany wybór („to albo to”).
- Licznik czasu startuje dotknięciem i wibruje na koniec.
- Płomień na pasku napełnia się od dołu z każdą kartą, a rząd małych
  płomyków pokazuje, ile kart zostało do następnego poziomu.
- Czerwony płomień „Gorąco”: wciska go osoba, której było dobrze. Na dwóch
  telefonach jest duży, na ekranie tej osoby, której coś się robi. Lecą
  serduszka, całusy i 🥵, a u tego, kto robił, gra gwizd albo całus.
- Pauza działa zawsze: pominięcie karty, poziom niżej albo od razu finał.
- Na koniec karta o czułości, ile razy było gorąco i lista kart, przy których
  było. Jednym serduszkiem przenosicie je do ulubionych.

## Wygląd

Noc w kolorze wina, złota kreska i karmazyn. Motywy rysowane kreską
(`js/motywy.js`): usta, maska, pejczyk, kajdanki, szpilka, okulary, piórko,
sylwetka, a na starcie para patyczaków za rękę. Każdy poziom ma swój medalion, każda kategoria znak wodny na
karcie, a karty władzy i klapsów są czarno-złote. Tło rozgrzewa się z poziomem.

## Jak losują się karty

- Najpierw karty najrzadziej widziane. Historię znają oba telefony.
- Podobne zadania, także „on jej” i „ona jemu”, nie trafiają blisko siebie.
- Na każdym poziomie jest miejsce na jedną kartę „Coś innego” (`wow: 1`),
  która zmienia scenę, zasady albo role. Znane wracają tylko czasami.
- Klasyk, który już znacie, wraca najwyżej raz na poziom.

Przed grą wybieracie poziom startowy, końcowy i liczbę kart, także w grze
z ulubionych. Po końcu można dograć kolejny poziom.

## Dwa telefony

Kod QR, publiczny broker MQTT, bez własnego serwera (jak w Jaka to Melodia).
Cały ruch jest szyfrowany AES-GCM kluczem, który jest tylko w kodzie QR, po
znaku #. Każde ustawia swoje klimaty u siebie. Szyfrowanie wymaga https, więc
działa z GitHub Pages, a nie z pliku otwartego lokalnie.

## Pliki

- `js/karty.js` talia (409 kart), poziomy, rzeczy, klimaty, odmiana tekstu
- `js/gra.js` zasady jako czysta funkcja (stan, akcja) daje nowy stan
- `js/siec.js` pokój na dwa telefony z szyfrowaniem
- `js/app.js` ekrany, kreator, talia, wybieranka, animacje, dźwięki
- `js/motywy.js` rysunki kreską i wzór na tył karty
- `narzedzia/test-gry.mjs` symulacja 300 wieczorów: `node narzedzia/test-gry.mjs`
- `fonts/` Fraunces (licencja SIL OFL), lokalnie, żeby działało bez sieci

Dopisując karty, pisz do osoby wykonującej („ty”), partnera zaimkami
w znacznikach `<on|ona>`, a czas przez `{cz}`. Identyfikator karty to skrót
z treści. Przy poprawce tekstu wpisz karcie stary identyfikator w polu `id`,
wtedy serduszka zostaną.
