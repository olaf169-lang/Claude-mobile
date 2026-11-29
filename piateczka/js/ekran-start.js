/* ==========================================================================
   Ekran startowy: co się dzieje teraz i skrót do wpisania wyniku.
   ========================================================================== */

import { GRACZE, gracz, SEZON, poPolsku, najblizszyWtorek, dzisiajIso, krotkaData } from './dane.js';
import { klasyfikacja, wieczorRozegrany, mvpWieczoru, miejsceGracza, TRYBY,
  mecze as meczeZ, meczKompletny } from './liczenie.js';
import { zamkniety } from './zamek.js';
import { graczMiesiaca, przydomekGracza, godlo } from './tytuly.js';
import { naglowekZPomoca, dymek } from './pomoc.js';
import { bez, odmianaWygranych, odmiana } from './ui.js';
import { kolorGracza } from './wykresy.js';
import { zapros } from './pochwal.js';
import { pokazStatystyki } from './staty-gracza.js';
import { ranking } from './elo.js';

const KAFELKI = [
  { akcja: 'staty',      ikona: '📈', nazwa: 'Twoje statystyki', opis: 'Liczby, Forma, rywale, przydomki' },
  { href: '#/tabela',    ikona: '📊', nazwa: 'Tabela',    opis: 'Debel i singiel osobno' },
  { href: '#/elo',       ikona: '🏸', nazwa: 'Forma',     opis: 'Krzywa i seria zwycięstw' },
  { href: '#/tytuly',    ikona: '🏆', nazwa: 'Przydomki', opis: 'MVP, Gracz Miesiąca, Puchar' },
  { href: '#/kalendarz', ikona: '📅', nazwa: 'Kalendarz', opis: 'Terminy i wyniki' },
  { href: '#/zasady',    ikona: '📖', nazwa: 'Zasady',    opis: 'Jak to działa' },
  { href: '#/sedzia',    ikona: '🎙', nazwa: 'Sędzia',    opis: 'Zliczaj zagrania w meczu' },
];

/* Który rodzaj gry pokazuje skrót tabeli na Starcie. Przełącznik jest tu
   celowo mały, bo na Starcie chodzi o rzut oka, a pełna tabela jest obok. */
let trybSkrotu = 'debel';

/* Duży nagłówek to powitanie. Pokazujemy go przez całe PIERWSZE uruchomienie,
   a od następnego zwija się do jednej linijki, bo przy każdym wejściu zjadał
   ćwiartkę ekranu i spychał w dół to, po co się otwiera apkę. Stan czytamy raz
   przy starcie modułu, więc w obrębie jednej sesji nagłówek nie skacze. */
const KLUCZ_HERO = 'pp:hero-zwiniety';
let heroZwiniety = false;
try {
  heroZwiniety = localStorage.getItem(KLUCZ_HERO) === '1';
  localStorage.setItem(KLUCZ_HERO, '1');
} catch { /* prywatne okno: zawsze pełny nagłówek */ }

