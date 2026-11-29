/* ==========================================================================
   Turniej Pana Piąteczki: wejście do aplikacji.

   Routing po hashu, jeden nasłuch na bazę, jeden delegowany listener na
   wszystkie dymki ⓘ. Ekrany są głupie: dostają kontener i kontekst,
   rysują HTML od nowa i podpinają swoje przyciski.
   ========================================================================== */

import * as sezon from './ekran-sezon.js';
import * as baza from './baza.js';
import { $, zapamietajSkupienie, przywrocSkupienie, komunikat, arkusz, zamknijArkusz } from './ui.js';
import { GRACZE } from './dane.js';
import { pokazHaslo } from './ekran-zasady.js';
import * as start from './ekran-start.js';
import * as wieczor from './ekran-wieczor.js';
import * as tabela from './ekran-tabela.js';
import * as elo from './ekran-elo.js';
import * as tytuly from './ekran-tytuly.js';
import * as kalendarz from './ekran-kalendarz.js';
import * as zasady from './ekran-zasady.js';
import * as podsumowanie from './ekran-podsumowanie.js';
import * as sedzia from './ekran-sedzia.js';

const EKRANY = {
  '':          { modul: start,     nazwa: 'Start' },
  'wieczor':   { modul: wieczor,   nazwa: 'Gra' },
  'tabela':    { modul: tabela,    nazwa: 'Tabela' },
  'elo':       { modul: elo,       nazwa: 'Forma' },
  'tytuly':    { modul: tytuly,    nazwa: 'Przydomki' },
  'kalendarz': { modul: kalendarz, nazwa: 'Kalendarz' },
  'zasady':    { modul: zasady,    nazwa: 'Zasady' },
  'podsumowanie': { modul: podsumowanie, nazwa: 'Podsumowanie' },
  'sedzia':    { modul: sedzia,    nazwa: 'Sędzia' },
  'sezon':     { modul: sezon,     nazwa: 'Sezon' },
};

const KLUCZ_JA = 'pp:ja';
/* Osobny ptaszek: „ten telefon świadomie wskazał ksywkę”. Samo `pp:ja` nie
   wystarcza, bo wcześniejsza, pasywna karta na Starcie potrafiła je ustawić
   mimochodem i wtedy pytanie nigdy by nie padło. */
const KLUCZ_JA_OK = 'pp:ja-potwierdzone';
const KLUCZ_PODPOWIEDZ = 'pp:widzialDymki';

let aktualny = '';
let daneWieczorow = [];
let stanLacza = 'laczenie';

const kontekst = () => ({
  wieczory: daneWieczorow,
  wybory: baza.wybory(),
  stan: stanLacza,
  ja: localStorage.getItem(KLUCZ_JA),
  odswiez: () => rysuj(),
  ustawJa: (id) => {
    const teraz = localStorage.getItem(KLUCZ_JA);
    if (teraz === id) localStorage.removeItem(KLUCZ_JA);
    else localStorage.setItem(KLUCZ_JA, id);
    localStorage.setItem(KLUCZ_JA_OK, '1');
    rysuj();
  },
  /* „zmień” ma OTWORZYĆ wybór, a nie skasować ksywkę. Wcześniej czyściło
     `pp:ja`, a karta z wyborem siedzi na dole Startu, więc wyglądało to tak,
     jakby box po prostu zniknął. */
  wybierzJa: () => zapytajKimJestes(),
  przejdzDoWieczoru: (data) => {
    wieczor.ustawDate(data);
    location.hash = '#/wieczor';
  },
  przejdzDoSedziego: (data, nr) => {
    sedzia.ustawMecz(data, nr);
    location.hash = '#/sedzia';
  },
});

/* ------------------------------------------------------------- routing */

function trasa() {
  const [sciezka] = location.hash.replace(/^#\/?/, '').split('?');
  const [glowna, kotwica] = sciezka.split('/');
  return { ekran: glowna in EKRANY ? glowna : '', kotwica };
}

function rysuj() {
  const { ekran, kotwica } = trasa();
  const zmianaEkranu = ekran !== aktualny;
  aktualny = ekran;
  const kontener = $('#tresc');
  const skupienie = zmianaEkranu ? null : zapamietajSkupienie();

  kontener.innerHTML = '';
  const ctx = kontekst();
  ctx.kotwica = kotwica;
  try {
    EKRANY[ekran].modul.render(kontener, ctx);
  } catch (blad) {
    console.error(blad);
    kontener.innerHTML = `<section class="karta"><h2 class="karta-tytul">Coś się posypało</h2>
      <p class="wskazowka">${blad.message}</p></section>`;
  }

  odswiezNawigacje(ekran);
  przywrocSkupienie(skupienie);
  if (zmianaEkranu) {
    if (ekran === 'zasady' && kotwica) {
      document.getElementById(`zasady-${kotwica}`)?.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo({ top: 0 });
    }
  }
}

function odswiezNawigacje(ekran) {
  document.querySelectorAll('.dol a').forEach((a) => {
    const cel = a.getAttribute('href').replace(/^#\/?/, '').split('/')[0];
    a.classList.toggle('aktywny', cel === ekran);
    a.setAttribute('aria-current', cel === ekran ? 'page' : 'false');
  });
}

/* ---------------------------------------------------------------- łącze */

function odswiezLacze() {
  const el = $('#stan-lacza');
  if (!el) return;
  const opisy = {
    laczenie: ['…', 'Łączę się z bazą wyników'],
    online:   ['●', 'Na żywo, wszyscy widzą to samo'],
    lokalnie: ['●', 'Tryb lokalny, wyniki wyślą się, gdy wróci sieć'],
  };
  const [znak, tytul] = opisy[stanLacza] ?? opisy.laczenie;
  el.textContent = znak;
  el.title = tytul;
  el.setAttribute('aria-label', tytul);
  el.className = `lacze lacze-${stanLacza}`;
}

/* ------------------------------------------------------------- podpięcia */

// Jeden listener na wszystkie dymki ⓘ w całej aplikacji.
document.addEventListener('click', (e) => {
  const dymek = e.target.closest('[data-pomoc]');
  if (dymek) {
    e.preventDefault();
    e.stopPropagation();
    pokazHaslo(dymek.dataset.pomoc);
    return;
  }
  const link = e.target.closest('.arkusz a[href^="#/"]');
  if (link) zamknijArkusz();
});

// Enter/spacja na wierszu tabeli (rola button, ale to <li>).
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][tabindex]')) {
    e.preventDefault();
    e.target.click();
  }
});

