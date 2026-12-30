/* ==========================================================================
   Odczyt raportu z zegarka ze zrzutu ekranu (Honor Zdrowie po polsku).

   Rozpoznawanie tekstu robi Tesseract.js w przeglądarce, ładowany z CDN
   dopiero przy pierwszym użyciu (kilka MB, więc nie przy starcie apki).
   Nic nie leci na żaden serwer poza pobraniem samego silnika.

   `czytajTekst(tekst)` jest czystą funkcją: dostaje tekst rozpoznany ze
   zrzutu i zwraca pola raportu. Dzięki temu da się ją sprawdzić w node
   na tekście z prawdziwych zrzutów (narzedzia/test-zegarek.mjs).

   Układ raportu jest stały: wiersz z trzema liczbami, pod nim wiersz z trzema
   podpisami. Szukamy więc podpisu i bierzemy liczby z linii nad nim, po kolei.
   Typowe pomyłki rozpoznawania poprawiamy w samych liczbach: „G” zamiast 6,
   „O” zamiast 0, rozsunięte cyfry („4 5 4”).
   ========================================================================== */

const TESSERACT = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js';

/** Liczba z tokenu po poprawkach typowych pomyłek. */
function liczba(s) {
  if (s == null) return null;
  const t = String(s)
    .replace(/[Gb]/g, '6').replace(/B/g, '8').replace(/[Oo]/g, '0')
    .replace(/[Il|!]/g, '1').replace(/S/g, '5').replace(/Z/g, '2')
    .replace(/\s+/g, '').replace(',', '.');
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : null;
}

const sekundy = (hms) => {
  const [h, m, s] = hms.split(':').map(Number);
  return h * 3600 + m * 60 + s;
};

const ZNAK = '[0-9GOoBSIl|!]';
const JEDNOSTKA = /(powt|km\/h|m\/s|odbi|units|ud|kcal|kr\b|kr\.|km\b)/i;

/** Wartości z linii: po kolei liczby stojące przed jednostką. */
function wartosci(linia) {
  const czasy = [...linia.matchAll(/\d{1,2}:\d{2}:\d{2}/g)].map((m) => sekundy(m[0]));
  const bez = linia.replace(/\d{1,2}:\d{2}:\d{2}/g, ' ');
  const re = new RegExp(`(${ZNAK}(?:[0-9GOoBSIl|!.,]|\\s(?=${ZNAK}))*)\\s*${JEDNOSTKA.source}`, 'gi');
  const liczby = [...bez.matchAll(re)].map((m) => liczba(m[1]));
  return { czasy, liczby };
}

/* Wiersze raportu: podpis, po którym poznajemy wiersz, i pola po kolei. */
const WIERSZE = [
  { znak: /Czas [ćc]wicze[ńn]/i, czasy: ['czas', 'czasGry'], pola: ['tetnoSr'] },
  { znak: /Cleary/i, pola: ['cleary', 'lifty', 'smecze'] },
  { znak: /Pr[ęe]dko[śs][ćc]\s+[ŚS]rednia/i, pola: ['predkoscMax', 'predkoscSr', 'mocMax'] },
  { znak: /Najd[łl]u[żz]sza/i, pola: ['najdluzszaWymiana', 'dlugieWymiany', 'tempo'] },
  { znak: /Spalone/i, pola: ['kcal', 'kcalAktywne', null] },
  { znak: /Liczba krok/i, pola: ['kroki', 'dystans'] },
];

