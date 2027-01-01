/* ==========================================================================
   Motywy Płomienia: rysunki kreską, bez wypełnień, w jednym kolorze
   (currentColor). Usta, maska, pejczyk, kajdanki, szpilka, okulary,
   piórko, serce i sylwetka kobiety. Każdy w polu 64 na 64.
   ========================================================================== */

const R = {
  serce: '<path d="M32 53C14 41 6 30 10 20c3-8 13-11 19-5 1.3 1.3 2.3 2.8 3 4 .7-1.2 1.7-2.7 3-4 6-6 16-3 19 5 4 10-4 21-22 33z"/>',

  usta: `<path d="M5 33c7-3 12-11 19-12 3.5-.5 6 2 8 3.5 2-1.5 4.5-4 8-3.5 7 1 12 9 19 12"/>
    <path d="M5 33c9 9 17 13 27 13s18-4 27-13"/>
    <path d="M5 33c9 1.5 18 0 27 1.8C41 33 50 34.5 59 33"/>
    <path d="M24 41c5 1.5 11 1.5 16 0" opacity=".5"/>`,

  maska: `<path d="M3 25c7-7 19-6 25 1 2.4 2 5.6 2 8 0 6-7 18-8 25-1 1 11-6 18-15 16-6-1.5-8-6-14-6s-8 4.5-14 6c-9 2-16-5-15-16z"/>
    <path d="M11 28.5c3.5-3.5 10-3 13 1.5-3.5 3.5-9.5 3.5-13-1.5zM53 28.5c-3.5-3.5-10-3-13 1.5 3.5 3.5 9.5 3.5 13-1.5z"/>
    <path d="M52 20c2-6 5-10 9-13M52 20c3-3 6-4 10-4M52 20c0-5 1-9 3-13"/>`,

  pejczyk: `<path d="M7 59l17-17"/><path d="M10.5 52.5l4 4M13.5 49.5l4 4M16.5 46.5l4 4"/>
    <circle cx="6" cy="60" r="2.4"/>
    <path d="M25 41c8-8 14-18 16-34M25 41c10-6 20-14 26-26M25 41c12-3 23-9 32-18M25 41c13 0 26-4 35-10M25 41c6-10 8-22 7-34"/>`,

  kajdanki: `<circle cx="17" cy="42" r="12"/><circle cx="47" cy="42" r="12"/>
    <path d="M17 34a8 8 0 0 1 8 8M47 34a8 8 0 0 0-8 8" opacity=".6"/>
    <path d="M13 30v-4h8v4M43 30v-4h8v4"/>
    <ellipse cx="24.5" cy="21" rx="3.5" ry="2.2" transform="rotate(-30 24.5 21)"/>
    <ellipse cx="32" cy="18.5" rx="3.5" ry="2.2"/>
    <ellipse cx="39.5" cy="21" rx="3.5" ry="2.2" transform="rotate(30 39.5 21)"/>`,

  szpilka: `<path d="M5 49c0-4 6-5 13-7 9-2.5 14-12 20-18 5-5 11-3 14 3l6 10c1 2 0 4-2 4h-3l-2 17h-2.5l-1.5-16c-9 2-20 9-30 9H7c-1.2 0-2-1-2-2z"/>
    <path d="M38 24c3 3 8 4 14 3" opacity=".6"/>`,

  okulary: `<path d="M4 27c4-3 21-4 25 1 1 8-5 14-13 13S3 35 4 27zM60 27c-4-3-21-4-25 1-1 8 5 14 13 13s13-6 12-14z"/>
    <path d="M29 28c2-2 4-2 6 0M4 27l-1-5M60 27l1-5"/>`,

  piorko: `<path d="M12 58C20 40 34 20 56 6c-4 14-14 30-30 40-5 3-10 3-14 2"/>
    <path d="M12 58L44 22M30 36l-8-1M36 29l-7-2M40 25l-5-3" opacity=".6"/>`,

  plomien: `<path d="M32 4c5 10 16 16 16 30 0 10-7 18-16 18s-16-8-16-18c0-9 5-13 7-20 1.5 5.5 4 8 6.5 9-1.3-7.5-.5-13 2.5-19z"/>
    <path d="M32 26c3.5 5.5 7.5 8.5 7.5 15 0 5-3.3 8.5-7.5 8.5s-7.5-3.5-7.5-8.2c0-4.3 2.8-6.3 4.3-9.5 1 2.8 2.2 3.8 3.5 4.3-.8-3-1-6-.3-10.1z" opacity=".6"/>`,

  sylwetka: `<path d="M24 3c0 6-3 9-8 12-5 3-6 10-3 17 2.5 6 6 10 5.5 15-.5 6-5 9-5 16"/>
    <path d="M40 3c0 6 3 9 8 12 5 3 6 10 3 17-2.5 6-6 10-5.5 15 .5 6 5 9 5 16"/>
    <path d="M15 24c2 6 10 7 14 1M49 24c-2 6-10 7-14 1"/>
    <path d="M32 42v2"/>`,
};

