# Iskra

Gra dla dwojga dorosłych na jeden albo dwa telefony. Sześć poziomów, od
rozmowy i flirtu aż do finału: Iskra, Rozgrzewka, Żar, Ogień, Bez tajemnic,
Finał. Zabawki wchodzą dopiero na wyższych poziomach.

## Jak się gra

- Na zmianę ciągniecie karty: pytania, wyzwania, zabawki, sekrety, zadania
  dla obojga, kości i pojedynki.
- Zadanie zrobione? Partner ocenia je płomykami (1 do 3), za co są punkty.
- **Wymiana**: raz na poziom darmowa nowa karta.
- **Odbicie**: raz na poziom oddajesz kartę partnerowi za 15 punktów.
- **Seria**: trzy zadania z rzędu bez wymiany dają premię.
- **Zwycięzca poziomu** wybiera jedną z trzech nagród (masaż, życzenie na
  finał, władza nad pilotem, dodatkowa wymiana...).
- Na koniec podium, żartobliwe tytuły i lista hitów wieczoru.
- **Pauza** (⏸) działa zawsze: pominięcie karty albo zejście poziom niżej
  bez kary.

## Ustawienia

Imiona, zabawki, które macie (karty z brakującymi znikają), granice
(oral, klapsy, wiązanie, anal; wyłączone tematy nie pojawiają się) i długość
wieczoru (6, 8 albo 10 kart na poziom).

## Dwa telefony

Tak jak w Jaka to Melodia: kod QR, publiczny broker MQTT, bez własnego
serwera. Różnica: cały ruch jest szyfrowany AES-GCM kluczem, który siedzi
tylko w kodzie QR (po znaku #), więc na brokerze widać wyłącznie losowe
bajty. Każde z was ustawia granice na swoim telefonie, a sekretne karty
widzi tylko ich właściciel.

## Pliki

- `js/karty.js` talia, poziomy, zabawki, nagrody i odmiana przez rodzaje
- `js/gra.js` zasady jako czysta funkcja (stan, akcja) daje nowy stan
- `js/siec.js` pokój na dwa telefony z szyfrowaniem
- `js/app.js` ekrany, animacje, dźwięki, licznik czasu
- `narzedzia/test-gry.mjs` symulacja stu wieczorów: `node narzedzia/test-gry.mjs`
