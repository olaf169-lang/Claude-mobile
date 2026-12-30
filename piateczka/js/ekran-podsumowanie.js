/* ==========================================================================
   Ekran „Podsumowanie": laurka jednego wieczoru pod link do udostępnienia.

   Tu ląduje ktoś, kto kliknie link z grupy (#/podsumowanie/RRRR-MM-DD).
   Read-only, ładne, do zrzutu ekranu albo dalszego podania dalej.
   ========================================================================== */

import { poPolsku, krotkaData, imieW, czyGosc } from './dane.js';
import { rekordyWieczoru, mvpWieczoru, wynikMeczu, wieczorRozegrany, mecze,
  trybMeczu } from './liczenie.js';
import { graczMiesiaca } from './tytuly.js';
import { bez } from './ui.js';
import { pochwalSie } from './pochwal.js';
import { gryZegarka } from './baza.js';
import { pokazStatystyki } from './staty-gracza.js';
import { ikonaZegarka } from './zegarek-widok.js';
import { piecokat } from './zegarek.js';

const imie = (wieczor, id) => bez(imieW(wieczor, id));

export function render(kontener, ctx) {
  const data = ctx.kotwica;
  const wieczor = ctx.wieczory.find((w) => w.data === data) ?? null;

  if (!wieczor || !wieczorRozegrany(wieczor)) {
    kontener.innerHTML = `
      <div class="ekran-naglowek"><h1>Podsumowanie</h1>
        <p class="podtytul">${data ? poPolsku(data) : ''}</p></div>
      <section class="karta">
        <p class="pusto">Ten wieczór nie ma jeszcze wyników.</p>
        <a class="btn btn-obrys szeroki" href="#/">Wróć na start</a>
      </section>`;
    return;
  }

  const rek = [...rekordyWieczoru(wieczor, { wszyscy: true }).values()]
    .filter((r) => r.mecze > 0)
    .sort((a, b) => b.meczeW - a.meczeW || b.setyW - a.setyW || b.zdobyte - a.zdobyte);
  const mvp = mvpWieczoru(wieczor);
  const { aktualny, wToku } = graczMiesiaca(ctx.wieczory);
  const boss = aktualny ?? (wToku?.zwyciezca ? wToku : null);

  kontener.innerHTML = `
    <div class="ekran-naglowek">
      <h1>Wieczór ${krotkaData(wieczor.data)}</h1>
      <p class="podtytul">${poPolsku(wieczor.data)}${wieczor.towarzyski ? ' · towarzyski' : ''}</p>
    </div>

    <section class="karta karta-laurka">
      ${mvp && !wieczor.towarzyski ? `<div class="laurka-mvp">
        <span class="plakietka-etykieta">MVP wieczoru</span>
        <strong>${mvp.gracze.map((i) => imie(wieczor, i)).join(' i ')}</strong>
        <span class="mvp-liczba">${mvp.wygrane} W</span>
      </div>` : ''}

      <ol class="laurka-tabela">
        ${rek.map((r, i) => `<li class="${mvp?.gracze.includes(r.id) ? 'mvp' : ''}">
          <span class="laurka-miejsce">${i + 1}</span>
          <span class="laurka-kto">${imie(wieczor, r.id)}${czyGosc(r.id) ? '<em class="cichy"> (gość)</em>' : ''}
            <em class="laurka-detal">sety ${r.setyW}:${r.setyP} · ${r.zdobyte} pkt</em></span>
          <span class="lista-wygrane"><b>${r.meczeW}</b><em>W</em></span>
        </li>`).join('')}
      </ol>

      <div class="laurka-mecze">
        ${mecze(wieczor).map((m) => wierszMeczu(m, wieczor)).join('')}
      </div>

      ${boss && !wieczor.towarzyski ? `<p class="laurka-boss">👑 Gracz Miesiąca${aktualny ? '' : ' (prowadzi)'}:
        <b>${imie(wieczor, boss.zwyciezca.id)}</b>${boss.przydomek ? ` „${bez(boss.przydomek.nazwa)}”` : ''}</p>` : ''}
    </section>

    ${kartaZegarka(wieczor)}

    <button class="btn btn-glowny szeroki" type="button" id="pochwal">📣 Pochwal się na grupie</button>
    <div class="kafelki-dol">
      <a class="btn btn-obrys" href="#/tabela">Cała tabela</a>
      <a class="btn btn-obrys" href="#/">Otwórz appkę</a>
    </div>`;

  kontener.querySelector('#pochwal')?.addEventListener('click', () => pochwalSie(wieczor));
  kontener.querySelectorAll('[data-zegarek-gra]').forEach((b) => b.addEventListener('click', () =>
    pokazStatystyki(b.dataset.gracz, ctx.wieczory, { zakladka: 'zegarek', gra: b.dataset.zegarekGra })));
}

function wierszMeczu(mecz, wieczor) {
  const r = wynikMeczu(mecz);
  if (!r.rozegrany) return '';
  const paraA = mecz.a.map((i) => imie(wieczor, i)).join(' + ');
  const paraB = mecz.b.map((i) => imie(wieczor, i)).join(' + ');
  const wa = r.werdykt === 'a';
  return `<div class="laurka-mecz">
    <span class="${wa ? 'wygrany' : ''}">${paraA}</span>
    <b>${r.setyA}:${r.setyB}<i class="laurka-tryb">${trybMeczu(mecz) === 'singiel' ? 'S' : 'D'}</i></b>
    <span class="${r.werdykt === 'b' ? 'wygrany' : ''}">${paraB}</span>
  </div>`;
}

/** Raporty z zegarka z tego dnia. Dotknięcie otwiera sekcję „Z zegarka”
    w panelu gracza ustawioną na tę jedną grę (prośba użytkownika
    2026-12-30: „wejść w wieczór i zobaczyć prędkość, uderzenia z tego dnia”). */
function kartaZegarka(wieczor) {
  const gry = gryZegarka().filter((g) => g.data === wieczor.data);
  if (!gry.length) return '';
  return `<section class="karta">
    <h2 class="karta-tytul"><span class="zk-ikona">${ikonaZegarka(18)}</span> Z zegarka tego dnia</h2>
    <div class="zp-gry">${gry.map((g) => {
      const p = piecokat(g);
      return `<button type="button" class="zp-gra" data-zegarek-gra="${g.id}" data-gracz="${g.gracz}">
        <b>${imie(wieczor, g.gracz)}${g.godzina ? ` <small class="cichy">${g.godzina}</small>` : ''}</b>
        <span class="zp-liczby">
          <span><b>${g.zamachy ?? '·'}</b> zamachów</span>
          <span><b>${g.smecze ?? '·'}</b> smeczy</span>
          <span><b>${g.predkoscMax ?? '·'}</b> km/h maks.</span>
          <span><b>${g.tetnoSr ?? '·'}</b> tętno śr.</span>
        </span>
        <span class="zp-piec">Moc ${p.moc ?? '·'} · Obrona ${p.obrona ?? '·'} · Wytrzymałość ${p.wytrzymalosc ?? '·'} · Przechwyty ${p.tempo ?? '·'} · Atak ${p.atak ?? '·'}</span>
        <span class="zp-wiecej">wszystkie liczby z tej gry ›</span>
      </button>`;
    }).join('')}</div>
  </section>`;
}
