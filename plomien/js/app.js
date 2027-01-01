/* ==========================================================================
   Płomień: ekrany, dotyk, animacje.
   --------------------------------------------------------------------------
   Ekran rysuje się w całości z dwóch rzeczy: wspólnego stanu gry i stanu
   tego telefonu (który ekran, kim jestem, co zaznaczone, co ulubione).
   ========================================================================== */

import {
  POZIOMY, KATEGORIE, RZECZY, KLIMATY, KARTY, KARTA, FINAL, tekst, blokada, wykonawcy,
} from './karty.js';
import { nowyStan, wykonaj, liczby, ileDoWyboru, dostepna, doPoziomu } from './gra.js';
import { Pokoj, losowyPokoj, losowyKlucz, adresDolaczenia, czytajZaproszenie } from './siec.js';
import { kodQr } from './qr.js';
import { motyw, para, wzor, MOTYW_POZIOMU, MOTYW_KATEGORII, MOTYW_RZECZY } from './motywy.js';

/* Opisy i obrazki pozycji, otwierane w osobnej karcie. Gra zostaje, gdzie była. */
const OPIS_POZYCJI = 'https://pl.wikipedia.org/wiki/Pozycja_seksualna';

const app = document.getElementById('app');
document.documentElement.style.setProperty('--wzor', wzor());
const efekty = document.getElementById('efekty');

const K = {
  wiek: 'plomien:18', ust: 'plomien:ustawienia', gra: 'plomien:gra', gosc: 'plomien:gosc',
  ulubione: 'plomien:ulubione', widziane: 'plomien:widziane',
};
const czytaj = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const zapisz = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ------------------------------------------------------------- stan telefonu */

const domyslne = () => ({
  imiona: ['On', 'Ona'],
  tryb: 'jeden',
  telefonHosta: 0,
  naPoziom: 6,
  ulubNaPoziom: 0,          // 0 to wszystkie z serduszkiem
  odPoziomu: 1,
  doPoziomu: 6,
  rzeczy: ['jajko', 'pierscien', 'wibrator', 'dildo', 'kajdanki', 'pejcz', 'ponczochy', 'okulary', 'lubrykant'],
  klimaty: Object.fromEntries(KLIMATY.map((k) => [k.id, k.domyslnie])),
  klasyki: true,
});

const L = {
  ekran: 'start',           // start, menu, kreator, gra, talia, instalacja
  ust: { ...domyslne(), ...(czytaj(K.ust) || {}) },
  styl: 'los',
  krok: 0,
  rola: null,               // który gracz trzyma ten telefon (null przy jednym)
  gosc: false,
  pokoj: null,
  pokojDane: null,
  lacze: 'lacze',
  klimatyGoscia: Object.fromEntries(KLIMATY.map((k) => [k.id, k.domyslnie])),
  klimatyWyslane: false,
  ulubione: new Set((czytaj(K.ulubione) || []).filter((id) => KARTA[id])),
  sercaGry: new Set(),
  zaznaczone: new Set(),
  filtrKat: null,
  pokazZablokowane: false,
  talia: { poziom: 0, kat: null, tylkoUlubione: false, zablokowane: true, dla: 0 },
  timer: null,
  instalacja: null,         // zdarzenie beforeinstallprompt
  goracoKiedy: 0,           // ostatnie wciśnięcie płomienia, żeby nie dało się go zaspamować
  goracoWlasne: 0,          // kiedy ten telefon sam pokazał swój wybuch
};

let stan = null;
let poprzedni = null;
let ostatnieZdarzenie = 0;
const wykonane = new Set();

/* ------------------------------------------------------------- akcje gry */

function akcja(a) {
  if (L.gosc) {
    const id = Math.random().toString(36).slice(2);
    const wyslij = () => L.pokoj?.nadaj({ t: 'akcja', a, id });
    wyslij();
    setTimeout(wyslij, 400);
    setTimeout(wyslij, 1200);
    return;
  }
  zastosuj(wykonaj(stan, a));
}

function zastosuj(nowy) {
  if (nowy === stan) return;
  stan = nowy;
  zapisz(K.gra, { stan, pokoj: L.pokojDane, rola: L.rola });
  zapisz(K.widziane, stan.widziane);
  rozglos();
  rysuj();
}

function rozglos() {
  if (!L.gosc && L.pokoj) L.pokoj.nadaj({ t: 'stan', stan });
}

const dwa = () => stan?.tryb === 'dwa';
const mojaKolej = () => !dwa() || L.rola === stan.aktor;
const imie = (i) => esc(stan.gracze[i].imie);

function przelaczSerce(id) {
  if (L.ulubione.has(id)) { L.ulubione.delete(id); L.sercaGry.delete(id); } else { L.ulubione.add(id); L.sercaGry.add(id); }
  zapisz(K.ulubione, [...L.ulubione]);
}

/* ------------------------------------------------------------- elementy */

/** Znak Płomienia. Na pasku gry rośnie razem z poziomem. */
function plomien(klasa = '') {
  return `<svg class="plomien ${klasa}" viewBox="0 0 512 512" aria-hidden="true">
    <path class="pl-zewn" d="M256 60c40 78 124 124 124 236 0 78-56 140-124 140s-124-62-124-140c0-70 40-104 58-158 12 44 30 62 50 72-10-58-4-104 16-150z"/>
    <path class="pl-wewn" d="M256 228c28 42 60 66 60 116 0 40-26 68-60 68s-60-28-60-66c0-34 22-50 34-76 8 22 18 30 28 34-6-24-8-48-2-76z"/>
  </svg>`;
}

function serce(id) {
  const wl = L.ulubione.has(id);
  return `<button class="serce ${wl ? 'wl' : ''}" data-a="serce" data-id="${id}" aria-pressed="${wl}" aria-label="${wl ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}">
    <svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.1 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>
  </button>`;
}

/** 1 zadanie, 2 zadania, 5 zadań. */
function ile(n, jeden, kilka, wiele) {
  const d = n % 10;
  const s = n % 100;
  if (n === 1) return jeden;
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return kilka;
  return wiele;
}

/** Rzeczy z własnym rysunkiem (pejczyk, pończochy...) zamiast emotki. */
function ikonaRzeczy(id) {
  const r = RZECZY.find((x) => x.id === id);
  return MOTYW_RZECZY[id] ? motyw(MOTYW_RZECZY[id], 'm-rzecz') : r?.ikona || '';
}

function opisDla(k) {
  return { on: 'dla niego', ona: 'dla niej', raz: 'razem', k: 'dla każdego' }[k.dla];
}

function etykietaCzasu(s) {
  if (!s) return '';
  return s < 60 ? `${s} s` : `${s % 60 ? (s / 60).toFixed(1).replace('.', ',') : s / 60} min`;
}

/* ------------------------------------------------------------- rysowanie */

function rysuj() {
  const wGrze = L.ekran === 'gra';
  document.body.dataset.poziom = wGrze && stan ? stan.poziom : 0;
  document.body.classList.toggle('w-grze', wGrze);
  const ekrany = {
    start: ekranStart, menu: ekranMenu, kreator: ekranKreatora, gra: ekranGry,
    talia: ekranTalii, instalacja: ekranInstalacji,
  };
  const przewiniecie = app.querySelector('.przewijane')?.scrollTop;
  app.innerHTML = ekrany[L.ekran]();
  if (przewiniecie && L.zachowajPrzewiniecie) app.querySelector('.przewijane').scrollTop = przewiniecie;
  L.zachowajPrzewiniecie = false;
  po();
}

function po() {
  const qr = app.querySelector('[data-qr]');
  if (qr) qr.append(kodQr(qr.dataset.qr));
  if (stan && stan.zdarzenie.n !== ostatnieZdarzenie) {
    const pierwszy = ostatnieZdarzenie === 0 && !poprzedni;
    ostatnieZdarzenie = stan.zdarzenie.n;
    if (!pierwszy) pokazZdarzenie(stan.zdarzenie.typ, stan.zdarzenie.kto);
  }
  poprzedni = stan;
}

/* --- bramka 18+ --- */

function ekranStart() {
  return `
  <section class="ekran srodek start">
    <div class="hero">${para('hero-para')}<div class="znak-duzy">${plomien('zywy')}</div></div>
    <h1 class="nazwa">Płomień</h1>
    <p class="haslo">Wieczór we dwoje, który rozpala się powoli.</p>
    <div class="uwaga">
      <p>Gra jest dla dorosłych par, które grają razem i z pełną zgodą.</p>
      <p>Każde z was może w każdej chwili nacisnąć pauzę i pominąć kartę. Bez tłumaczenia się.</p>
    </div>
    <button class="btn glowny" data-a="wiek">Mamy skończone 18 lat</button>
  </section>`;
}

