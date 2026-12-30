/* ==========================================================================
   Ekran startowy: co się dzieje teraz i skrót do wpisania wyniku.
   ========================================================================== */

import { GRACZE, gracz, SEZON, poPolsku, najblizszyWtorek, dzisiajIso, krotkaData } from './dane.js';
import { klasyfikacja, zbierz, wieczorRozegrany, mvpWieczoru, miejsceGracza, TRYBY, rekordyWieczoru,
  mecze as meczeZ, meczKompletny } from './liczenie.js';
import { zamkniety } from './zamek.js';
import { graczMiesiaca, przydomekGracza, godlo, historiaMvp } from './tytuly.js';
import { naglowekZPomoca, dymek } from './pomoc.js';
import { bez, odmianaWygranych, odmiana } from './ui.js';
import { kolorGracza } from './wykresy.js';
import { zapros } from './pochwal.js';
import { pokazStatystyki } from './staty-gracza.js';
import { ranking, przelicz } from './elo.js';
import { ikonaZegarka, maRaporty } from './zegarek-widok.js';

const KAFELKI = [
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

    ${coTerazPilne(ctx.wieczory) ? kartaCoTeraz(ctx.wieczory) : ''}
    ${kartaTwojeStaty(ctx.wieczory, ctx.ja, ctx.wybory)}
    ${kartaGracze(ctx.wieczory, ctx.ja, ctx.wybory)}
    ${coTerazPilne(ctx.wieczory) ? '' : kartaCoTeraz(ctx.wieczory, { kompakt: true })}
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
    </section>`;

  kontener.querySelectorAll('[data-skrot-tryb]').forEach((el) =>
    el.addEventListener('click', () => { trybSkrotu = el.dataset.skrotTryb; ctx.odswiez(); }));

  kontener.querySelectorAll('[data-ja]').forEach((el) =>
    el.addEventListener('click', () => ctx.ustawJa(el.dataset.ja)));

  // „zmień” otwiera arkusz z wyborem od razu. Kasowanie ksywki wyglądało jak
  // znikający box, bo karta z wyborem siedzi dopiero na dole Startu.
  kontener.querySelector('[data-zmien-ja]')?.addEventListener('click', () => ctx.wybierzJa());

  kontener.querySelector('#wyslij-link')?.addEventListener('click', () => zapros());

  /* Statystyki otwiera karta „Twoje statystyki” na górze (kafle trybów
     i duży przycisk) oraz wiersz skrótu tabeli. */
  const staty = (id, tryb) => pokazStatystyki(id, ctx.wieczory, { tryb });

  kontener.querySelector('[data-kafel="staty"]')?.addEventListener('click', () => {
    if (ctx.ja) staty(ctx.ja);
    else ctx.wybierzJa();          // bez ksywki nie wiadomo, czyje statystyki pokazać
  });

  kontener.querySelectorAll('[data-staty-tryb]').forEach((el) =>
    el.addEventListener('click', () => staty(ctx.ja, el.dataset.statyTryb)));

  kontener.querySelectorAll('[data-zegarek-gracz]').forEach((el) =>
    el.addEventListener('click', () => pokazStatystyki(el.dataset.zegarekGracz, ctx.wieczory, { zakladka: 'zegarek' })));

  kontener.querySelectorAll('[data-gracz-staty]').forEach((el) =>
    el.addEventListener('click', () => staty(el.dataset.graczStaty)));

  kontener.querySelectorAll('.tabela-skrot [data-gracz]').forEach((el) =>
    el.addEventListener('click', () => staty(el.dataset.gracz)));
}

/** Czy „co teraz” wymaga działania: wieczór w toku albo dziś wtorek bez
    wpisów. Wtedy karta stoi NAD statystykami. Pozostałe stany (dziś zapisany,
    najbliższe granie) to informacja i schodzą pod statystyki jako pasek
    (prośba użytkownika 2026-11-29: na górze ma być coś, w co każdy chce kliknąć). */
export function coTerazPilne(wieczory) {
  const dzis = dzisiajIso();
  const dzisiejszy = wieczory.find((w) => w.data === dzis) ?? null;
  if (dzisiejszy) return !zamkniety(dzisiejszy);
  return najblizszyWtorek() === dzis;
}

/** „Co teraz”: jedna karta na górze, która mówi, co się dzieje i co kliknąć.
    Cztery stany, od najpilniejszego: wieczór w toku dziś, dziś już zapisany,
    dziś wtorek bez wpisów, a w pozostałe dni najbliższy wtorek. */
export function kartaCoTeraz(wieczory, { kompakt = false } = {}) {
  const dzis = dzisiajIso();
  const dzisiejszy = wieczory.find((w) => w.data === dzis) ?? null;
  const nastepny = najblizszyWtorek();
  const karta = ({ nad, tytul, detal, href, przycisk, zywa = false, uwaga = '' }) => kompakt ? `
    <a class="karta teraz-pasek" href="${href}">
      <span class="teraz-pasek-tekst"><span class="teraz-nad">${nad}</span><b>${tytul}</b>${uwaga ? `<em>${uwaga}</em>` : ''}</span>
      <span class="teraz-pasek-akcja">${przycisk} ›</span>
    </a>` : `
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
    uwaga: wolne ? `Wolne: ${bez(wolne)}` : `za ${dni} ${odmiana(dni, 'dzień', 'dni', 'dni')}`,
  });
}