export function render(kontener, ctx) {
  const rozegrane = ctx.wieczory.filter(wieczorRozegrany);
  const ostatni = rozegrane.filter((w) => !w.towarzyski)
    .sort((a, b) => b.data.localeCompare(a.data))[0] ?? null;
  const mvp = ostatni ? mvpWieczoru(ostatni) : null;
  const tabela = klasyfikacja(ctx.wieczory.filter((w) => !w.towarzyski), { tryb: trybSkrotu });
  const { aktualny, wToku } = graczMiesiaca(ctx.wieczory);
  const boss = aktualny ?? (wToku?.zwyciezca ? wToku : null);
  kontener.innerHTML = `
    ${heroZwiniety
      ? `<p class="hero-pasek"><b>Turniej Pana Piąteczki</b> · Sezon ${SEZON.nazwa}</p>`
      : `<section class="hero">
      <p class="hero-nad">Sezon ${SEZON.nazwa}</p>
      <h1 class="hero-nazwa">Turniej<br>Pana Piąteczki</h1>
      <p class="hero-pod">Elitarne zawody sportowe.</p>
      <div class="hero-akcje">
        <a class="btn btn-obrys" href="#/zasady">Jak to działa</a>
      </div>
    </section>`}

    ${kartaCoTeraz(ctx.wieczory)}
    ${ctx.ja ? kartaMojeMiejsce(ctx.wieczory, ctx.ja) : ''}
    ${kartaCzworki(tabela, ctx.ja)}
    ${boss ? kartaBossa(boss, !aktualny, przydomekGracza(boss.zwyciezca.id, ctx.wieczory, ctx.wybory)) : ''}
    ${mvp ? kartaMvp(ostatni, mvp) : ''}

    <nav class="kafelki">
      ${KAFELKI.map((k) => {
        const srodek = `<span class="kafel-ikona" aria-hidden="true">${k.ikona}</span>
          <b>${k.nazwa}</b><em>${k.opis}</em>`;
        return k.akcja
          ? `<button class="kafel kafel-szeroki" type="button" data-kafel="${k.akcja}">${srodek}</button>`
          : `<a class="kafel" href="${k.href}">${srodek}</a>`;
      }).join('')}
    </nav>

    <section class="karta karta-zapros">
      <div class="zapros-tresc">
        <b>Ktoś nie ma appki?</b>
        <span class="cichy">Wyślij link, otwiera się w przeglądarce.</span>
      </div>
      <button class="btn btn-obrys" type="button" id="wyslij-link">🔗 Wyślij link</button>
    </section>

    ${ctx.ja ? '' : `
    <section class="karta karta-ja">
      <h2 class="karta-tytul">Kim jesteś? ${dymek('ktowpisuje')}</h2>
      <div class="chipy">
        ${GRACZE.map((g) => `<button class="chip" type="button"
          data-ja="${g.id}">${g.imie}</button>`).join('')}
      </div>
      <p class="wskazowka">Pokaże Twoje miejsce i podświetli Twój wiersz. Wpisywać może każdy.</p>
    </section>`}`;

  kontener.querySelectorAll('[data-skrot-tryb]').forEach((el) =>
    el.addEventListener('click', () => { trybSkrotu = el.dataset.skrotTryb; ctx.odswiez(); }));

  kontener.querySelectorAll('[data-ja]').forEach((el) =>
    el.addEventListener('click', () => ctx.ustawJa(el.dataset.ja)));

  // „zmień” otwiera arkusz z wyborem od razu. Kasowanie ksywki wyglądało jak
  // znikający box, bo karta z wyborem siedzi dopiero na dole Startu.
  kontener.querySelector('[data-zmien-ja]')?.addEventListener('click', () => ctx.wybierzJa());

  kontener.querySelector('#wyslij-link')?.addEventListener('click', () => zapros());

  /* Statystyki da się teraz otworzyć z trzech miejsc: z kafelka w menu,
     z własnego kafla „Twoje miejsce” i z wiersza skrótu tabeli. Wcześniej
     wejście było tylko z pełnej tabeli i ludzie go nie znajdowali. */
  const staty = (id) => pokazStatystyki(id, ctx.wieczory);

  kontener.querySelector('[data-kafel="staty"]')?.addEventListener('click', () => {
    if (ctx.ja) staty(ctx.ja);
    else ctx.wybierzJa();          // bez ksywki nie wiadomo, czyje staty pokazać
  });

  kontener.querySelectorAll('[data-staty-tryb]').forEach((el) =>
    el.addEventListener('click', () => staty(ctx.ja)));

  kontener.querySelectorAll('.tabela-skrot [data-gracz]').forEach((el) =>
    el.addEventListener('click', () => staty(el.dataset.gracz)));
}

/** „Co teraz”: jedna karta na górze, która mówi, co się dzieje i co kliknąć.
    Cztery stany, od najpilniejszego: wieczór w toku dziś, dziś już zapisany,
    dziś wtorek bez wpisów, a w pozostałe dni najbliższy wtorek. */