/* --- menu --- */

/** Zapisana gra nie wróci, jeśli czeka w niej karta wyjęta już z talii. */
function graAktualna(s) {
  const id = (x) => (typeof x === 'string' ? x : x?.id);
  return [s.karta, ...s.kolejka, ...s.wybory.flat()].map(id).filter(Boolean).every((x) => KARTA[x]);
}

function ekranMenu() {
  const zapis = czytaj(K.gra);
  const wroc = zapis?.stan?.wersja === 2 && !['koniec', 'lobby'].includes(zapis.stan.faza) && graAktualna(zapis.stan);
  const ulub = L.ulubione.size;
  const tryb = (styl, ikona, tytul, opis, wylaczony = false) => `
    <button class="tryb" data-a="tryb" data-styl="${styl}" ${wylaczony ? 'disabled' : ''}>
      <span class="tryb-ikona">${motyw(ikona)}</span>
      <span class="tryb-tytul">${tytul}</span>
      <span class="tryb-opis">${opis}</span>
    </button>`;
  return `
  <section class="ekran menu">
    <header class="menu-gora">
      ${para('menu-para')}
      <div class="znak-sredni">${plomien('zywy')}</div>
      <h1 class="nazwa">Płomień</h1>
      <p class="menu-haslo">dla dwojga, po zmroku</p>
    </header>
    ${wroc ? `<button class="btn glowny szeroki" data-a="wznow">Wróćcie do gry, poziom ${zapis.stan.poziom}: ${POZIOMY[zapis.stan.poziom].nazwa}</button>` : ''}
    <nav class="tryby">
      ${tryb('los', 'usta', 'Rozpalmy się', 'Karty losują się same, od rozmowy do finału. Najpierw te, których jeszcze nie znacie.')}
      ${tryb('wybor', 'maska', 'Wybieranka', 'Przed każdym poziomem każde z was wybiera zadania dla drugiego.')}
      ${tryb('ulubione', 'serce', 'Nasze ulubione', ulub ? `Tylko karty z serduszkiem. Macie ich ${ulub}.` : 'Dajcie serduszko kartom, które wam się podobają, a złożą się tutaj w osobną grę.', !ulub)}
    </nav>
    <button class="wiersz-link" data-a="talia">${motyw('pejczyk')}<span>Talia</span><small>${KARTY.length} zadań na sześciu poziomach</small></button>
    <footer class="menu-stopka">
      <button class="link" data-a="instalacja">Dodaj Płomień do ekranu telefonu</button>
    </footer>
  </section>`;
}

/* --- kreator --- */

const KROKI = {
  los: ['imiona', 'telefony', 'rzeczy', 'klimaty', 'start', 'dlugosc', 'gotowe'],
  wybor: ['imiona', 'telefony', 'rzeczy', 'klimaty', 'start', 'dlugosc', 'gotowe'],
  ulubione: ['imiona', 'telefony', 'rzeczy', 'klimaty', 'start', 'dlugosc', 'gotowe'],
};

function wybor(pole, opcje, wartosc) {
  return `<div class="opcje">${opcje.map(([v, t, o]) => `
    <button class="opcja ${String(v) === String(wartosc) ? 'wl' : ''}" data-a="ustaw" data-pole="${pole}" data-v="${v}" aria-pressed="${String(v) === String(wartosc)}">
      <span class="opcja-t">${t}</span>${o ? `<span class="opcja-o">${o}</span>` : ''}
    </button>`).join('')}</div>`;
}

function przelaczniki(klimaty, nazwaAkcji) {
  return `<div class="przelaczniki">${KLIMATY.map((k) => `
    <button class="przelacznik ${klimaty[k.id] ? 'wl' : ''}" data-a="${nazwaAkcji}" data-id="${k.id}" aria-pressed="${klimaty[k.id]}">
      <span class="p-ikona">${k.ikona}</span><span class="p-nazwa">${k.nazwa}</span><span class="suwak"></span>
    </button>`).join('')}</div>`;
}

/** Ustawienia kreatora w postaci, którą rozumie gra. */
function ustawieniaNowejGry() {
  const u = L.ust;
  return {
    ...u,
    telefonHosta: Number(u.telefonHosta),
    naPoziom: L.styl === 'ulubione' ? u.ulubNaPoziom : u.naPoziom,
    styl: L.styl,
    widziane: czytaj(K.widziane),
    ulubione: [...L.ulubione],
  };
}

/** Karty z serduszkiem na danym poziomie, które pasują do ustawień. */
const ulubionychNa = (p) => KARTY.filter((k) => k.p === p && L.ulubione.has(k.id)
  && wykonawcy(k).some((a) => !blokada(k, a, { rzeczy: L.ust.rzeczy, klimaty: [L.ust.klimaty] }))).length;

/** Poziomy jako schodki: które gracie, a które zostają na inny raz. */
function schodki(od, doP) {
  return `<ol class="schodki" aria-label="Gracie od poziomu ${POZIOMY[od].nazwa} do ${POZIOMY[doP].nazwa}">${POZIOMY.slice(1).map((p) => `
    <li class="${p.nr >= od && p.nr <= doP ? 'gramy' : ''}">${motyw('plomien')}<span>${p.nr}</span></li>`).join('')}</ol>`;
}

/** Szacunek: około stu sekund na kartę, zaokrąglony do pięciu minut. */
function ileCzasu(kart) {
  const m = Math.max(5, Math.round((kart * 100) / 60 / 5) * 5);
  if (m < 60) return `około ${m} minut`;
  const h = Math.floor(m / 60);
  return `około ${h} ${ile(h, 'godziny', 'godzin', 'godzin')}${m % 60 ? ` i ${m % 60} minut` : ''}`;
}