const MEDALE = { 1: '🥇', 2: '🥈', 3: '🥉' };

/** „Twoje statystyki”: pierwsza karta Startu, zaprojektowana tak, żeby każdy
    chciał w nią kliknąć zaraz po włączeniu apki. Godło i przydomek, miejsce
    w deblu i w singlu, trzy liczby z całego sezonu i duży przycisk do panelu.
    Zastąpiła kartę „Twoje miejsce” i górny „Wieczór zapisany” (2026-11-29).
    Bez wskazanej ksywki prosi o nią, bo nie wiadomo, czyje to statystyki. */
function kartaTwojeStaty(wieczory, ja, wybory) {
  if (!ja) {
    return `<section class="karta karta-ty">
      <p class="ty-nad">Twoje statystyki</p>
      <h2 class="ty-imie">Kim jesteś?</h2>
      <p class="ty-opis">Wskaż siebie, a zobaczysz swoje miejsce, Formę i bilans.</p>
      <div class="chipy">
        ${GRACZE.map((g) => `<button class="chip chip-duzy" type="button" data-ja="${g.id}">${g.imie}</button>`).join('')}
      </div>
    </section>`;
  }
  const sezonowe = wieczory.filter((w) => !w.towarzyski);
  const p = przydomekGracza(ja, sezonowe, wybory);
  const r = zbierz(sezonowe).get(ja);
  const mvp = historiaMvp(sezonowe).filter((x) => x.mvp.gracze.includes(ja)).length;
  const tryby = TRYBY.map((t) => ({
    ...t,
    moj: miejsceGracza(sezonowe, t.id, ja),
    forma: ranking(sezonowe, t.id).find((x) => x.id === ja)?.rating,
  }));
  const skut = r && r.mecze ? Math.round((r.meczeW / r.mecze) * 100) : 0;
  /* Trzy liczby sezonu jako mini-kafle z grafiką: pierścień skuteczności,
     pasek wygranych do przegranych, korona MVP. Wcześniej były to same cyfry
     w rzędzie i wyglądały blado (uwaga użytkownika 2026-11-29). */
  const OBWOD = 2 * Math.PI * 21;
  const liczby = r && r.mecze ? `<div class="ty-liczby">
      <div class="ty-l">
        <span class="ty-pierscien" role="img" aria-label="Wygranych meczów: ${skut} procent">
          <svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="21" class="ty-pierscien-tlo"/>
          <circle cx="25" cy="25" r="21" class="ty-pierscien-pas" stroke-dasharray="${(OBWOD * skut / 100).toFixed(1)} ${OBWOD.toFixed(1)}"/></svg>
          <b>${skut}%</b>
        </span>
        <span class="ty-l-opis">wygranych meczów</span>
      </div>
      <div class="ty-l">
        <b class="ty-l-wynik"><span class="plus">${r.meczeW}</span><i>:</i><span class="minus">${r.meczeP}</span></b>
        <span class="ty-l-pasek" aria-hidden="true"><i style="width:${skut}%"></i></span>
        <span class="ty-l-opis">wygrane : przegrane</span>
      </div>
      <div class="ty-l${mvp ? ' ty-l-mvp' : ''}">
        <span class="ty-l-ikona" aria-hidden="true">👑</span>
        <b class="ty-l-wynik">${mvp}×</b>
        <span class="ty-l-opis">MVP wieczoru</span>
      </div>
    </div>` : '';

  return `<section class="karta karta-ty">
    <div class="ty-gora">
      <span class="ty-godlo">${godlo(p?.id ?? null, { rozmiar: 54 })}</span>
      <div class="ty-kto">
        <p class="ty-nad">Twoje statystyki</p>
        <h2 class="ty-imie">${bez(gracz(ja).imie)}</h2>
        <em class="ty-przydomek">${p ? `„${bez(p.nazwa)}”` : 'bez przydomka'}</em>
      </div>
      <div class="ty-prawa">
        <button class="naglowek-link ty-zmien" type="button" data-zmien-ja>zmień</button>
        ${przyciskZegarka(ja)}
      </div>
    </div>
    <div class="ty-tryby">
      ${tryby.map(({ id, nazwa, moj, forma }) => `
        <button class="ty-tryb ty-${id}${moj && moj.miejsce <= 3 ? ` ty-podium-${moj.miejsce}` : ''}" type="button" data-staty-tryb="${id}">
          <span class="ty-tryb-nazwa">${nazwa}</span>
          ${moj ? `<span class="ty-miejsce">${MEDALE[moj.miejsce] ? `<i aria-hidden="true">${MEDALE[moj.miejsce]}</i>` : ''}<b>${moj.miejsce}.</b><em>z ${moj.ilu}</em>${strzalka(moj.zmiana)}</span>
            <span class="ty-tryb-detal">${moj.meczeW} W · Forma ${forma}</span>`
          : `<span class="ty-miejsce ty-brak"><b>·</b></span><span class="ty-tryb-detal">jeszcze nie grasz</span>`}
        </button>`).join('')}
    </div>
    ${paskOstatniego(sezonowe, ja)}
    ${liczby}
    <button class="ty-cta" type="button" data-kafel="staty">
      <span>Wszystkie statystyki</span><i aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></i>
    </button>
  </section>`;
}