export function kartaCoTeraz(wieczory) {
  const dzis = dzisiajIso();
  const dzisiejszy = wieczory.find((w) => w.data === dzis) ?? null;
  const nastepny = najblizszyWtorek();
  const karta = ({ nad, tytul, detal, href, przycisk, zywa = false }) => `
    <section class="karta karta-teraz${zywa ? ' karta-teraz-zywa' : ''}">
      <p class="teraz-nad">${zywa ? '<i class="teraz-kropka" aria-hidden="true"></i>' : ''}${nad}</p>
      <h2 class="teraz-tytul">${tytul}</h2>
      ${detal ? `<p class="teraz-detal">${detal}</p>` : ''}
      <a class="btn btn-glowny szeroki" href="${href}">${przycisk}</a>
    </section>`;

  if (dzisiejszy && !zamkniety(dzisiejszy)) {
    const lista = meczeZ(dzisiejszy);
    const dograne = lista.filter((m) => meczKompletny(m, dzisiejszy)).length;
    return karta({
      nad: 'Dziś gramy', zywa: true, tytul: 'Wieczór w toku',
      detal: lista.length
        ? `Dograne mecze: ${dograne} z ${lista.length}.`
        : 'Skład jeszcze nie ustawiony.',
      href: '#/wieczor', przycisk: 'Wróć do wpisywania',
    });
  }
  if (dzisiejszy) {
    return karta({
      nad: 'Dziś', tytul: 'Wieczór zapisany',
      detal: 'Wyniki są już policzone. Zobacz, jak poszło.',
      href: `#/podsumowanie/${dzis}`, przycisk: 'Podsumowanie wieczoru',
    });
  }
  if (nastepny === dzis) {
    return karta({
      nad: 'Dziś wtorek', zywa: true, tytul: 'Gramy dziś',
      detal: 'Ustaw skład i wpisujcie wyniki na bieżąco, zapisują się same.',
      href: '#/wieczor', przycisk: 'Zaczynamy',
    });
  }
  const dni = Math.round((new Date(`${nastepny}T12:00:00`) - new Date(`${dzis}T12:00:00`)) / 864e5);
  const wolne = SEZON.wolne?.[nastepny];
  return karta({
    nad: 'Najbliższe granie',
    tytul: poPolsku(nastepny),
    detal: wolne
      ? `Ten wtorek jest wolny: ${bez(wolne)}.`
      : `Za ${dni} ${odmiana(dni, 'dzień', 'dni', 'dni')}. Gracie w inny dzień? Wpiszcie wynik od razu.`,
    href: '#/wieczor', przycisk: 'Wpisz wynik',
  });
}

const MEDALE = { 1: '🥇', 2: '🥈', 3: '🥉' };

/** Twoje miejsce, osobno w deblu i w singlu, bo to dwie osobne rozgrywki.
    Pokazuje się dopiero, gdy ktoś wskazał swoją ksywkę, więc na każdym
    telefonie jest inne. Miejsca liczone wśród tych, którzy w danym trybie
    w ogóle zagrali, czyli tak samo jak w tabelach. */
function kartaMojeMiejsce(wieczory, ja) {
  const sezonowe = wieczory.filter((w) => !w.towarzyski);
  const kafle = TRYBY.map((t) => ({ id: t.id, nazwa: t.nazwa, moj: miejsceGracza(wieczory, t.id, ja),
    forma: ranking(sezonowe, t.id).find((r) => r.id === ja)?.rating }));

  return `<section class="karta karta-moje">
    <h2 class="karta-tytul">Twoje miejsce
      <span class="naglowek-nota cichy">${bez(gracz(ja).imie)}</span>
      <button class="naglowek-link" type="button" data-zmien-ja>zmień</button></h2>
    <div class="moje-kafle">
      ${kafle.map(({ id, nazwa, moj, forma }) => `
        <button class="moje-kafel${moj && moj.miejsce <= 3 ? ` moje-podium-${moj.miejsce}` : ''}"
          type="button" data-staty-tryb="${id}" title="Pokaż swoje statystyki">
          <span class="moje-tryb">${nazwa}</span>
          ${moj ? `<span class="moje-pozycja">
              ${MEDALE[moj.miejsce] ? `<span class="moje-medal" aria-hidden="true">${MEDALE[moj.miejsce]}</span>` : ''}
              <b>${moj.miejsce}</b><em>z ${moj.ilu}</em>${strzalka(moj.zmiana)}
            </span>
            <span class="moje-detal cichy">${moj.meczeW} ${odmianaWygranych(moj.meczeW)} · Forma ${forma}</span>`
          : `<span class="moje-pozycja moje-brak">·</span>
             <span class="moje-detal cichy">jeszcze nie grasz</span>`}
          <span class="moje-wiecej">statystyki ›</span>
        </button>`).join('')}
    </div>
  </section>`;
}