function ekranKreatora() {
  const u = L.ust;
  const kroki = KROKI[L.styl];
  const krok = kroki[L.krok];
  const ostatni = L.krok === kroki.length - 1;
  const ulub = L.styl === 'ulubione';
  const plan = () => liczby(nowyStan(ustawieniaNowejGry()));
  let pusto = false;
  let tresc = '';

  if (krok === 'imiona') {
    tresc = `
      <h2>Kto dziś gra?</h2>
      <p class="pomoc">Imiona pojawią się na kartach, żeby było wiadomo, czyja kolej.</p>
      <label class="pole"><span>On</span><input maxlength="14" data-imie="0" value="${esc(u.imiona[0])}" autocomplete="off"></label>
      <label class="pole"><span>Ona</span><input maxlength="14" data-imie="1" value="${esc(u.imiona[1])}" autocomplete="off"></label>`;
  } else if (krok === 'telefony') {
    tresc = `
      <h2>Na ilu telefonach?</h2>
      ${wybor('tryb', [['jeden', 'Na jednym', 'Podajecie go sobie albo leży między wami.'], ['dwa', 'Na dwóch', 'Drugie z was skanuje kod QR. Każde ustawia granice u siebie, a sekrety widzi tylko właściciel.']], u.tryb)}
      ${u.tryb === 'dwa' ? `<p class="pomoc">Ten telefon należy do:</p>${wybor('telefonHosta', [[0, esc(u.imiona[0])], [1, esc(u.imiona[1])]], u.telefonHosta)}` : ''}`;
  } else if (krok === 'start') {
    tresc = `
      <h2>Od którego poziomu?</h2>
      <p class="pomoc">${ulub ? 'Przy każdym poziomie widać, ile macie na nim kart z serduszkiem.' : 'Możecie wejść od razu tam, gdzie macie ochotę.'}</p>
      <div class="opcje poziomy">${POZIOMY.slice(1).map((p) => {
        const wl = u.odPoziomu === p.nr;
        const kart = ulub ? ulubionychNa(p.nr) : 0;
        return `
        <button class="opcja opcja-poziom ${wl ? 'wl' : ''}" data-a="ustaw" data-pole="odPoziomu" data-v="${p.nr}" aria-pressed="${wl}">
          <span class="w-poziom p${p.nr}">${p.nr}</span>
          <span class="opcja-t">${p.nazwa}</span>
          <span class="opcja-o">${ulub ? (kart ? `${kart} ${ile(kart, 'karta', 'karty', 'kart')} z serduszkiem` : 'brak serduszek') : p.opis}</span>
        </button>`;
      }).join('')}</div>`;
  } else if (krok === 'dlugosc') {
    const pole = ulub ? 'ulubNaPoziom' : 'naPoziom';
    const ileOpcji = ulub ? [0, 2, 3, 4, 6, 8] : L.styl === 'wybor' ? [4, 6, 8, 10] : [3, 4, 5, 6, 8, 10];
    const etykieta = (v) => (v === 0 ? 'Wszystkie' : L.styl === 'wybor' ? `po ${v / 2} dla każdego` : v);
    const wyborLiczb = (nazwa, wartosci, teraz, opis) => `
      <div class="liczby-wybor">${wartosci.map((v) => `
        <button class="chip ${v === teraz ? 'wl' : ''}" data-a="ustaw" data-pole="${nazwa}" data-v="${v}" aria-pressed="${v === teraz}">${opis(v)}</button>`).join('')}</div>`;
    const l = plan();
    pusto = !l.doZagrania;
    tresc = `
      <h2>Ile gracie?</h2>
      <h3>Do którego poziomu</h3>
      ${wyborLiczb('doPoziomu', [1, 2, 3, 4, 5, 6].filter((v) => v >= u.odPoziomu), u.doPoziomu, (v) => POZIOMY[v].nazwa)}
      <h3>Kart na jednym poziomie</h3>
      ${wyborLiczb(pole, ileOpcji, u[pole], etykieta)}
      <div class="plan">
        ${schodki(u.odPoziomu, u.doPoziomu)}
        <p>${pusto ? 'Na tych poziomach nie macie kart z serduszkiem. Zmieńcie zakres.' : `<b>${l.doZagrania} ${ile(l.doZagrania, 'karta', 'karty', 'kart')}</b>, ${ileCzasu(l.doZagrania)}. ${u.odPoziomu === u.doPoziomu ? `Tylko ${POZIOMY[u.odPoziomu].nazwa}.` : `Od: ${POZIOMY[u.odPoziomu].nazwa}, do: ${POZIOMY[u.doPoziomu].nazwa}.`}`}</p>
      </div>`;
  } else if (krok === 'rzeczy') {
    tresc = `
      <h2>Co macie pod ręką?</h2>
      <p class="pomoc">Karty z rzeczami, których nie zaznaczycie, nie pojawią się w grze.</p>
      <div class="rzeczy">${RZECZY.map((r) => `
        <button class="rzecz ${u.rzeczy.includes(r.id) ? 'wl' : ''}" data-a="rzecz" data-id="${r.id}" aria-pressed="${u.rzeczy.includes(r.id)}">
          <span class="r-ikona">${ikonaRzeczy(r.id)}</span><span>${r.nazwa}</span>
        </button>`).join('')}</div>`;
  } else if (krok === 'klimaty') {
    tresc = `
      <h2>${u.tryb === 'dwa' ? 'Na co masz dziś ochotę?' : 'Na co macie dziś ochotę?'}</h2>
      <p class="pomoc">${u.tryb === 'dwa'
        ? 'Partner ustawi swoje na drugim telefonie. Wystarczy, że jedno z was coś wyłączy, a nikt się nie dowie, kto.'
        : 'Wyłączone klimaty nie pojawią się wcale. Zawsze możecie to zmienić przed następną grą.'}</p>
      ${przelaczniki(u.klimaty, 'klimat')}`;
  } else if (krok === 'gotowe') {
    const l = plan();
    pusto = !l.doZagrania;
    tresc = `
      <h2>Gotowi?</h2>
      <p class="start-info">${u.odPoziomu === u.doPoziomu ? `Gracie jeden poziom: <b>${POZIOMY[u.odPoziomu].nazwa}</b>.` : `Zaczynacie od: <b>${POZIOMY[u.odPoziomu].nazwa}</b>. Kończycie na: <b>${POZIOMY[u.doPoziomu].nazwa}</b>.`}</p>
      ${schodki(u.odPoziomu, u.doPoziomu)}
      <div class="liczby">
        <div><b>${l.doZagrania}</b><span>${ile(l.doZagrania, 'karta', 'karty', 'kart')} ${ulub ? 'z serduszkiem' : 'w tej grze'}</span></div>
        ${ulub ? '' : `<div><b>${l.pula}</b><span>${ile(l.pula, 'pasuje', 'pasują', 'pasuje')} do ustawień</span></div>
        <div><b>${l.niewidziane}</b><span>${ile(l.niewidziane, 'nowa', 'nowe', 'nowych')} dla was</span></div>`}
      </div>
      ${L.styl === 'los' ? `
        <button class="przelacznik ${u.klasyki ? 'wl' : ''}" data-a="klasyki" aria-pressed="${u.klasyki}">
          <span class="p-ikona">♾️</span><span class="p-nazwa">Klasyki mogą wracać<small>${KARTY.filter((k) => k.kl).length} sprawdzonych kart może pojawić się w każdej grze</small></span><span class="suwak"></span>
        </button>` : ''}
      <details class="przygotowanie">
        <summary>Zanim zaczniecie</summary>
        <ul>
          <li>Zabawki naładowane, lubrykant i ręcznik pod ręką.</li>
          <li>Woda przy łóżku, przyciemnione światło, telefon wyciszony.</li>
          <li>Umówcie się na słowo stop. W grze jest też pauza.</li>
        </ul>
      </details>`;
  }

  return `
  <section class="ekran kreator">
    <header class="kreator-gora">
      <button class="wstecz" data-a="krokWstecz" aria-label="Wstecz">
        <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <ol class="kroki" aria-label="Krok ${L.krok + 1} z ${kroki.length}">${kroki.map((_, i) => `<li class="${i < L.krok ? 'za' : i === L.krok ? 'teraz' : ''}"></li>`).join('')}</ol>
    </header>
    <div class="kreator-tresc przewijane">${tresc}</div>
    <footer class="dol">
      <button class="btn glowny szeroki" data-a="${ostatni ? 'utworz' : 'krokDalej'}" ${pusto ? 'disabled' : ''}>${ostatni ? (u.tryb === 'dwa' ? 'Połącz telefony' : 'Zaczynamy') : 'Dalej'}</button>
    </footer>
  </section>`;
}

/* --- gra --- */

function ekranGry() {
  if (!stan) {
    return `<section class="ekran srodek"><div class="czekanie">${plomien('zywy maly')}<p>${L.lacze === 'zerwane' ? 'Nie mogę złapać połączenia. Próbuję dalej.' : 'Łączę z drugim telefonem.'}</p></div></section>`;
  }
  const ekran = {
    lobby: L.gosc ? ekranGoscLobby : ekranLobby,
    intro: ekranIntro,
    wybor: ekranWyboru,
    podaj: ekranPodaj,
    karta: ekranKarty,
    odkryta: ekranKarty,
    koniec: ekranKonca,
  }[stan.faza];
  return `
    ${!['lobby', 'koniec'].includes(stan.faza) ? pasek() : ''}
    <section class="ekran gra faza-${stan.faza}">${ekran()}</section>
    ${stan.pauza ? ekranPauzy() : ''}`;
}

function pasek() {
  const p = POZIOMY[stan.poziom];
  const naKarcie = ['karta', 'odkryta'].includes(stan.faza);
  const ileK = Math.max(1, stan.ileNaPoziomie);
  const zrobione = naKarcie ? Math.min(stan.tura, ileK) : 0;
  // Duży płomień napełnia się od dołu, małe płomyki liczą karty do następnego poziomu.
  const pelny = naKarcie ? 0.18 + 0.82 * ((zrobione + (stan.faza === 'odkryta' ? 0.5 : 0)) / ileK) : 0.12;
  const dalej = stan.poziom >= doPoziomu(stan) || (stan.styl === 'ulubione' && !stan.kolejka.some((x) => KARTA[x.id].p > stan.poziom))
    ? 'koniec' : POZIOMY[stan.poziom + 1].nazwa;
  const gracz = (i) => `<span class="kto k${i} ${naKarcie && stan.aktor === i ? 'teraz' : ''}">${imie(i)}${L.rola === i ? '<small> (ty)</small>' : ''}</span>`;
  const plomyki = ileK <= 12 && naKarcie ? `
    <div class="plomyki" aria-label="Karta ${zrobione + 1} z ${ileK}, potem ${dalej}">
      ${Array.from({ length: ileK }, (_, i) => `<i class="${i < zrobione ? 'pelny' : i === zrobione ? 'teraz' : ''}">${motyw('plomien')}</i>`).join('')}
      <span>do: ${dalej}</span>
    </div>` : '<div class="plomyki"></div>';
  return `
  <header class="pasek">
    ${gracz(0)}
    <div class="pasek-srodek">
      <div class="znak-paska" style="--pelny:${pelny.toFixed(3)}">
        ${plomien(`p${stan.poziom} cien`)}
        ${plomien(`p${stan.poziom} zywy wypelnienie`)}
      </div>
      <span class="pasek-poziom">${p.nazwa}</span>
    </div>
    ${gracz(1)}
    <button class="pauza-btn" data-a="pauza" aria-label="Pauza">
      <svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>
    </button>
    ${plomyki}
    ${dwa() ? `<span class="lacze lacze-${L.lacze}" title="Połączenie z drugim telefonem"></span>` : ''}
  </header>`;
}