/** „Ostatni wieczór”: co dał ostatni dograny wieczór tej osoby. Bez tego
    nowy wynik często był niewidoczny: kto już stał na 1. miejscu, nie
    widział żadnej zmiany, a strzałka awansu z poprzedniego wieczoru wręcz
    znikała, więc wyglądało, jakby wieczór się nie policzył (zgłoszone
    2026-12-21, wieczór 15.12: dwa wygrane deble). */
function paskOstatniego(sezonowe, ja) {
  const ostatni = sezonowe.filter(wieczorRozegrany)
    .sort((a, b) => b.data.localeCompare(a.data))
    .find((w) => rekordyWieczoru(w).get(ja)?.mecze > 0);
  if (!ostatni) return '';
  const r = rekordyWieczoru(ostatni).get(ja);
  const bez = sezonowe.filter((w) => w.data !== ostatni.data);
  // Zmiana Formy liczona wprost: rating z tym wieczorem minus bez niego,
  // w każdym trybie, który tego dnia był grany.
  const zmiany = TRYBY.map((t) => ({ t, d: przelicz(sezonowe, t.id).rating[ja] - przelicz(bez, t.id).rating[ja] }))
    .filter((x) => Math.round(x.d) !== 0);
  const mvp = mvpWieczoru(ostatni)?.gracze.includes(ja);
  const klasa = r.meczeW > r.meczeP ? 'plus' : r.meczeW < r.meczeP ? 'minus' : '';
  return `<a class="ty-ostatnio" href="#/podsumowanie/${ostatni.data}">
    <span class="ty-ostatnio-nad">Ostatni wieczór · ${krotkaData(ostatni.data)}</span>
    <span class="ty-ostatnio-tresc">
      <b class="${klasa}">${r.meczeW}:${r.meczeP}</b> w meczach
      ${zmiany.map(({ t, d }) => `<span>Forma ${t.id === 'debel' ? 'D' : 'S'} <b class="${d > 0 ? 'plus' : 'minus'}">${d > 0 ? '+' : ''}${Math.round(d)}</b></span>`).join('')}
      ${mvp ? '<span class="ty-ostatnio-mvp">👑 MVP</span>' : ''}
    </span>
    <i aria-hidden="true">›</i>
  </a>`;
}

