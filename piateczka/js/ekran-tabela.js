/* ==========================================================================
   Ekran „Tabela”: oficjalna klasyfikacja sezonu.

   Dwie osobne rozgrywki: debel i singiel. Przełącznik u góry, a niżej
   zakres (generalna / runda). Kolejność: zwycięstwa → sety → punkty →
   mecz bezpośredni.
   ========================================================================== */

import { gracz, SEZON } from './dane.js';
import { klasyfikacja, wFiltrze, TRYBY, mecze, trybMeczu, wynikMeczu } from './liczenie.js';
import { naglowekZPomoca, dymek } from './pomoc.js';
import { odmianaMeczow } from './ui.js';
import { iskra, kolorGracza } from './wykresy.js';
import { znaczekSerii, przelicz } from './elo.js';
import { pokazStatystyki } from './staty-gracza.js';

let zakres = 'sezon';
let tryb = 'debel';

const ZAKRESY = [
  { id: 'sezon', nazwa: 'Cały sezon' },
  ...SEZON.rundy.map((r) => ({ id: r.id, nazwa: r.nazwa, od: r.od, do: r.do })),
];

export function render(kontener, ctx) {
  const wybrany = ZAKRESY.find((z) => z.id === zakres) ?? ZAKRESY[0];
  const wieczory = wFiltrze(ctx.wieczory, { od: wybrany.od, do: wybrany.do })
    .filter((w) => !w.towarzyski);
  // W tabeli pokazujemy TYLKO tych, którzy w tym trybie w ogóle zagrali.
  // Zagraliście singla we dwóch, to reszta się tu nie pojawia.
  const pelna = klasyfikacja(wieczory, { tryb });
  const tabela = pelna.filter((r) => r.mecze > 0);
  const cokolwiek = tabela.length > 0;
  const { seria } = przelicz(ctx.wieczory, tryb);
  const ileMeczow = wieczory.reduce((s, w) =>
    s + mecze(w).filter((m) => trybMeczu(m) === tryb && wynikMeczu(m).rozegrany).length, 0);

  kontener.innerHTML = `
    <div class="ekran-naglowek">
      <h1>Tabela</h1>
      <p class="podtytul">Sezon ${SEZON.nazwa} · ${ileMeczow} ${odmianaMeczow(ileMeczow)} ${tryb === 'debel' ? 'debla' : 'singla'}</p>
    </div>

    <div class="przelacznik-trybu" role="tablist" aria-label="Rodzaj gry">
      ${TRYBY.map((t) => `<button class="tryb-przycisk ${t.id === tryb ? 'wybrany' : ''}" type="button"
        role="tab" aria-selected="${t.id === tryb}" data-tryb="${t.id}">
        <span aria-hidden="true">${t.id === 'debel' ? '👥' : '🙋'}</span>${t.nazwa}</button>`).join('')}
      ${dymek('tryby')}
    </div>

    <div class="chipy chipy-zakres">
      ${ZAKRESY.map((z) => `<button class="chip ${z.id === zakres ? 'wybrany' : ''}" type="button"
        data-zakres="${z.id}">${z.nazwa}</button>`).join('')}
    </div>

    <section class="karta">
      ${naglowekZPomoca('Klasyfikacja', 'punktacja', { dodatek: '<span class="cichy naglowek-nota">wg zwycięstw</span>' })}
      ${cokolwiek ? `<ol class="tabela">
        ${tabela.map((r) => wiersz(r, ctx.ja, seria[r.id] ?? 0)).join('')}
      </ol>
      <p class="wskazowka">Dotknij wiersza, żeby zobaczyć szczegóły gracza.</p>`
      : `<p class="pusto">Nic tu jeszcze nie rozegrano. ${tryb === 'singiel'
          ? 'Singla dorzucisz przyciskiem „Dograj mecz” na ekranie'
          : 'Pierwszy wynik wpiszecie na ekranie'} <a href="#/wieczor">Gra</a>.</p>`}
    </section>

    </section>`;

  kontener.querySelectorAll('[data-tryb]').forEach((el) =>
    el.addEventListener('click', () => { tryb = el.dataset.tryb; ctx.odswiez(); }));

  kontener.querySelectorAll('[data-zakres]').forEach((el) =>
    el.addEventListener('click', () => { zakres = el.dataset.zakres; ctx.odswiez(); }));

  kontener.querySelectorAll('[data-gracz]').forEach((el) =>
    el.addEventListener('click', () => pokazStatystyki(el.dataset.gracz, ctx.wieczory, { tryb })));
}

function wiersz(r, ja, seria) {
  const narastajaco = [];
  let suma = 0;
  for (const h of r.historia) { suma += h.w; narastajaco.push(suma); }
  const znak = znaczekSerii(seria);
  return `<li class="wiersz ${r.id === ja ? 'to-ja' : ''} podium-${r.miejsce <= 3 ? r.miejsce : 'x'}"
    data-gracz="${r.id}" tabindex="0" role="button">
    <span class="miejsce">${r.miejsce}</span>
    <span class="wiersz-glowna">
      <span class="wiersz-imie">${gracz(r.id).imie}${znak ? `<b class="seria-znak">${znak}</b>` : ''}</span>
      <span class="wiersz-detal">sety ${r.setyW}:${r.setyP} · ${r.zdobyte} pkt · ${r.mecze} ${odmianaMeczow(r.mecze)}</span>
    </span>
    ${iskra(narastajaco, kolorGracza(r.id))}
    <span class="wiersz-wygrane"><b>${r.meczeW}</b><em>W</em></span>
  </li>`;
}