function ekranLobby() {
  const adres = adresDolaczenia(L.pokojDane);
  const partner = 1 - stan.telefonHosta;
  const g = stan.gosc;
  return `
  <div class="lobby">
    <h2>Połączcie telefony</h2>
    <p class="pomoc">${imie(partner)}, zeskanuj ten kod aparatem w swoim telefonie.</p>
    <div class="qr" data-qr="${esc(adres)}"></div>
    <button class="link" data-a="kopiuj" data-tekst="${esc(adres)}">Skopiuj link zamiast kodu</button>
    <ul class="statusy">
      <li class="${L.lacze === 'ok' ? 'ok' : ''}">Pokój otwarty</li>
      <li class="${g.polaczony ? 'ok' : ''}">${imie(partner)} dołącza</li>
      <li class="${g.gotowy ? 'ok' : ''}">${imie(partner)} ustawia swoje klimaty</li>
    </ul>
    <div class="dol">
      <button class="btn glowny szeroki" data-a="g:start" ${g.gotowy ? '' : 'disabled'}>${g.gotowy ? 'Zaczynamy' : 'Czekam na drugi telefon'}</button>
      <button class="link" data-a="jedenTelefon">Zagrajmy jednak na jednym</button>
    </div>
  </div>`;
}

function ekranGoscLobby() {
  const ja = L.rola;
  if (L.klimatyWyslane) {
    return `<div class="czekanie">${plomien('zywy maly')}<p>Gotowe. Czekamy, aż ${imie(1 - ja)} zacznie grę.</p></div>`;
  }
  return `
  <div class="kreator-tresc przewijane">
    <h2>Cześć, ${imie(ja)}</h2>
    <p class="pomoc">${imie(1 - ja)} zaprasza Cię do gry. Ustaw, na co masz dziś ochotę. Partner nie zobaczy Twoich ustawień, zobaczy tylko, że niektóre karty nie wypadają.</p>
    ${przelaczniki(L.klimatyGoscia, 'klimatGoscia')}
  </div>
  <div class="dol"><button class="btn glowny szeroki" data-a="wyslijKlimaty">Gotowe</button></div>`;
}

function ekranIntro() {
  const p = POZIOMY[stan.poziom];
  const dlugosc = stan.styl === 'wybor'
    ? `Najpierw każde z was wybiera ${ileDoWyboru(stan)} ${ile(ileDoWyboru(stan), 'kartę', 'karty', 'kart')} dla drugiego.`
    : `Kart na tym poziomie: ${stan.styl === 'los' ? stan.naPoziom : stan.kolejka.filter((x) => KARTA[x.id].p === stan.poziom).length}.`;
  return `
  <div class="intro">
    <div class="medalion duzy">${motyw(MOTYW_POZIOMU[stan.poziom], 'm-medalion')}</div>
    <div class="droga" aria-label="Poziom ${p.nr} z 6">${POZIOMY.slice(1).map((x) => `<i class="${x.nr < p.nr ? 'pelny' : x.nr === p.nr ? 'teraz' : ''}">${motyw('plomien')}</i>`).join('')}</div>
    <p class="intro-nr">Poziom ${p.nr} z 6${p.nr === doPoziomu(stan) ? ', dziś ostatni' : `, dziś gracie do: ${POZIOMY[doPoziomu(stan)].nazwa}`}</p>
    <h2 class="intro-nazwa">${p.nazwa}</h2>
    <p class="intro-opis">${p.opis}</p>
    <p class="pomoc">${dlugosc}</p>
    <div class="dol"><button class="btn glowny szeroki" data-a="g:zaczynamy">${stan.styl === 'wybor' ? 'Wybieramy' : 'Zaczynamy'}</button></div>
  </div>`;
}

/* --- wybieranka --- */

function ktoWybiera() {
  if (!dwa()) return stan.wybierajacy;
  return stan.gotowe[L.rola] ? null : L.rola;
}

function ekranWyboru() {
  const kto = ktoWybiera();
  if (kto === null) {
    return `<div class="czekanie">${plomien('zywy maly')}<p>Twoje karty czekają. ${imie(1 - L.rola)} jeszcze wybiera.</p></div>`;
  }
  const dla = 1 - kto;
  const ileK = ileDoWyboru(stan);
  const karty = KARTY.filter((k) => k.p === stan.poziom && wykonawcy(k).includes(dla));
  const otwarte = karty.filter((k) => dostepna(stan, k, dla));
  const zamkniete = karty.filter((k) => !dostepna(stan, k, dla));
  const filtr = (k) => !L.filtrKat || k.kat === L.filtrKat;
  const kategorie = [...new Set(otwarte.map((k) => k.kat))];
  const n = L.zaznaczone.size;

  const wiersz = (k, zablokowana) => {
    const zazn = L.zaznaczone.has(k.id);
    return `
    <li class="wiersz ${zazn ? 'zaznaczony' : ''} ${zablokowana ? 'zablokowany' : ''}">
      <button class="wiersz-glowny" ${zablokowana ? 'disabled' : `data-a="zaznacz" data-id="${k.id}"`} aria-pressed="${zazn}">
        <span class="w-znacznik">${zazn ? '✓' : ''}</span>
        <span class="w-tekst">${esc(tekst(k, dla))}</span>
        <span class="w-meta">${KATEGORIE[k.kat].ikona} ${KATEGORIE[k.kat].nazwa}${k.cz ? `, ${etykietaCzasu(k.cz)}` : ''}${k.dla === 'raz' ? ', razem' : ''}${zablokowana ? `<em>${blokada(k, dla, stan)}</em>` : ''}</span>
      </button>
      ${serce(k.id)}
    </li>`;
  };

  return `
  <div class="wybor-gora">
    <h2>${imie(kto)}, co ${dla === 0 ? 'on' : 'ona'} ma dla Ciebie zrobić?</h2>
    <p class="pomoc">Wybierz ${ileK} ${ile(ileK, 'kartę', 'karty', 'kart')} z poziomu ${POZIOMY[stan.poziom].nazwa}. ${imie(dla)} zobaczy je dopiero w grze.</p>
    <div class="chipy">
      <button class="chip ${!L.filtrKat ? 'wl' : ''}" data-a="filtrKat" data-kat="">Wszystkie</button>
      ${kategorie.map((c) => `<button class="chip ${L.filtrKat === c ? 'wl' : ''}" data-a="filtrKat" data-kat="${c}">${KATEGORIE[c].ikona} ${KATEGORIE[c].nazwa}</button>`).join('')}
    </div>
  </div>
  <ul class="lista przewijane">
    ${otwarte.filter(filtr).map((k) => wiersz(k, false)).join('')}
    ${zamkniete.length ? `
      <li class="lista-sekcja"><button class="link" data-a="pokazZablokowane">${L.pokazZablokowane ? 'Ukryj' : 'Pokaż'} zablokowane (${zamkniete.length})</button></li>
      ${L.pokazZablokowane ? zamkniete.filter(filtr).map((k) => wiersz(k, true)).join('') : ''}` : ''}
  </ul>
  <div class="dol dol-wybor">
    <button class="btn" data-a="losujWybor">Losuj za mnie</button>
    <button class="btn glowny" data-a="wyslijWybor" ${n ? '' : 'disabled'}>Gotowe, ${n} z ${ileK}</button>
  </div>`;
}

function ekranPodaj() {
  const kto = stan.wybierajacy;
  return `
  <div class="czekanie podaj">
    ${plomien('zywy maly')}
    <h2>Teraz wybiera ${imie(kto)}</h2>
    <p>${imie(1 - kto)}, oddaj telefon i nie podglądaj.</p>
    <button class="btn glowny" data-a="g:podane">Mam telefon, wybieram</button>
  </div>`;
}

/* --- karta --- */

