// Regresja odczytu raportu z zegarka. Teksty w zegarek-teksty/ to wynik
// rozpoznawania (Tesseract, język polski) prawdziwych zrzutów z 29.12.2026.
// Uruchom: node piateczka/narzedzia/test-zegarek.mjs
import fs from 'fs';
const { czytajTekst, scal } = await import(new URL('../js/zegarek-odczyt.js', import.meta.url).href);
const { PIERWSZY_RAPORT, piecokat, dropy, siatka } = await import(new URL('../js/zegarek.js', import.meta.url).href);
const t = (f) => fs.readFileSync(new URL(`./zegarek-teksty/${f}`, import.meta.url), 'utf8');
const w = scal([czytajTekst(t('raport-gora.txt')), czytajTekst(t('typ-uderzenia.txt'))]);
let zle = 0;
for (const [k, v] of Object.entries(w.pola)) {
  const ok = PIERWSZY_RAPORT[k] === v;
  if (!ok) zle++;
  console.log(ok ? 'OK ' : 'ZLE', k.padEnd(18), v, ok ? '' : `(powinno ${PIERWSZY_RAPORT[k]})`);
}
console.log('meta', w.meta);
const brak = ['czas', 'czasGry', 'tetnoSr', 'cleary', 'lifty', 'smecze', 'predkoscMax', 'predkoscSr', 'mocMax',
  'najdluzszaWymiana', 'dlugieWymiany', 'tempo', 'kcal', 'kcalAktywne', 'kroki', 'dystans', 'zamachy',
  'forhend', 'bekhend', 'znadGlowy', 'odDolu', 'inne'].filter((k) => w.pola[k] === undefined);
console.log('nieodczytane:', brak.length ? brak.join(', ') : 'brak');
console.log('pięciokąt:', piecokat(PIERWSZY_RAPORT), 'z zegarka: moc 20, obrona 40, wytrzymałość 21, przechwyty 61, atak 60');
console.log('dropy ok.', dropy(PIERWSZY_RAPORT), '| siatka/obrona z dołu ok.', siatka(PIERWSZY_RAPORT));
console.log(zle || brak.length ? 'WYNIK: BŁĘDY' : 'WYNIK: WSZYSTKO OK');