/** Główna funkcja: tekst ze zrzutu -> pola raportu (tylko te, które znalazła). */
export function czytajTekst(tekst) {
  const pola = {};
  const linie = tekst.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const ustaw = (k, v) => { if (k && v !== null && v !== undefined && Number.isFinite(v) && pola[k] === undefined) pola[k] = v; };

  // Siatka liczb: podpisy i linia nad nimi.
  linie.forEach((l, i) => {
    const w = WIERSZE.find((x) => x.znak.test(l));
    if (!w || i === 0) return;
    const { czasy, liczby } = wartosci(linie[i - 1]);
    (w.czasy ?? []).forEach((k, j) => ustaw(k, czasy[j]));
    w.pola.forEach((k, j) => ustaw(k, liczby[j]));
  });

  // Zamachy łącznie: „Całkowita liczba zamachów: 454” albo duże „454 powt.” na górze.
  const calk = tekst.match(new RegExp(`zamach[oó]w:\\s*(${ZNAK}[0-9GOoBSIl|!\\s]{0,6})`, 'i'));
  if (calk) ustaw('zamachy', liczba(calk[1]));
  else {
    const gora = tekst.match(new RegExp(`(${ZNAK}(?:\\s?${ZNAK}){1,4})\\s*powt\\.?`, 'i'));
    if (gora) ustaw('zamachy', liczba(gora[1]));
  }

  // Typ uderzenia: „Forhend 238 52%”.
  const typ = (re, k) => { const m = tekst.match(re); if (m) ustaw(k, liczba(m[1])); };
  typ(/for\s*hend\D{0,3}(\d{1,4})/i, 'forhend');
  typ(/bek\s*hend\D{0,3}(\d{1,4})/i, 'bekhend');
  typ(/znad\s*g[łl]owy\D{0,3}(\d{1,4})/i, 'znadGlowy');
  typ(/od\s*do[łl]u\D{0,3}(\d{1,4})/i, 'odDolu');
  typ(/\binne\D{0,3}(\d{1,4})\s+\d{1,3}\s*%/i, 'inne');

  // Rozkład prędkości: „100-150 km/h 57/454 razy”.
  for (const l of linie) {
    const m = l.match(/(\d{1,3})\s*\D{1,3}\s*(\d{2,3})\s*km\/h\D*?(\d{1,4})\s*\/\s*\d{1,4}/i);
    if (m) ustaw(`v${m[1]}_${m[2]}`, liczba(m[3]));
    const p = l.match(/Powy[żz]ej\s*250\D*?(\d{1,4})\s*\/\s*\d{1,4}/i);
    if (p) ustaw('v250', liczba(p[1]));
  }

  // Tętno maksymalne: „146 172” nad „Średnie tętno Maksymalne tętno”.
  linie.forEach((l, i) => {
    if (i && /Maksymalne\s+t[ęe]tno/i.test(l)) {
      const n = [...linie[i - 1].matchAll(/\d{2,3}/g)].map((m) => +m[0]);
      if (/[ŚS]rednie\s+t[ęe]tno/i.test(l) && n.length >= 2) { ustaw('tetnoSr', n[0]); ustaw('tetnoMax', n[1]); }
      else if (n.length) ustaw('tetnoMax', n.at(-1));
    }
  });

  // Regeneracja i obciążenie (długi obraz z „Udostępnij”).
  typ(/regeneracji\D{0,12}(\d{1,3})\s*godz/i, 'regeneracja');

  // Data i godzina raportu.
  const d = tekst.match(/(\d{2})\.(\d{2})\.(\d{4}),?\s*(\d{1,2}):(\d{2})/);
  const meta = {};
  if (d) { meta.data = `${d[3]}-${d[2]}-${d[1]}`; meta.godzina = `${d[4].padStart(2, '0')}:${d[5]}`; }
  const z = tekst.match(/HONOR\s+Watch\s*\d+/i);
  if (z) meta.zrodlo = z[0].replace(/\s+/g, ' ');
  return { pola, meta };
}

/** Kilka zrzutów: składamy pola, pierwszy znaleziony wygrywa. */
export function scal(wyniki) {
  const pola = {}, meta = {};
  for (const w of wyniki) {
    for (const [k, v] of Object.entries(w.pola)) if (pola[k] === undefined) pola[k] = v;
    for (const [k, v] of Object.entries(w.meta)) if (meta[k] === undefined) meta[k] = v;
  }
  return { pola, meta };
}

let silnik = null;
/** Rozpoznaje tekst na obrazach (File). `postep(0..1, opis)` do paska. */
export async function rozpoznaj(pliki, postep = () => {}) {
  postep(0.02, 'Pobieram silnik odczytu…');
  silnik ??= import(TESSERACT).then((m) => m.default ?? m);
  const T = await silnik;
  const n = pliki.length;
  let k = 0;
  const worker = await T.createWorker('pol', 1, {
    logger: (m) => { if (m.status === 'recognizing text') postep((k + m.progress) / n * 0.95 + 0.05, `Czytam zrzut ${k + 1} z ${n}…`); },
  });
  const wyniki = [];
  try {
    for (k = 0; k < n; k++) {
      const { data } = await worker.recognize(pliki[k]);
      wyniki.push(czytajTekst(data.text));
    }
  } finally { await worker.terminate(); }
  postep(1, 'Gotowe');
  return scal(wyniki);
}