function ekranKarty() {
  const k = KARTA[stan.karta.id];
  const a = stan.aktor;
  const klucz = `${stan.poziom}-${stan.tura}-${k.id}-${a}`;
  const kluczPoprz = poprzedni?.karta ? `${poprzedni.poziom}-${poprzedni.tura}-${poprzedni.karta.id}-${poprzedni.aktor}` : '';
  const nowa = klucz !== kluczPoprz;
  const obrot = !nowa && poprzedni?.faza === 'karta' && stan.faza === 'odkryta';
  const kto = k.dla === 'raz' ? `${imie(0)} i ${imie(1)}` : imie(a);
  const odWybierajacego = stan.styl === 'wybor' ? `<span class="od">wybór: ${imie(1 - a)}</span>` : '';
  let karta;
  let akcje;

  if (stan.faza === 'karta') {
    karta = `
      <article class="karta tyl ${nowa ? 'wchodzi' : ''}">
        <div class="medalion">${motyw(MOTYW_POZIOMU[stan.poziom], 'm-medalion')}</div>
        <p class="tyl-poziom">${POZIOMY[stan.poziom].nazwa}</p>
        <p class="tyl-dla">${k.dla === 'raz' ? 'karta dla was obojga' : 'karta dla'}</p>
        <p class="tyl-imie">${kto}</p>
      </article>`;
    akcje = mojaKolej()
      ? '<button class="btn glowny szeroki" data-a="g:odkryj">Odkryj kartę</button>'
      : `<p class="czekam">${imie(a)} odkrywa kartę.</p>`;
  } else {
    karta = `
      <article class="karta przod kat-${k.kat} ${k.wow ? 'wow' : ''} ${obrot ? 'obraca' : nowa ? 'wchodzi' : ''}">
        <header class="karta-gora">
          <span class="karta-kat">${k.wow ? '✨ Coś innego' : `${KATEGORIE[k.kat].ikona} ${KATEGORIE[k.kat].nazwa}`}</span>
          ${serce(k.id)}
        </header>
        <p class="karta-kto">${kto}${odWybierajacego}</p>
        <p class="karta-tekst">${esc(tekst(k, a))}</p>
        ${motyw(MOTYW_KATEGORII[k.kat], 'znak-wodny')}
        ${k.kat === 'seks' ? `<a class="karta-link" href="${OPIS_POZYCJI}" target="_blank" rel="noopener noreferrer">Nie wiecie, jak to ułożyć? Obrazki na Wikipedii</a>` : ''}
        <footer class="karta-dol">
          ${k.z?.length ? `<span class="karta-rzeczy">${k.z.map(ikonaRzeczy).join('')}</span>` : '<span></span>'}
          ${k.cz ? licznik(klucz, k.cz) : ''}
        </footer>
      </article>`;
    const zostalo = stan.wymiany[a];
    const wymiana = `<button class="link" data-a="g:wymiana" ${zostalo ? '' : 'disabled'}>${zostalo ? 'Zamień na inną kartę (raz na poziom)' : 'Zamiana na tym poziomie już wykorzystana'}</button>`;
    if (!dwa()) {
      // Jeden telefon: obok „Zrobione” czerwony płomień dla tego, komu było dobrze.
      const dlaKogo = k.dla === 'raz' ? 2 : a;
      akcje = `
        <div class="rzad-akcji">
          ${przyciskGoraco(dlaKogo, 'maly')}
          <button class="btn glowny" data-a="g:zrobione">Zrobione</button>
        </div>
        ${wymiana}`;
    } else if (mojaKolej()) {
      akcje = `
        ${k.dla === 'raz' ? `<div class="rzad-akcji">${przyciskGoraco(1 - L.rola, 'maly')}<button class="btn glowny" data-a="g:zrobione">Zrobione</button></div>`
          : '<button class="btn glowny szeroki" data-a="g:zrobione">Zrobione</button>'}
        ${wymiana}`;
    } else {
      // Telefon osoby, której coś się robi: wielki płomień do wciśnięcia.
      akcje = `
        ${przyciskGoraco(a, 'duzy')}
        <p class="czekam">${imie(a)} ma zadanie. Jak będzie gorąco, wciśnij.</p>`;
    }
  }

  const zostalo = stan.ileNaPoziomie - stan.tura;
  return `
    <div class="stol">${karta}</div>
    <div class="akcje">${akcje}</div>
    ${stan.ileNaPoziomie > 12 ? `<p class="licznik-kart">${zostalo <= 1 ? 'Ostatnia karta tego poziomu' : `Do następnego poziomu: ${zostalo} ${ile(zostalo, 'karta', 'karty', 'kart')}`}</p>` : ''}`;
}

/**
 * Czerwony płomień. Wciska go osoba, której było dobrze, a brawa dostaje
 * ta, która robiła. dla: 0 on, 1 ona, 2 oboje (karty „razem”).
 */
function przyciskGoraco(dla, rozmiar) {
  const komu = dla === 2 ? 'obojgu' : imie(dla);
  return `
    <button class="goraco goraco-${rozmiar}" data-a="goraco" data-dla="${dla}" aria-label="Było gorąco, brawa dla: ${komu}">
      <span class="goraco-kolo">${plomien('zywy')}</span>
      ${rozmiar === 'duzy' ? '<span class="goraco-napis">Gorąco!</span>' : ''}
    </button>`;
}