/** Ikona zegarka przy graczu. Wyszarzona, dopóki ktoś nie ma raportu;
    dotknięcie i tak otwiera sekcję „Z zegarka”, gdzie można dodać pierwszy. */
function przyciskZegarka(id, klasa = 'ty-zegarek') {
  const ma = maRaporty(id);
  return `<button class="btn-zegarek ${klasa}${ma ? ' ma-dane' : ''}" type="button" data-zegarek-gracz="${id}"
    aria-label="${ma ? 'Statystyki z zegarka' : 'Dodaj raport z zegarka'}: ${bez(gracz(id).imie)}"
    title="${ma ? 'Statystyki z zegarka' : 'Brak raportów z zegarka'}">${ikonaZegarka(ma ? 18 : 16)}</button>`;
}

/** „Statystyki graczy”: pozostała trójka jako kafle. Dotknięcie otwiera ten
    sam panel co własne statystyki, z podsumowaniem tej osoby (prośba
    użytkownika 2026-11-29: „ja jako Piąteczka sprawdzam staty Jacka”). */
function kartaGracze(wieczory, ja, wybory) {
  const sezonowe = wieczory.filter((w) => !w.towarzyski);
  const wszyscy = zbierz(sezonowe);
  const inni = GRACZE.filter((g) => g.id !== ja);
  return `<section class="karta karta-gracze">
    <h2 class="karta-tytul">Statystyki graczy <span class="naglowek-nota cichy">dotknij, żeby zobaczyć</span></h2>
    <div class="gr-kafle">
      ${inni.map((g) => {
        const r = wszyscy.get(g.id);
        const skut = r?.mecze ? Math.round((r.meczeW / r.mecze) * 100) : null;
        const p = przydomekGracza(g.id, sezonowe, wybory);
        const m = TRYBY.map((t) => ({ t, m: miejsceGracza(sezonowe, t.id, g.id) }));
        return `<div class="gr-otoczka">${przyciskZegarka(g.id, 'gr-zegarek')}<button class="gr-kafel" type="button" data-gracz-staty="${g.id}" style="--kolor-gracza:${kolorGracza(g.id)}">
          <span class="gr-godlo">${godlo(p?.id ?? null, { rozmiar: 42 })}</span>
          <b class="gr-imie">${bez(g.imie)}</b>
          <span class="gr-miejsca">${m.map(({ t, m: x }) => `<span class="gr-m gr-m-${t.id}"><i>${t.nazwa[0]}</i>${x ? `${x.miejsce}.` : '·'}</span>`).join('')}</span>
          ${skut !== null ? `<span class="gr-skut"><span class="gr-pasek" aria-hidden="true"><i style="width:${skut}%"></i></span><b>${skut}%</b><span>wygranych<br>meczów</span></span>`
            : '<span class="gr-skut cichy">jeszcze nie grał</span>'}
        </button></div>`;
      }).join('')}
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