$('#przelacz-motyw')?.addEventListener('click', () => {
  const jasny = document.documentElement.dataset.motyw === 'jasny';
  document.documentElement.dataset.motyw = jasny ? 'ciemny' : 'jasny';
  localStorage.setItem('pp:motyw', document.documentElement.dataset.motyw);
});

window.addEventListener('hashchange', () => { zamknijArkusz(); rysuj(); });

baza.nasluchuj((wieczory, stan) => {
  daneWieczorow = wieczory;
  stanLacza = stan;
  odswiezLacze();
  rysuj();
});

/* Kim jesteś: dopóki nikt nie wybrał ksywki, appka nie wie, czyje miejsce
   pokazać. Pytamy przy każdym starcie, aż ktoś wybierze, potem już nigdy.
   Wybór siedzi w localStorage, więc każdy telefon ma swój. */
function zapytajKimJestes() {
  const teraz = localStorage.getItem(KLUCZ_JA);
  const { el } = arkusz({
    tytul: 'Kim jesteś?',
    tresc: `<p>Wybierz swoją ksywkę. Zobaczysz wtedy swoje miejsce w tabeli,
      osobno w deblu i w singlu, a Twój wiersz będzie podświetlony.
      Wyniki i tak może wpisywać każdy.</p>
      <div class="chipy chipy-ja">
        ${GRACZE.map((g) => `<button class="chip chip-duzy chip-gracz ${g.id === teraz ? 'wybrany' : ''}"
          type="button" data-wybor-ja="${g.id}">${g.imie}</button>`).join('')}
      </div>`,
  });
  const pozniej = el.querySelector('[data-zamknij]');
  if (pozniej) { pozniej.textContent = 'Później'; pozniej.className = 'btn btn-obrys'; }
  el.querySelectorAll('[data-wybor-ja]').forEach((b) => b.addEventListener('click', () => {
    const wybrany = GRACZE.find((g) => g.id === b.dataset.wyborJa);
    localStorage.setItem(KLUCZ_JA, b.dataset.wyborJa);
    localStorage.setItem(KLUCZ_JA_OK, '1');
    zamknijArkusz();
    komunikat(`Cześć ${wybrany?.imie ?? ''}. Twoje miejsce masz na Starcie.`);
    rysuj();
  }));
}

/* Jedna zaczepka na start, nie dwie naraz: najpierw ksywka, bo bez niej
   pół ekranu startowego jest bezimienne. Podpowiedź o ⓘ czeka na później. */
if (!localStorage.getItem(KLUCZ_JA) || !localStorage.getItem(KLUCZ_JA_OK)) {
  setTimeout(zapytajKimJestes, 900);
} else if (!localStorage.getItem(KLUCZ_PODPOWIEDZ)) {
  setTimeout(() => {
    komunikat('Widzisz ⓘ przy nagłówku? Dotknij, a wytłumaczy, co jest na ekranie.');
    localStorage.setItem(KLUCZ_PODPOWIEDZ, '1');
  }, 1200);
}

/* Aktualizacje. Na telefonie apka potrafi wisieć w tle całymi dniami i po
   powrocie NIE ładuje się od nowa, więc nowa wersja nie wchodziła, dopóki ktoś
   nie zabił apki (zgłoszone 2026-11-29: dalej „Tytuły” po wdrożeniu „Przydomków”).
   Teraz przy każdym powrocie do apki pytamy o nowy service worker, a gdy nowy
   przejmie stronę, przeładowujemy ją sami, chyba że ktoś właśnie coś wpisuje
   albo ma otwarty arkusz: wtedy przeładowanie czeka na wyjście z apki. */
if ('serviceWorker' in navigator) {
  const bylKontroler = Boolean(navigator.serviceWorker.controller);
  let czeka = false;
  const zajety = () => document.querySelector('.arkusz-tlo')
    || document.activeElement?.matches?.('input, select, textarea');
  const przeladuj = () => {
    if (!document.hidden && zajety()) { czeka = true; return; }
    location.reload();
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (bylKontroler) przeladuj(); });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((rej) => {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && czeka) location.reload();
        else if (!document.hidden) rej.update().catch(() => {});
      });
    }).catch(() => {});
  });
}