function licznik(klucz, cz) {
  const t = L.timer?.klucz === klucz ? L.timer : null;
  const obwod = 2 * Math.PI * 20;
  const postep = t ? Math.min(1, (Date.now() - t.start) / (cz * 1000)) : 0;
  const reszta = t ? Math.max(0, Math.ceil(cz - (Date.now() - t.start) / 1000)) : cz;
  const pokaz = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}`);
  return `
    <button class="timer ${t ? (t.koniec ? 'koniec' : 'leci') : ''}" data-a="timer" data-k="${klucz}" data-cz="${cz}" aria-label="Licznik czasu">
      <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" class="tor"/><circle cx="24" cy="24" r="20" class="wsk" style="stroke-dasharray:${obwod};stroke-dashoffset:${obwod * postep}" data-obwod="${obwod}"/></svg>
      <span class="timer-cyfry">${t?.koniec ? '✓' : pokaz(reszta)}</span>
      <span class="timer-opis">${t ? (t.koniec ? 'koniec' : 'stop') : 'start'}</span>
    </button>`;
}

function ekranKonca() {
  const [a, b] = stan.gracze;
  const goraco = stan.goraco || [0, 0];
  const hity = (stan.hity || []).map((id) => KARTA[id]).filter(Boolean);
  const serca = [...L.sercaGry].filter((id) => !hity.some((k) => k.id === id)).map((id) => KARTA[id]).filter(Boolean);
  const l = liczby({ ...stan, poziom: 1 });
  const wiersz = (k) => `<li><span>${esc(tekst(k, wykonawcy(k)[0]))}</span>${serce(k.id)}</li>`;
  return `
  <div class="koniec przewijane">
    <div class="medalion">${motyw('plomien', 'm-medalion')}</div>
    <article class="karta przod kat-zmysly wchodzi final">
      <p class="karta-kto">${imie(0)} i ${imie(1)}</p>
      <p class="karta-tekst">${esc(FINAL.tx)}</p>
    </article>
    <div class="liczby">
      <div><b>${a.zrobione + b.zrobione}</b><span>${ile(a.zrobione + b.zrobione, 'zadanie', 'zadania', 'zadań')} za wami</span></div>
      <div class="liczba-goraco"><b>${goraco[0] + goraco[1]}</b><span>razy było gorąco</span></div>
      <div><b>${stan.nowe}</b><span>${ile(stan.nowe, 'nowa karta', 'nowe karty', 'nowych kart')}, ${l.niewidziane} w talii</span></div>
    </div>
    ${goraco[0] + goraco[1] ? `<p class="goraco-bilans">🥵 ${imie(0)}: ${goraco[0]}×, ${imie(1)}: ${goraco[1]}×</p>` : ''}
    ${hity.length ? `<div class="lista-konca"><h3>Przy tych było gorąco</h3><p class="pomoc">Daj serduszko, a wrócą w grze z ulubionych.</p><ul>${hity.map(wiersz).join('')}</ul></div>` : ''}
    ${serca.length ? `<div class="lista-konca"><h3>Serduszka z tej gry</h3><ul>${serca.map(wiersz).join('')}</ul></div>` : ''}
    <div class="dol">
      ${stan.styl !== 'ulubione' ? `<button class="btn glowny szeroki" data-a="g:dogrywka">${stan.poziom < 6 ? `Gramy dalej: ${POZIOMY[stan.poziom + 1].nazwa}` : 'Jeszcze jedna runda Finału'}</button>` : ''}
      <button class="btn szeroki" data-a="doMenu">Wróć do menu</button>
    </div>
  </div>`;
}

function ekranPauzy() {
  const naKarcie = ['karta', 'odkryta'].includes(stan.faza);
  return `
  <div class="pauza" role="dialog" aria-label="Pauza">
    <div class="pauza-okno">
      <h2>Chwila dla was</h2>
      <p>Przytulcie się, napijcie wody. Każde z was może pominąć kartę albo zwolnić. Bez tłumaczenia się.</p>
      <button class="btn glowny szeroki" data-a="g:pauzaOff">Gramy dalej</button>
      ${naKarcie ? '<button class="btn szeroki" data-a="g:pomin">Pomiń tę kartę</button>' : ''}
      ${stan.styl === 'los' && stan.poziom > 1 ? '<button class="btn szeroki" data-a="g:nizej">Zwolnijmy o poziom</button>' : ''}
      ${stan.faza !== 'koniec' ? '<button class="btn szeroki" data-a="g:final">Już nie potrzebujemy kart</button>' : ''}
      <button class="link" data-a="doMenu">Zakończ i wróć do menu</button>
    </div>
  </div>`;
}

/* --- talia --- */

function ekranTalii() {
  const t = L.talia;
  const ust = { rzeczy: L.ust.rzeczy, klimaty: [L.ust.klimaty] };
  const dlaKogo = (k) => (wykonawcy(k).includes(t.dla) ? t.dla : wykonawcy(k)[0]);
  const zablokowana = (k) => blokada(k, dlaKogo(k), ust);
  const karty = KARTY.filter((k) => (!t.poziom || k.p === t.poziom)
    && (!t.kat || k.kat === t.kat)
    && (!t.tylkoUlubione || L.ulubione.has(k.id))
    && (t.zablokowane || !zablokowana(k)));
  const odblokowanych = KARTY.filter((k) => !zablokowana(k)).length;
  const widziane = czytaj(K.widziane) || {};

  return `
  <section class="ekran talia">
    <header class="talia-gora">
      <button class="wstecz" data-a="menu" aria-label="Wróć do menu"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <div>
        <h2>Talia</h2>
        <p class="pomoc">${KARTY.length} zadań, ${odblokowanych} pasuje do ostatnich ustawień, ${L.ulubione.size} z serduszkiem, ${Object.keys(widziane).length} już widzianych.</p>
      </div>
    </header>
    <div class="filtry">
      <div class="chipy">
        <button class="chip ${!t.poziom ? 'wl' : ''}" data-a="taliaPoziom" data-p="0">Wszystkie</button>
        ${POZIOMY.slice(1).map((p) => `<button class="chip ${t.poziom === p.nr ? 'wl' : ''}" data-a="taliaPoziom" data-p="${p.nr}">${p.nr}. ${p.nazwa}</button>`).join('')}
      </div>
      <div class="chipy">
        <button class="chip ${!t.kat ? 'wl' : ''}" data-a="taliaKat" data-kat="">Każdy rodzaj</button>
        ${Object.entries(KATEGORIE).map(([id, c]) => `<button class="chip ${t.kat === id ? 'wl' : ''}" data-a="taliaKat" data-kat="${id}">${c.ikona} ${c.nazwa}</button>`).join('')}
      </div>
      <div class="chipy">
        <button class="chip ${t.tylkoUlubione ? 'wl' : ''}" data-a="taliaUlub">♥ Tylko ulubione</button>
        <button class="chip ${t.zablokowane ? 'wl' : ''}" data-a="taliaZabl">Pokaż zablokowane</button>
        <button class="chip" data-a="taliaDla">Czytaj jako: ${t.dla === 0 ? esc(L.ust.imiona[0]) : esc(L.ust.imiona[1])}</button>
      </div>
    </div>
    <ul class="lista przewijane">
      ${karty.length ? karty.map((k) => {
        const blok = zablokowana(k);
        return `
        <li class="wiersz ${blok ? 'zablokowany' : ''}">
          <div class="wiersz-glowny">
            <span class="w-poziom p${k.p}">${k.p}</span>
            <span class="w-tekst">${esc(tekst(k, dlaKogo(k)))}</span>
            <span class="w-meta">${KATEGORIE[k.kat].ikona} ${KATEGORIE[k.kat].nazwa}, ${opisDla(k)}${k.cz ? `, ${etykietaCzasu(k.cz)}` : ''}${k.kl ? ', klasyk' : ''}${widziane[k.id] ? `, grane ${widziane[k.id]}×` : ''}${blok ? `<em>🔒 ${blok}</em>` : ''}</span>
          </div>
          ${serce(k.id)}
        </li>`;
      }).join('') : '<li class="pusto">Żadna karta nie pasuje do tych filtrów. Zdejmij któryś z nich.</li>'}
    </ul>
  </section>`;
}

/* --- instalacja --- */

function adresAplikacji() {
  const u = new URL(location.href);
  u.hash = '';
  u.search = '';
  return u.toString();
}

function ekranInstalacji() {
  const adres = adresAplikacji();
  return `
  <section class="ekran instalacja">
    <header class="talia-gora">
      <button class="wstecz" data-a="menu" aria-label="Wróć do menu"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <h2>Płomień na ekranie telefonu</h2>
    </header>
    <div class="przewijane">
      ${L.instalacja ? '<button class="btn glowny szeroki" data-a="zainstaluj">Zainstaluj teraz</button>' : ''}
      <div class="adres">
        <code>${esc(adres)}</code>
        <button class="btn" data-a="kopiuj" data-tekst="${esc(adres)}">Kopiuj link</button>
        ${navigator.share ? `<button class="btn" data-a="udostepnij" data-tekst="${esc(adres)}">Wyślij</button>` : ''}
      </div>
      <h3>Android, Chrome</h3>
      <ol class="instrukcja">
        <li>Otwórz ten link w Chrome.</li>
        <li>Stuknij menu z trzema kropkami w prawym górnym rogu.</li>
        <li>Wybierz „Dodaj do ekranu głównego” albo „Zainstaluj aplikację”.</li>
      </ol>
      <h3>iPhone, Safari</h3>
      <ol class="instrukcja">
        <li>Otwórz ten link w Safari.</li>
        <li>Stuknij przycisk udostępniania na dole ekranu.</li>
        <li>Wybierz „Do ekranu początkowego”.</li>
      </ol>
      <p class="pomoc">Ikona to sam płomień, bez napisów, więc nikt postronny nie domyśli się, co to za gra. Ulubione i historia kart zostają tylko na tym telefonie.</p>
    </div>
  </section>`;
}

/* ------------------------------------------------------------- efekty */

function iskry(ile = 24) {
  for (let i = 0; i < ile; i += 1) {
    const s = document.createElement('span');
    s.className = 'iskra';
    s.style.left = `${20 + Math.random() * 60}%`;
    s.style.setProperty('--dx', `${Math.random() * 80 - 40}px`);
    s.style.setProperty('--t', `${1.2 + Math.random() * 1.4}s`);
    s.style.animationDelay = `${Math.random() * 0.5}s`;
    s.style.width = s.style.height = `${3 + Math.random() * 5}px`;
    efekty.append(s);
    setTimeout(() => s.remove(), 3200);
  }
}

function pokazZdarzenie(typ, kto) {
  if (typ === 'awans') { iskry(30); dzwiek([392, 523, 659]); if (navigator.vibrate) navigator.vibrate([30, 50, 30]); }
  if (typ === 'koniec') { iskry(44); dzwiek([523, 659, 784, 1047]); }
  if (typ === 'wymiana') dzwiek([520, 390]);
  if (typ === 'goraco') {
    // Kto wcisnął, już zobaczył swój wybuch. Dźwięk gra u tego, kto dostaje brawa.
    if (Date.now() - L.goracoWlasne < 5000) { L.goracoWlasne = 0; return; }
    wybuchGoraca(kto, true);
  }
}

const NAPISY_GORACA = [(n) => `${n}, było gorąco!`, (n) => `${n}, jeszcze!`, (n) => `${n}, tak trzymaj!`];
const KOLORY_SERC = ['#ff2d55', '#ff6b9a', '#ffb3c7'];

/** Serduszka, całusy i 🥵 lecą w górę ekranu, a na środku napis dla tego, kto robił. */
function wybuchGoraca(kto, zDzwiekiem) {
  const napis = kto === 2 ? 'Ale było gorąco!' : NAPISY_GORACA[Math.floor(Math.random() * NAPISY_GORACA.length)](imie(kto));
  const blysk = document.createElement('div');
  blysk.className = 'blysk';
  efekty.append(blysk);
  const baner = document.createElement('div');
  baner.className = 'goraco-baner';
  baner.innerHTML = `<span class="goraco-buzia">🥵</span><span class="goraco-tekst">${napis}</span>`;
  efekty.append(baner);
  const znaki = ['🔥', '💋', '🥵', '💕', '🔥', '❤️', '💋'];
  for (let i = 0; i < 28; i += 1) {
    const s = document.createElement('span');
    s.className = 'unosi';
    if (i % 3 === 0) {
      s.innerHTML = motyw('serce', 'm-unosi');
      s.style.color = KOLORY_SERC[(i / 3) % 3];
    } else {
      s.textContent = znaki[i % znaki.length];
    }
    s.style.left = `${4 + Math.random() * 92}%`;
    s.style.fontSize = `${20 + Math.random() * 22}px`;
    s.style.setProperty('--dx', `${Math.random() * 120 - 60}px`);
    s.style.setProperty('--obr', `${Math.random() * 50 - 25}deg`);
    s.style.setProperty('--t', `${1.8 + Math.random() * 1.6}s`);
    s.style.animationDelay = `${Math.random() * 0.7}s`;
    efekty.append(s);
    setTimeout(() => s.remove(), 4400);
  }
  setTimeout(() => { baner.remove(); blysk.remove(); }, 2800);
  if (navigator.vibrate) navigator.vibrate([40, 60, 40, 60, 140]);
  if (zDzwiekiem) dzwiekGoraca();
}

let audio;
function dzwiek(nuty) {
  try {
    audio ||= new AudioContext();
    nuty.forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t = audio.currentTime + i * 0.12;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.55);
    });
  } catch { /* bez dźwięku też się da */ }
}

/** Całus: krótki szum przez filtr i spadający ton, czyli „cmok”. */
function cmok(t, glosnosc = 1) {
  const dl = 0.09;
  const bufor = audio.createBuffer(1, Math.floor(audio.sampleRate * dl), audio.sampleRate);
  const d = bufor.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const szum = audio.createBufferSource();
  szum.buffer = bufor;
  const filtr = audio.createBiquadFilter();
  filtr.type = 'bandpass';
  filtr.Q.value = 3;
  filtr.frequency.setValueAtTime(2600, t);
  filtr.frequency.exponentialRampToValueAtTime(800, t + dl);
  const g = audio.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.6 * glosnosc, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dl);
  szum.connect(filtr).connect(g).connect(audio.destination);
  szum.start(t);
  const o = audio.createOscillator();
  const g2 = audio.createGain();
  o.frequency.setValueAtTime(1400, t);
  o.frequency.exponentialRampToValueAtTime(240, t + 0.04);
  g2.gain.setValueAtTime(0.0001, t);
  g2.gain.exponentialRampToValueAtTime(0.22 * glosnosc, t + 0.003);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  o.connect(g2).connect(audio.destination);
  o.start(t);
  o.stop(t + 0.07);
}

/** Gwizd z podziwem: krótki w górę, potem długi w górę i w dół. */
function gwizd(t) {
  const o = audio.createOscillator();
  const g = audio.createGain();
  const lfo = audio.createOscillator();
  const lg = audio.createGain();
  lfo.frequency.value = 6;
  lg.gain.value = 22;
  lfo.connect(lg).connect(o.frequency);
  const f = o.frequency;
  f.setValueAtTime(750, t);
  f.exponentialRampToValueAtTime(2100, t + 0.2);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.1, t + 0.05);
  g.gain.setValueAtTime(0.1, t + 0.18);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
  const t2 = t + 0.36;
  f.setValueAtTime(850, t2);
  f.exponentialRampToValueAtTime(2300, t2 + 0.18);
  f.exponentialRampToValueAtTime(700, t2 + 0.75);
  g.gain.setValueAtTime(0.0001, t2);
  g.gain.exponentialRampToValueAtTime(0.1, t2 + 0.05);
  g.gain.setValueAtTime(0.1, t2 + 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.8);
  o.connect(g).connect(audio.destination);
  o.start(t);
  lfo.start(t);
  o.stop(t2 + 0.85);
  lfo.stop(t2 + 0.85);
}

/** Na zmianę: gwizd i całus albo trzy całusy z dzwoneczkiem. */
function dzwiekGoraca() {
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + 0.05;
    if (Math.random() < 0.5) {
      gwizd(t);
      cmok(t + 1.3);
    } else {
      cmok(t, 0.8);
      cmok(t + 0.22, 0.9);
      cmok(t + 0.5, 1);
      setTimeout(() => dzwiek([1047, 1319, 1568]), 750);
    }
  } catch { /* bez dźwięku też się da */ }
}

/* Licznik chodzi w każdym telefonie osobno, od stuknięcia w start. */
function tykaj() {
  const t = L.timer;
  if (t && !t.koniec) {
    const minelo = Date.now() - t.start;
    const el = app.querySelector(`.timer[data-k="${t.klucz}"]`);
    if (minelo >= t.cz * 1000) {
      t.koniec = true;
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      dzwiek([784, 659, 784]);
      if (el) {
        el.classList.replace('leci', 'koniec');
        el.querySelector('.timer-cyfry').textContent = '✓';
        el.querySelector('.timer-opis').textContent = 'koniec';
        el.querySelector('.wsk').style.strokeDashoffset = el.querySelector('.wsk').dataset.obwod;
      }
    } else if (el) {
      const wsk = el.querySelector('.wsk');
      wsk.style.strokeDashoffset = wsk.dataset.obwod * (minelo / (t.cz * 1000));
      const s = Math.ceil(t.cz - minelo / 1000);
      el.querySelector('.timer-cyfry').textContent = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}`;
    }
  }
  requestAnimationFrame(tykaj);
}