/** Mały rysunek kreską, kolor bierze z otoczenia. */
export function motyw(nazwa, klasa = '') {
  return `<svg class="motyw ${klasa}" viewBox="0 0 64 64" aria-hidden="true">${R[nazwa] || R.serce}</svg>`;
}

/**
 * Dwa patyczaki, on i ona, trzymają się za ręce. Nad złączonymi dłońmi
 * zostaje miejsce na płomień. Na ekran startu i do menu.
 */
export function para(klasa = '') {
  return `<svg class="para ${klasa}" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="60" cy="46" r="15"/>
    <path d="M61 61v62M61 123l-15 58M61 123l15 58M61 80l-24 32M61 80l38 30"/>
    <circle cx="140" cy="48" r="14"/>
    <path d="M127 42c-6 14-5 28 3 36M153 42c6 14 5 28-3 36" opacity=".8"/>
    <path d="M140 62v20M140 82l-20 50h40zM131 132l-4 49M149 132l4 49"/>
    <path d="M140 86l-39 24M140 86l24 28"/>
    <circle cx="100" cy="110" r="3.2" class="dlonie"/>
    <path d="M30 181h140" opacity=".35"/>
  </svg>`;
}

/** Motyw na tył karty każdego poziomu. */
export const MOTYW_POZIOMU = [null, 'serce', 'usta', 'szpilka', 'okulary', 'maska', 'plomien'];

/** Znak wodny na przodzie karty, dobrany do kategorii. */
export const MOTYW_KATEGORII = {
  rozmowa: 'usta', zmysly: 'piorko', pocalunki: 'usta', dotyk: 'serce', rozbieranie: 'szpilka',
  masaz: 'sylwetka', oral: 'usta', zabawki: 'kajdanki', dominacja: 'szpilka', klapsy: 'pejczyk',
  fantazje: 'maska', seks: 'plomien', gry: 'maska',
};

/** Rzeczy, które dostają własny rysunek zamiast emotki. */
export const MOTYW_RZECZY = { pejcz: 'pejczyk', kajdanki: 'kajdanki', ponczochy: 'szpilka', okulary: 'okulary', piorko: 'piorko' };

/**
 * Wzór na tył karty: rozsypane motywy jak koronka. Kafel 120 na 120,
 * powtarzany przez CSS jako tło.
 */
export function wzor(kolor = '#f2b866') {
  const m = (n, x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" >${R[n]}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g fill="none" stroke="${kolor}" stroke-opacity="0.3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    ${m('serce', 4, 6, 0.36, -12)}${m('usta', 60, 4, 0.4, 8)}${m('maska', 18, 62, 0.42, -6)}
    ${m('pejczyk', 76, 54, 0.4, 14)}${m('szpilka', 52, 90, 0.34, -10)}${m('serce', 104, 96, 0.22, 18)}
  </g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
