/* ==========================================================================
   Statystyki z zegarka (Honor Zdrowie, tryb „Badminton w trybie sportowym”).

   Zegarek daje raport z JEDNEJ gry i nie łączy ich w trend (sprawdzone
   2026-12-30 po polsku, angielsku i chińsku). Apka zbiera raporty i robi to,
   czego zegarek nie robi: średnie, trendy, rekordy i pięciokąt z wielu gier.

   Nazwy po polsku, poprawione względem tłumaczenia Honora (prośba
   użytkownika 2026-12-30, „uczulam raz jeszcze”):
   • „Podbicia” to LIFTY (wybicie lotki od dołu wysoko i głęboko),
   • „Przycisk zasilania” to kalka z angielskiego „Power”: u nas MOC,
   • „Przechwycenie” to PRZECHWYTY (ang. interceptions): szybkie przejęcie
     lotki; zegarek ocenia to po częstotliwości zamachów (prośba 2026-12-30),
   • „Przedłużone wymiany … units” to po prostu DŁUGIE WYMIANY,
   • „Czas aktywności” to CZAS W GRZE (czas faktycznych wymian),
   • „Inne” to uderzenia płaskie i slajsy na wysokości barków.

   Dropów i gry przy siatce zegarek osobno nie liczy, więc wyliczamy je
   z różnicy i ZAWSZE podpisujemy jako szacunek:
   • dropy i inne znad głowy ≈ znad głowy − cleary − smecze,
   • gra przy siatce i obrona z dołu ≈ od dołu − lifty.

   Czysta logika, bez DOM: da się ją sprawdzić w node.
   ========================================================================== */

/* Pola raportu. `k` to klucz w bazie, `s` = sekundy (pokazywane jako mm:ss),
   `u` = jednostka. Kolejność = kolejność w formularzu. */
export const GRUPY = [
  { id: 'gra', nazwa: 'Gra', pola: [
    { k: 'czas', n: 'Czas treningu', s: true },
    { k: 'czasGry', n: 'Czas w grze', s: true, h: 'czas faktycznych wymian' },
    { k: 'tetnoSr', n: 'Średnie tętno', u: 'ud./min' },
    { k: 'tetnoMax', n: 'Maksymalne tętno', u: 'ud./min' },
    { k: 'najdluzszaWymiana', n: 'Najdłuższa wymiana', u: 'odbić' },
    { k: 'dlugieWymiany', n: 'Długie wymiany' },
  ] },
  { id: 'uderzenia', nazwa: 'Uderzenia', pola: [
    { k: 'zamachy', n: 'Zamachy łącznie' },
    { k: 'smecze', n: 'Smecze' },
    { k: 'cleary', n: 'Cleary' },
    { k: 'lifty', n: 'Lifty', h: 'u Honora „Podbicia”' },
    { k: 'forhend', n: 'Forhend' },
    { k: 'bekhend', n: 'Bekhend' },
    { k: 'znadGlowy', n: 'Znad głowy' },
    { k: 'odDolu', n: 'Od dołu' },
    { k: 'inne', n: 'Płaskie i slajsy', h: 'u Honora „Inne”' },
  ] },
  { id: 'szybkosc', nazwa: 'Szybkość i siła', pola: [
    { k: 'predkoscMax', n: 'Prędkość maks. zamachu', u: 'km/h' },
    { k: 'predkoscSr', n: 'Średnia prędkość zamachu', u: 'km/h' },
    { k: 'mocMax', n: 'Maks. siła uderzenia', u: 'm/s²' },
    { k: 'tempo', n: 'Częstotliwość zamachów', u: 'na min' },
    { k: 'v0_50', n: 'Zamachy 0-50 km/h' },
    { k: 'v50_100', n: 'Zamachy 50-100 km/h' },
    { k: 'v100_150', n: 'Zamachy 100-150 km/h' },
    { k: 'v150_200', n: 'Zamachy 150-200 km/h' },
    { k: 'v200_250', n: 'Zamachy 200-250 km/h' },
    { k: 'v250', n: 'Zamachy powyżej 250 km/h' },
  ] },
  { id: 'cialo', nazwa: 'Ciało', pola: [
    { k: 'kcal', n: 'Spalone kalorie', u: 'kcal' },
    { k: 'kcalAktywne', n: 'Kalorie spalone aktywnie', u: 'kcal' },
    { k: 'kroki', n: 'Kroki' },
    { k: 'dystans', n: 'Dystans', u: 'km', ulamek: true },
    { k: 'obciazenie', n: 'Obciążenie aerobowe', h: 'skala zegarka' },
    { k: 'regeneracja', n: 'Czas regeneracji', u: 'godz.' },
  ] },
];
export const POLA = GRUPY.flatMap((g) => g.pola);
export const POLE = Object.fromEntries(POLA.map((p) => [p.k, p]));