/* ------------------------------------------------------------- start gry */

async function utworzGre() {
  const u = L.ust;
  zapisz(K.ust, u);
  stan = nowyStan(ustawieniaNowejGry());
  poprzedni = null;
  ostatnieZdarzenie = stan.zdarzenie.n;
  L.sercaGry = new Set();
  L.ekran = 'gra';
  L.gosc = false;
  if (u.tryb === 'dwa') {
    L.rola = Number(u.telefonHosta);
    L.pokojDane = { pokoj: losowyPokoj(), klucz: losowyKlucz(), broker: 0 };
    rysuj();
    await otworzPokoj();
  } else {
    L.rola = null;
    L.pokojDane = null;
    stan = wykonaj(stan, { typ: 'start' });
  }
  zapisz(K.gra, { stan, pokoj: L.pokojDane, rola: L.rola });
  zbudzEkran();
  rysuj();
}

async function otworzPokoj() {
  L.pokoj?.zamknij();
  const pokoj = new Pokoj({ ...L.pokojDane, rola: 'h' });
  L.pokoj = pokoj;
  pokoj.onStan = (s) => { L.lacze = s; odswiezLacze(); };
  pokoj.onWiadomosc = (w) => {
    if (w.t === 'hej') {
      if (!stan.gosc.polaczony) zastosuj({ ...stan, gosc: { ...stan.gosc, polaczony: true } });
      else rozglos();
    }
    if (w.t === 'akcja' && w.id && !wykonane.has(w.id)) {
      wykonane.add(w.id);
      zastosuj(wykonaj(stan, w.a));
    }
  };
  try { L.pokojDane.broker = await pokoj.otworz(); } catch { /* pokój sam ponawia */ }
  clearInterval(L.nadajnik);
  L.nadajnik = setInterval(rozglos, 3000);
  rysuj();
}

async function dolacz(zaproszenie) {
  L.ekran = 'gra';
  L.gosc = true;
  stan = null;
  zapisz(K.gosc, zaproszenie);
  rysuj();
  const pokoj = new Pokoj({ ...zaproszenie, rola: 'g' });
  L.pokoj = pokoj;
  pokoj.onStan = (s) => { L.lacze = s; odswiezLacze(); if (s === 'ok') pokoj.nadaj({ t: 'hej' }); };
  let ostatni = '';
  pokoj.onWiadomosc = (w) => {
    if (w.t !== 'stan') return;
    const t = JSON.stringify(w.stan);
    if (t === ostatni) return;
    ostatni = t;
    if (!stan) ostatnieZdarzenie = w.stan.zdarzenie.n;
    const zmianaFazy = stan?.faza !== w.stan.faza || stan?.poziom !== w.stan.poziom;
    stan = w.stan;
    if (stan.gosc.gotowy) zapisz(K.widziane, stan.widziane);
    L.rola = 1 - stan.telefonHosta;
    if (stan.faza === 'lobby' && !stan.gosc.gotowy) L.klimatyWyslane = false;
    if (zmianaFazy && stan.faza === 'wybor') L.zaznaczone = new Set();
    rysuj();
  };
  const pukaj = setInterval(() => { if (stan) clearInterval(pukaj); else pokoj.nadaj({ t: 'hej' }); }, 1500);
  try { await pokoj.otworz(); } catch { /* ponawia */ }
  zbudzEkran();
}