/** Zmiana miejsca po ostatnim liczonym wieczorze. Bez ruchu nic nie rysujemy,
    żeby kafel nie szumiał. */
function strzalka(zmiana) {
  if (!zmiana) return '';
  const wGore = zmiana > 0;
  return `<span class="moje-zmiana ${wGore ? 'moje-w-gore' : 'moje-w-dol'}"
    title="${wGore ? 'Awans' : 'Spadek'} o ${Math.abs(zmiana)} po ostatnim wieczorze"
    >${wGore ? '▲' : '▼'}${Math.abs(zmiana)}</span>`;
}

function kartaCzworki(pelna, ja) {
  const tabela = pelna.filter((r) => r.mecze > 0);
  const cokolwiek = tabela.length > 0;
  return `<section class="karta">
    ${naglowekZPomoca('Tabela', 'punktacja', { dodatek: '<a class="naglowek-link" href="#/tabela">pełna tabela</a>' })}
    <div class="chipy chipy-skrot">
      ${TRYBY.map((t) => `<button class="chip chip-maly ${t.id === trybSkrotu ? 'wybrany' : ''}"
        type="button" data-skrot-tryb="${t.id}" aria-pressed="${t.id === trybSkrotu}">${t.nazwa}</button>`).join('')}
    </div>
    ${cokolwiek ? `<ol class="tabela tabela-skrot">
      ${tabela.map((r) => `<li class="wiersz ${r.id === ja ? 'to-ja' : ''} podium-${r.miejsce <= 3 ? r.miejsce : 'x'}"
        data-gracz="${r.id}" tabindex="0" role="button">
        <span class="miejsce">${r.miejsce}</span>
        <span class="kropka-serii" style="background:${kolorGracza(r.id)}" aria-hidden="true"></span>
        <span class="wiersz-glowna"><span class="wiersz-imie">${gracz(r.id).imie}</span></span>
        <span class="wiersz-wygrane"><b>${r.meczeW}</b><em>W</em></span>
      </li>`).join('')}
    </ol>` : `<p class="pusto">${trybSkrotu === 'singiel'
        ? 'Żadnego singla jeszcze nie rozegraliście.'
        : 'Sezon jeszcze się nie zaczął.'} Pierwszy wynik wpiszecie na ekranie
      <a href="#/wieczor">Gra</a>.</p>`}
  </section>`;
}

function kartaBossa(okres, biezacy, noszony) {
  return `<section class="karta karta-boss-mini">
    <div class="boss-godlo">${godlo((noszony ?? okres.przydomek)?.id ?? null, { rozmiar: 58, reign: true })}</div>
    <div class="boss-opis">
      <span class="plakietka-etykieta">Gracz Miesiąca${biezacy ? ' · na żywo' : ''} ${dymek('bigboss')}</span>
      <strong>${gracz(okres.zwyciezca.id).imie}${(noszony ?? okres.przydomek) ? ` „${bez((noszony ?? okres.przydomek).nazwa)}”` : ''}</strong>
      <span class="cichy">${biezacy ? 'prowadzi · ' : ''}${okres.nazwa} · ${okres.zwyciezca.meczeW} W</span>
    </div>
    <a class="naglowek-link" href="#/tytuly">więcej</a>
  </section>`;
}

function kartaMvp(wieczor, mvp) {
  return `<section class="karta karta-mvp-mini">
    <div class="boss-opis">
      <span class="plakietka-etykieta">MVP ${krotkaData(wieczor.data)} ${dymek('mvp')}</span>
      <strong>${mvp.gracze.map((i) => bez(gracz(i).imie)).join(' i ')}</strong>
      <span class="cichy">${mvp.wygrane} wygrane mecze</span>
    </div>
    <a class="naglowek-link" href="#/wieczor">wieczór</a>
  </section>`;
}