/** Najważniejsze pola: bez nich raport nie ma sensu, formularz je podświetla. */
export const WYMAGANE = ['zamachy', 'smecze', 'cleary', 'lifty', 'predkoscMax', 'czasGry'];

/* ------------------------------------------------------------- pięciokąt

   Osie jak u Honora, z polskimi nazwami. Wzór jest NASZ i jawny: Honor go
   nie podaje, a na jego wykresie nie ma liczb. Stałe skalibrowane do
   pierwszej gry (29.12.2026), zmierzonej z wykresu zegarka: Moc 20, Atak 60,
   Obrona 40, Przechwyty 61, Wytrzymałość 21. Po kilku kolejnych grach
   (pola h* w raporcie) dopasujemy stałe tak, żeby kształt dalej się zgadzał.
   Każda oś to 0-100. */
const lin = (x, od, doo) => Math.max(0, Math.min(1, (x - od) / (doo - od)));
const cap = (x) => Math.max(0, Math.min(1, x));
const sr = (...l) => l.reduce((s, x) => s + x, 0) / l.length;

/* Kolejność osi jak na wykresie zegarka, zgodnie z ruchem wskazówek od góry:
   Moc, Obrona, Wytrzymałość, Przechwyty, Atak. Dzięki temu kształt da się
   porównać z zegarkowym na oko. */
export const OSIE = [
  { id: 'moc', nazwa: 'Moc', honor: 'Przycisk zasilania', h: 'hMoc',
    opis: 'Prędkość maksymalna zamachu i maksymalna siła uderzenia.',
    licz: (g) => sr(lin(g.predkoscMax, 120, 400), lin(g.mocMax, 120, 405)) },
  { id: 'obrona', nazwa: 'Obrona', honor: 'Obrona', h: 'hObrona',
    opis: 'Lifty na minutę gry i udział uderzeń od dołu.',
    licz: (g) => sr(cap(g.lifty / minuty(g) / 6.5), cap(g.odDolu / g.zamachy / 1.17)) },
  { id: 'wytrzymalosc', nazwa: 'Wytrzymałość', honor: 'Wytrzymałość', h: 'hWytrz',
    opis: 'Czas w grze i liczba długich wymian.',
    licz: (g) => sr(lin(minuty(g), 15, 75), cap((g.dlugieWymiany ?? 0) / 500)) },
  { id: 'tempo', nazwa: 'Przechwyty', honor: 'Przechwycenie', h: 'hTempo',
    opis: 'Szybkie przejęcie lotki, przy siatce i wcześnie w locie. Zegarek liczy to z częstotliwości zamachów.',
    licz: (g) => cap((g.tempo || g.zamachy / minuty(g)) / 26) },
  { id: 'atak', nazwa: 'Atak', honor: 'Atak', h: 'hAtak',
    opis: 'Smecze na minutę gry i udział uderzeń znad głowy.',
    licz: (g) => sr(cap(g.smecze / minuty(g) / 4.7), cap(g.znadGlowy / g.zamachy / 0.73)) },
];

function minuty(g) { return Math.max(1, (g.czasGry || g.czas || 60) / 60); }

/** Pięciokąt jednej gry: { moc: 0..100, ... }. Brakujące dane dają null. */
export function piecokat(g) {
  const wynik = {};
  for (const o of OSIE) {
    let v = null;
    try { v = o.licz(g); } catch { v = null; }
    wynik[o.id] = Number.isFinite(v) ? Math.round(v * 100) : null;
  }
  return wynik;
}