function odswiezLacze() {
  const el = app.querySelector('.lacze');
  if (el) el.className = `lacze lacze-${L.lacze}`;
  if (!stan || stan.faza === 'lobby') rysuj();
}

let blokadaEkranu;
async function zbudzEkran() {
  try { blokadaEkranu = await navigator.wakeLock?.request('screen'); } catch { /* nie szkodzi */ }
}

/* ------------------------------------------------------------- dotyk */

app.addEventListener('input', (e) => {
  const i = e.target.dataset.imie;
  if (i !== undefined) L.ust.imiona[Number(i)] = e.target.value.trim() || (i === '0' ? 'On' : 'Ona');
});

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const a = el.dataset.a;
  const u = L.ust;

  if (a.startsWith('g:')) {
    const typ = a.slice(2);
    if (typ === 'pauzaOff') return akcja({ typ: 'pauza', wl: false });
    return akcja({ typ });
  }

  switch (a) {
    case 'wiek': localStorage.setItem(K.wiek, '1'); L.ekran = 'menu'; break;
    case 'menu': L.ekran = 'menu'; break;
    case 'tryb':
      L.styl = el.dataset.styl;
      L.krok = 0;
      L.ekran = 'kreator';
      // Wybieranka dzieli karty po równo, więc liczba musi być parzysta.
      if (L.styl === 'wybor') u.naPoziom = Math.max(4, u.naPoziom + (u.naPoziom % 2));
      break;
    case 'talia': L.ekran = 'talia'; break;
    case 'instalacja': L.ekran = 'instalacja'; break;
    case 'krokWstecz':
      if (L.krok === 0) L.ekran = 'menu'; else L.krok -= 1;
      break;
    case 'krokDalej': L.krok += 1; zapisz(K.ust, u); break;
    case 'ustaw': {
      const pole = el.dataset.pole;
      u[pole] = ['telefonHosta', 'odPoziomu', 'doPoziomu', 'naPoziom', 'ulubNaPoziom'].includes(pole) ? Number(el.dataset.v) : el.dataset.v;
      if (u.doPoziomu < u.odPoziomu) u.doPoziomu = 6;
      L.zachowajPrzewiniecie = true;
      break;
    }
    case 'rzecz': {
      const id = el.dataset.id;
      u.rzeczy = u.rzeczy.includes(id) ? u.rzeczy.filter((x) => x !== id) : [...u.rzeczy, id];
      L.zachowajPrzewiniecie = true;
      break;
    }
    case 'klimat': u.klimaty[el.dataset.id] = !u.klimaty[el.dataset.id]; break;
    case 'klimatGoscia': L.klimatyGoscia[el.dataset.id] = !L.klimatyGoscia[el.dataset.id]; break;
    case 'klasyki': u.klasyki = !u.klasyki; break;
    case 'utworz': await utworzGre(); return;
    case 'wyslijKlimaty':
      L.klimatyWyslane = true;
      akcja({ typ: 'gosc', klimaty: { ...L.klimatyGoscia }, widziane: czytaj(K.widziane) || {} });
      break;
    case 'wznow': {
      const z = czytaj(K.gra);
      stan = z.stan;
      poprzedni = null;
      ostatnieZdarzenie = stan.zdarzenie.n;
      L.rola = z.rola;
      L.pokojDane = z.pokoj;
      L.gosc = false;
      L.ekran = 'gra';
      if (stan.tryb === 'dwa' && z.pokoj) otworzPokoj();
      zbudzEkran();
      break;
    }
    case 'jedenTelefon':
      L.pokoj?.zamknij();
      L.pokoj = null;
      L.pokojDane = null;
      L.rola = null;
      clearInterval(L.nadajnik);
      stan = wykonaj({ ...stan, tryb: 'jeden', klimaty: [stan.klimaty[stan.telefonHosta], stan.klimaty[stan.telefonHosta]], gosc: { polaczony: false, gotowy: true } }, { typ: 'start' });
      zapisz(K.gra, { stan, pokoj: null, rola: null });
      break;
    case 'kopiuj':
      try { await navigator.clipboard.writeText(el.dataset.tekst); el.textContent = 'Skopiowano'; } catch { /* trudno */ }
      return;
    case 'udostepnij':
      try { await navigator.share({ title: 'Płomień', url: el.dataset.tekst }); } catch { /* anulowane */ }
      return;
    case 'zainstaluj':
      if (L.instalacja) { L.instalacja.prompt(); L.instalacja = null; }
      break;
    case 'pauza': akcja({ typ: 'pauza', wl: true }); return;
    case 'goraco': {
      const teraz = Date.now();
      if (teraz - L.goracoKiedy < 1500) return;
      L.goracoKiedy = teraz;
      const dla = Number(el.dataset.dla);
      if (dwa()) {
        // Na swoim telefonie od razu wybuch bez dźwięku, dźwięk zagra u partnera.
        L.goracoWlasne = teraz;
        wybuchGoraca(dla, false);
      }
      akcja({ typ: 'goraco', dla });
      return;
    }
    case 'serce': {
      przelaczSerce(el.dataset.id);
      const wl = L.ulubione.has(el.dataset.id);
      el.classList.toggle('wl', wl);
      el.setAttribute('aria-pressed', wl);
      if (wl) { el.classList.remove('bije'); void el.offsetWidth; el.classList.add('bije'); }
      return;
    }
    case 'timer': {
      const t = L.timer;
      if (t?.klucz === el.dataset.k && !t.koniec) L.timer = null;
      else L.timer = { klucz: el.dataset.k, start: Date.now(), cz: Number(el.dataset.cz), koniec: false };
      break;
    }
    case 'zaznacz': {
      const id = el.dataset.id;
      if (L.zaznaczone.has(id)) L.zaznaczone.delete(id);
      else if (L.zaznaczone.size < ileDoWyboru(stan)) L.zaznaczone.add(id);
      L.zachowajPrzewiniecie = true;
      break;
    }
    case 'filtrKat': L.filtrKat = el.dataset.kat || null; break;
    case 'pokazZablokowane': L.pokazZablokowane = !L.pokazZablokowane; L.zachowajPrzewiniecie = true; break;
    case 'losujWybor': {
      const kto = ktoWybiera();
      const pula = KARTY.filter((k) => k.p === stan.poziom && dostepna(stan, k, 1 - kto) && !L.zaznaczone.has(k.id))
        .sort(() => Math.random() - 0.5);
      while (L.zaznaczone.size < ileDoWyboru(stan) && pula.length) L.zaznaczone.add(pula.pop().id);
      break;
    }
    case 'wyslijWybor': {
      const kto = ktoWybiera();
      const ids = [...L.zaznaczone];
      L.zaznaczone = new Set();
      L.filtrKat = null;
      akcja({ typ: 'wybor', kto, ids });
      return;
    }
    case 'taliaPoziom': L.talia.poziom = Number(el.dataset.p); break;
    case 'taliaKat': L.talia.kat = el.dataset.kat || null; break;
    case 'taliaUlub': L.talia.tylkoUlubione = !L.talia.tylkoUlubione; break;
    case 'taliaZabl': L.talia.zablokowane = !L.talia.zablokowane; break;
    case 'taliaDla': L.talia.dla = 1 - L.talia.dla; L.zachowajPrzewiniecie = true; break;
    case 'doMenu':
      L.pokoj?.zamknij();
      L.pokoj = null;
      clearInterval(L.nadajnik);
      if (L.gosc) { localStorage.removeItem(K.gosc); history.replaceState(null, '', location.pathname); }
      L.gosc = false;
      if (stan?.faza === 'koniec') localStorage.removeItem(K.gra);
      stan = null;
      L.ekran = 'menu';
      blokadaEkranu?.release?.();
      break;
    default: return;
  }
  rysuj();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    L.pokoj?.sprawdz();
    if (stan) zbudzEkran();
  }
});

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  L.instalacja = e;
  if (L.ekran === 'instalacja') rysuj();
});

/* ------------------------------------------------------------- uruchomienie */

const zaproszenie = czytajZaproszenie();
if (zaproszenie) {
  localStorage.setItem(K.wiek, '1');
  dolacz(zaproszenie);
} else {
  L.ekran = localStorage.getItem(K.wiek) ? 'menu' : 'start';
  rysuj();
}
requestAnimationFrame(tykaj);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