/** Średni pięciokąt z kilku gier. */
export function piecokatSredni(gry) {
  const p = gry.map(piecokat);
  return Object.fromEntries(OSIE.map((o) => {
    const l = p.map((x) => x[o.id]).filter((x) => x !== null);
    return [o.id, l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length) : null];
  }));
}

/* ------------------------------------------------------------- wyliczane */

/** Dropy i inne znad głowy (szacunek): znad głowy − cleary − smecze. */
export const dropy = (g) => (g.znadGlowy != null && g.cleary != null && g.smecze != null
  ? Math.max(0, g.znadGlowy - g.cleary - g.smecze) : null);
/** Gra przy siatce i obrona z dołu (szacunek): od dołu − lifty. */
export const siatka = (g) => (g.odDolu != null && g.lifty != null ? Math.max(0, g.odDolu - g.lifty) : null);

/** Wartość pola albo wyliczanej miary, do kafli, trendów i rekordów. */
export function miara(g, k) {
  if (k === 'dropy') return dropy(g);
  if (k === 'siatka') return siatka(g);
  if (k === 'smeczeNaMin') return g.smecze != null && g.czasGry ? +(g.smecze / minuty(g)).toFixed(1) : null;
  return g[k] ?? null;
}

/** Gry jednej osoby, od najnowszej. */
export function gryGracza(wszystkie, id) {
  return wszystkie.filter((g) => g.gracz === id)
    .sort((a, b) => `${b.data} ${b.godzina ?? ''}`.localeCompare(`${a.data} ${a.godzina ?? ''}`));
}

export function srednia(gry, k) {
  const l = gry.map((g) => miara(g, k)).filter((x) => x !== null && Number.isFinite(x));
  return l.length ? l.reduce((s, x) => s + x, 0) / l.length : null;
}

/** Rekordy: najlepsza wartość i data. */
export const REKORDY = [
  { k: 'predkoscMax', n: 'Prędkość zamachu', u: 'km/h' },
  { k: 'mocMax', n: 'Siła uderzenia', u: 'm/s²' },
  { k: 'smecze', n: 'Smecze w grze' },
  { k: 'zamachy', n: 'Zamachy w grze' },
  { k: 'najdluzszaWymiana', n: 'Najdłuższa wymiana', u: 'odbić' },
  { k: 'tetnoMax', n: 'Tętno', u: 'ud./min' },
];
export function rekordy(gry) {
  return REKORDY.map((r) => {
    const naj = gry.filter((g) => miara(g, r.k) != null)
      .sort((a, b) => miara(b, r.k) - miara(a, r.k))[0];
    return naj ? { ...r, v: miara(naj, r.k), data: naj.data } : null;
  }).filter(Boolean);
}

/** Id dokumentu: gracz + data + godzina, więc ten sam raport wrzucony
    drugi raz nadpisuje się, a nie dubluje. */
export const idGry = (g) => `${g.gracz}_${g.data}_${(g.godzina ?? '0000').replace(':', '')}`;

/* Pierwszy raport, przysłany na czacie 2026-12-30 (trzy screeny z Honor
   Zdrowie). Wpisany tutaj, żeby był od razu; apka sama wyśle go do bazy,
   gdy tylko reguła Firestore na to pozwoli. Pola h* zmierzone z wykresu
   zegarka (odległość punktu od środka pięciokąta, w procentach). */
export const PIERWSZY_RAPORT = {
  gracz: 'piateczka', data: '2026-12-29', godzina: '16:12', zrodlo: 'HONOR Watch 6',
  czas: 3005, czasGry: 1645, tetnoSr: 146, tetnoMax: 172,
  najdluzszaWymiana: 6, dlugieWymiany: 104,
  zamachy: 454, smecze: 77, cleary: 39, lifty: 71,
  forhend: 238, bekhend: 216, znadGlowy: 198, odDolu: 212, inne: 44,
  predkoscMax: 176, predkoscSr: 65, mocMax: 177, tempo: 16,
  v0_50: 208, v50_100: 176, v100_150: 57, v150_200: 13, v200_250: 0, v250: 0,
  kcal: 431, kcalAktywne: 237, kroki: 2563, dystans: 1.9, obciazenie: 3, regeneracja: 19,
  hMoc: 20, hAtak: 60, hObrona: 40, hTempo: 61, hWytrz: 21,
};
