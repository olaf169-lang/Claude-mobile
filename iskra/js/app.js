/* ==========================================================================
   Iskra: ekrany, dotyk, animacje.
   --------------------------------------------------------------------------
   Ekran rysuje się w całości z dwóch rzeczy: stanu gry (wspólnego) i stanu
   tego telefonu (który ekran, kim jestem, czy sekret już odsłonięty).
   ========================================================================== */

import {
  POZIOMY, TYPY, ZABAWKI, GRANICE, NAGRODY, KARTY, odmien,
} from './karty.js';
import { nowyStan, wykonaj, czyMoznaOdbic, tytuly, KOSZT_ODBICIA } from './gra.js';
import {
  Pokoj, losowyPokoj, losowyKlucz, adresDolaczenia, czytajZaproszenie,
} from './siec.js';
import { kodQr } from './qr.js';

const app = document.getElementById('app');
const efekty = document.getElementById('efekty');

const K_WIEK = 'iskra:18';
const K_USTAWIENIA = 'iskra:ustawienia';
const K_GRA = 'iskra:gra';
const K_GOSC = 'iskra:gosc';

const czytaj = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const zapisz = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ------------------------------------------------------------- stan telefonu */

const domyslneUstawienia = () => ({
  imiona: ['On', 'Ona'],
  zabawki: ['jajko', 'pierscien', 'wibrator', 'dildo', 'kajdanki', 'pejcz'],
  granice: Object.fromEntries(GRANICE.map((g) => [g.id, g.domyslnie])),
  tempo: 'srednio',
  tryb: 'jeden',
  telefonHosta: 0,
});

const lokalnie = {
  ekran: 'start',          // start, menu, ustawienia, gra, gosc
  ustawienia: { ...domyslneUstawienia(), ...(czytaj(K_USTAWIENIA) || {}) },
  rola: null,              // który gracz trzyma ten telefon, null gdy jeden telefon
  gosc: false,             // ten telefon dołączył z kodu QR
  pokoj: null,
  lacze: 'ok',
  sekretOdkryty: null,
  graniceGoscia: Object.fromEntries(GRANICE.map((g) => [g.id, g.domyslnie])),
  graniceWyslane: false,
  timer: null,             // { klucz, start, cz, koniec }
};

let stan = null;
let poprzedni = null;
let ostatnieZdarzenie = 0;
const wykonaneAkcje = new Set();

/* ------------------------------------------------------------- akcje gry */

function akcja(a) {
  if (lokalnie.gosc) {
    const id = Math.random().toString(36).slice(2);
    const wyslij = () => lokalnie.pokoj?.nadaj({ t: 'akcja', a, id });
    wyslij();
    setTimeout(wyslij, 400);
    setTimeout(wyslij, 1200);
    return;
  }
  zastosuj(wykonaj(stan, a));
}

function zastosuj(nowy) {
  if (nowy === stan) return;
  poprzedni = stan;
  stan = nowy;
  zapisz(K_GRA, { stan, pokoj: lokalnie.pokojDane || null, rola: lokalnie.rola });
  rozglos();
  rysuj();
}

function rozglos() {
  if (!lokalnie.gosc && lokalnie.pokoj) lokalnie.pokoj.nadaj({ t: 'stan', stan });
}

/* ------------------------------------------------------------- kto co może */

const dwa = () => stan?.tryb === 'dwa';
const mojaKolej = () => !dwa() || lokalnie.rola === stan.aktor;
const mojaOcena = () => !dwa() || lokalnie.rola !== stan.aktor;
const imie = (i) => esc(stan.gracze[i].imie);
const rodzaj = (i, m, z) => (i === 0 ? m : z);

/* ------------------------------------------------------------- rysowanie */

function rysuj() {
  document.body.dataset.poziom = lokalnie.ekran === 'gra' || lokalnie.ekran === 'gosc' ? (stan?.poziom ?? 0) : 0;
  const ekrany = { start: ekranStart, menu: ekranMenu, ustawienia: ekranUstawienia, gra: ekranGry, gosc: ekranGry };
  app.innerHTML = ekrany[lokalnie.ekran]();
  po();
}

/** Rzeczy, które trzeba zrobić już na żywym DOM-ie. */
function po() {
  const miejsceQr = app.querySelector('[data-qr]');
  if (miejsceQr) miejsceQr.append(kodQr(miejsceQr.dataset.qr));
  if (stan && stan.zdarzenie.n !== ostatnieZdarzenie) {
    const pierwszy = ostatnieZdarzenie === 0 && !poprzedni;
    ostatnieZdarzenie = stan.zdarzenie.n;
    if (!pierwszy) pokazZdarzenie(stan.zdarzenie);
  }
  // Animacje wejścia grają raz: kolejne przerysowanie (np. start licznika)
  // nie ma już od nowa obracać karty.
  poprzedni = stan;
}

/* --- start: bramka 18+ --- */

function ekranStart() {
  return `
  <section class="ekran srodek">
    <div class="logo wjazd">
      <span class="logo-plomien">❤️‍🔥</span>
      <h1>Iskra</h1>
      <p class="podtytul">gra dla dwojga, która rozkręca się poziom po poziomie</p>
    </div>
    <div class="karta-info wjazd opozn-1">
      <p><strong>Tylko dla dorosłych.</strong> Ta gra zawiera treści erotyczne i jest przeznaczona dla par, które grają razem i z pełną zgodą.</p>
      <p>Zasada najważniejsza: każde z was w każdej chwili może zatrzymać grę przyciskiem <span class="znaczek">⏸</span> i pominąć kartę. Bez tłumaczenia się.</p>
    </div>
    <button class="przycisk glowny wjazd opozn-2" data-a="wiek">Mamy 18+ i gramy razem</button>
  </section>`;
}

/* --- menu --- */

function ekranMenu() {
  const zapis = czytaj(K_GRA);
  const moznaWrocic = zapis?.stan && zapis.stan.faza !== 'koniec' && zapis.stan.faza !== 'lobby';
  return `
  <section class="ekran srodek">
    <div class="logo maly wjazd">
      <span class="logo-plomien">❤️‍🔥</span>
      <h1>Iskra</h1>
    </div>
    <div class="poziomy-podglad wjazd opozn-1">
      ${POZIOMY.slice(1).map((p) => `<div class="pp" style="--i:${p.nr}"><span>${p.ikona}</span><small>${p.nazwa}</small></div>`).join('')}
    </div>
    <div class="menu-przyciski">
      ${moznaWrocic ? `<button class="przycisk glowny wjazd opozn-2" data-a="wznow">Wracamy do gry · poziom ${zapis.stan.poziom}</button>` : ''}
      <button class="przycisk ${moznaWrocic ? '' : 'glowny'} wjazd opozn-2" data-a="nowa">Nowy wieczór</button>
      <button class="przycisk cichy wjazd opozn-3" data-a="jak">Jak grać?</button>
    </div>
    <div class="jak ukryte" id="jak">
      <h3>Jak to działa</h3>
      <ul>
        <li><b>Sześć poziomów</b>, od rozmowy i flirtu do finału. Zabawki wchodzą dopiero, gdy robi się gorąco.</li>
        <li><b>Na zmianę</b> ciągniecie karty. Zadanie zrobione? Partner ocenia je płomykami 🔥.</li>
        <li><b>Wymiana</b>: raz na poziom możesz wziąć inną kartę za darmo.</li>
        <li><b>Odbicie</b>: raz na poziom oddajesz kartę partnerowi, ale tracisz ${KOSZT_ODBICIA} pkt.</li>
        <li><b>Seria</b>: trzy zadania z rzędu bez wymiany dają premię.</li>
        <li><b>Pojedynki i kości</b> wypadają co kilka tur. Kto wygra pojedynek, zgarnia punkty.</li>
        <li><b>Zwycięzca poziomu</b> wybiera nagrodę: masaż, życzenie, władzę nad pilotem...</li>
        <li><b>Dwa telefony</b>: każde ustawia swoje granice u siebie, a sekretne karty widzi tylko ta osoba, do której należą.</li>
        <li><b>⏸ Pauza</b> działa zawsze. Pominięcie karty nic nie kosztuje.</li>
      </ul>
    </div>
  </section>`;
}

/* --- ustawienia --- */

function ekranUstawienia() {
  const u = lokalnie.ustawienia;
  const seg = (nazwa, opcje, wartosc) => `
    <div class="segment" role="radiogroup">
      ${opcje.map(([v, t]) => `<button role="radio" aria-checked="${v === wartosc}" class="${v === wartosc ? 'wl' : ''}" data-a="ustaw" data-pole="${nazwa}" data-v="${v}">${t}</button>`).join('')}
    </div>`;
  return `
  <section class="ekran ustawienia">
    <header class="naglowek-proste">
      <button class="wstecz" data-a="menu" aria-label="Wróć">←</button>
      <h2>Przygotujmy wieczór</h2>
    </header>

    <div class="blok wjazd">
      <h3>Wy</h3>
      <div class="imiona">
        <label><span>💙 On</span><input maxlength="14" data-imie="0" value="${esc(u.imiona[0])}"></label>
        <label><span>💗 Ona</span><input maxlength="14" data-imie="1" value="${esc(u.imiona[1])}"></label>
      </div>
    </div>

    <div class="blok wjazd opozn-1">
      <h3>Ile telefonów?</h3>
      ${seg('tryb', [['jeden', '📱 Jeden, podajemy'], ['dwa', '📱📱 Dwa, kod QR']], u.tryb)}
      ${u.tryb === 'dwa' ? `
        <p class="pomoc">Ten telefon należy do:</p>
        ${seg('telefonHosta', [[0, esc(u.imiona[0])], [1, esc(u.imiona[1])]], u.telefonHosta)}
        <p class="pomoc">Drugie z was zeskanuje kod QR i ustawi swoje granice u siebie. Sekretne karty pokażą się tylko na telefonie właściciela.</p>` : ''}
    </div>

    <div class="blok wjazd opozn-2">
      <h3>Co macie pod ręką?</h3>
      <p class="pomoc">Karty z zabawkami, których nie zaznaczycie, nie pojawią się w grze.</p>
      <div class="kafle">
        ${ZABAWKI.map((z) => `<button class="kafel ${u.zabawki.includes(z.id) ? 'wl' : ''}" data-a="zabawka" data-id="${z.id}" aria-pressed="${u.zabawki.includes(z.id)}"><span>${z.ikona}</span>${z.nazwa}</button>`).join('')}
      </div>
    </div>

    <div class="blok wjazd opozn-3">
      <h3>${u.tryb === 'dwa' ? 'Twoje granice' : 'Wasze granice'}</h3>
      <p class="pomoc">${u.tryb === 'dwa' ? 'Partner ustawi swoje na drugim telefonie. Wystarczy, że jedno z was wyłączy temat, i nikt się nie dowie, kto to zrobił.' : 'Wyłączone tematy nie pojawią się w ogóle.'}</p>
      ${przelacznikiGranic(u.granice, 'granica')}
    </div>

    <div class="blok wjazd opozn-4">
      <h3>Jak długi wieczór?</h3>
      ${seg('tempo', [['krotko', '⚡ Szybki'], ['srednio', '🌙 Zwykły'], ['dlugo', '🕯️ Długi']], u.tempo)}
      <p class="pomoc">${{ krotko: '6', srednio: '8', dlugo: '10' }[u.tempo]} kart na każdy z sześciu poziomów.</p>
    </div>

    <button class="przycisk glowny szeroki" data-a="utworz">${u.tryb === 'dwa' ? 'Dalej: połącz telefony' : 'Zaczynamy ❤️'}</button>
  </section>`;
}

function przelacznikiGranic(granice, akcjaNazwa) {
  return `<div class="granice">${GRANICE.map((g) => `
    <button class="granica ${granice[g.id] ? 'wl' : ''}" data-a="${akcjaNazwa}" data-id="${g.id}" aria-pressed="${granice[g.id]}">
      <span class="g-ikona">${g.ikona}</span><span class="g-nazwa">${g.nazwa}</span><span class="suwak"></span>
    </button>`).join('')}</div>`;
}

/* --- gra --- */

function ekranGry() {
  if (!stan) {
    return `<section class="ekran srodek"><div class="ladowanie"><span>❤️</span><p>${lokalnie.lacze === 'zerwane' ? 'Nie mogę się połączyć. Próbuję dalej...' : 'Łączę z drugim telefonem...'}</p></div></section>`;
  }
  const tresc = {
    lobby: lokalnie.gosc ? ekranGoscLobby : ekranLobby,
    intro: ekranIntro,
    karta: ekranKarty,
    odkryta: ekranKarty,
    ocena: ekranKarty,
    poziom: ekranPoziomu,
    koniec: ekranKonca,
  }[stan.faza]();
  return `
    ${stan.faza !== 'lobby' ? pasekGory() : ''}
    <section class="ekran gra faza-${stan.faza}">${tresc}</section>
    ${stan.pauza ? ekranPauzy() : ''}`;
}

function pasekGory() {
  const p = POZIOMY[stan.poziom];
  const postep = stan.faza === 'poziom' || stan.faza === 'koniec' ? 1 : stan.tura / stan.tempo;
  const kropki = POZIOMY.slice(1).map((x) => `<i class="${x.nr < stan.poziom ? 'za' : x.nr === stan.poziom ? 'teraz' : ''}"></i>`).join('');
  const gracz = (i) => `
    <div class="gracz g${i} ${stan.aktor === i && ['karta', 'odkryta', 'ocena'].includes(stan.faza) ? 'aktywny' : ''}" data-gracz="${i}">
      <span class="g-imie">${imie(i)}${lokalnie.rola === i ? ' <small>(ty)</small>' : ''}</span>
      <span class="g-pkt">${stan.gracze[i].pkt}</span>
      <span class="g-zetony" title="wymiany i odbicie">${'🔄'.repeat(stan.wymiany[i])}${stan.odbicieDostepne[i] ? '↩️' : ''}${stan.seria[i] ? ` <b class="seria-licznik">${'•'.repeat(stan.seria[i])}</b>` : ''}</span>
    </div>`;
  return `
  <header class="pasek">
    <div class="pasek-gora">
      ${gracz(0)}
      <div class="poziom-chip"><span>${p.ikona}</span><b>${p.nazwa}</b><div class="kropki">${kropki}</div></div>
      ${gracz(1)}
    </div>
    <div class="zar" style="--p:${postep}"><div class="zar-wypelnienie"><span class="zar-glowa">🔥</span></div></div>
    <button class="pauza-btn" data-a="pauza" aria-label="Pauza">⏸</button>
    ${dwa() ? `<span class="lacze lacze-${lokalnie.lacze}" title="połączenie"></span>` : ''}
  </header>`;
}

function ekranLobby() {
  const adres = adresDolaczenia(lokalnie.pokojDane);
  const partner = 1 - stan.telefonHosta;
  const g = stan.gosc;
  return `
  <section class="ekran srodek lobby">
    <h2 class="wjazd">Połączcie telefony</h2>
    <p class="pomoc wjazd">${imie(partner)}, zeskanuj ten kod aparatem w telefonie.</p>
    <div class="qr wjazd opozn-1" data-qr="${esc(adres)}"></div>
    <button class="przycisk cichy maly" data-a="kopiuj" data-tekst="${esc(adres)}">Skopiuj link</button>
    <ul class="status-gosc">
      <li class="${lokalnie.lacze === 'ok' ? 'ok' : ''}">Pokój otwarty</li>
      <li class="${g.polaczony ? 'ok' : ''}">${imie(partner)} dołącza</li>
      <li class="${g.gotowy ? 'ok' : ''}">${imie(partner)} ustawia swoje granice</li>
    </ul>
    <button class="przycisk glowny szeroki" data-a="g:start" ${g.gotowy ? '' : 'disabled'}>${g.gotowy ? 'Zaczynamy ❤️' : 'Czekam na drugi telefon...'}</button>
    <button class="przycisk cichy maly" data-a="jednymTelefonem">Jednak gramy na jednym telefonie</button>
  </section>`;
}

function ekranGoscLobby() {
  const ja = lokalnie.rola;
  if (lokalnie.graniceWyslane) {
    return `
    <section class="ekran srodek">
      <div class="ladowanie"><span>💞</span><p>Gotowe, ${imie(ja)}. Czekamy, aż ${imie(1 - ja)} zacznie grę.</p></div>
    </section>`;
  }
  return `
  <section class="ekran ustawienia">
    <h2 class="wjazd">Cześć, ${imie(ja)} ${rodzaj(ja, '💙', '💗')}</h2>
    <p class="pomoc wjazd">${imie(1 - ja)} zaprasza Cię na wieczór. Zanim zaczniecie, ustaw swoje granice. Partner nie zobaczy, co wyłączysz, zobaczy tylko, że karta nie wypadła.</p>
    <div class="blok wjazd opozn-1">${przelacznikiGranic(lokalnie.graniceGoscia, 'granicaGoscia')}</div>
    <button class="przycisk glowny szeroki wjazd opozn-2" data-a="wyslijGranice">Gotowa, gotowy, gramy</button>
  </section>`;
}

function ekranIntro() {
  const p = POZIOMY[stan.poziom];
  const n = stan.ostatniaNagroda;
  const nagroda = n && NAGRODY.find((x) => x.id === n.id);
  return `
  <div class="intro">
    <div class="intro-nr">Poziom ${p.nr} z 6</div>
    <div class="intro-ikona">${p.ikona}</div>
    <h2 class="intro-nazwa">${p.nazwa}</h2>
    <p class="intro-opis">${p.opis}</p>
    ${nagroda ? `<div class="przypomnienie"><b>Nagroda ${imie(n.kto)}:</b> ${odmien(nagroda.tx, n.kto)}</div>` : ''}
    <p class="pomoc">Zaczyna: <b>${imie(stan.zaczyna)}</b></p>
    <button class="przycisk glowny szeroki" data-a="g:zaczynamy">${stan.poziom === 1 ? 'Zaczynamy' : 'Wchodzimy wyżej'}</button>
  </div>`;
}

function opisKarty(k) {
  if (k.t === 'kos') {
    return `<div class="kosci"><div class="kostka k1"><span>${esc(k.akcja)}</span></div><div class="kostka k2"><span>${esc(odmien(k.miejsce, stan.aktor))}</span></div></div>
            <p class="tekst-karty maly">Przez ${k.cz} sekund. Partner leży spokojnie i się nie rusza.</p>`;
  }
  return `<p class="tekst-karty">${esc(odmien(k.tx, stan.aktor))}</p>`;
}

function ekranKarty() {
  const k = stan.karta;
  const typ = TYPY[k.t];
  const a = stan.aktor;
  const klucz = `${stan.poziom}-${stan.tura}-${k.id}-${a}`;
  const nowa = !poprzedni || !poprzedni.karta || `${poprzedni.poziom}-${poprzedni.tura}-${poprzedni.karta.id}-${poprzedni.aktor}` !== klucz;
  const swiezoOdkryta = poprzedni?.faza === 'karta' && stan.faza === 'odkryta' && !nowa;

  const zakryty = k.t === 'sek' && (dwa() ? lokalnie.rola !== a : lokalnie.sekretOdkryty !== klucz);
  const kto = k.t === 'raz' || k.t === 'poj' ? `${imie(0)} i ${imie(1)}` : imie(a);
  let srodek;
  let akcje = '';

  if (stan.faza === 'karta') {
    srodek = `
      <div class="karta tyl ${nowa ? 'rozdanie' : ''}">
        <div class="tyl-wzor"><span>${POZIOMY[stan.poziom].ikona}</span></div>
        <p class="tyl-dla">karta dla</p>
        <p class="tyl-imie">${imie(a)}</p>
      </div>`;
    akcje = mojaKolej()
      ? `<button class="przycisk glowny szeroki" data-a="g:odkryj">${k.t === 'kos' ? 'Rzuć kośćmi 🎲' : 'Odkryj kartę'}</button>`
      : `<p class="czekam">${imie(a)} odkrywa kartę...</p>`;
  } else {
    const tlo = `karta przod typ-${k.t} ${swiezoOdkryta ? 'obrot' : nowa ? 'rozdanie' : ''}`;
    if (zakryty) {
      srodek = `
        <div class="${tlo}">
          <div class="typ"><span>${typ.ikona}</span>${typ.nazwa}</div>
          <p class="dla">${imie(a)}</p>
          <div class="sekret-zaslona">
            <span>🤫</span>
            ${dwa() ? `<p>${imie(a)} ma sekretne zadanie. Tylko ${rodzaj(a, 'on', 'ona')} wie, co się stanie.</p>`
              : `<p>Sekret dla ${imie(a)}. ${imie(1 - a)}, nie podglądaj!</p><button class="przycisk maly" data-a="odslon" data-k="${klucz}">Pokaż sekret</button>`}
          </div>
        </div>`;
    } else {
      srodek = `
        <div class="${tlo}">
          <div class="typ"><span>${typ.ikona}</span>${typ.nazwa}${k.z ? `<span class="zab-ikony">${k.z.map((z) => ZABAWKI.find((x) => x.id === z)?.ikona).join('')}</span>` : ''}</div>
          <p class="dla">${kto}</p>
          ${opisKarty(k)}
          ${k.cz ? licznik(klucz, k.cz) : ''}
        </div>`;
    }

    if (stan.faza === 'odkryta') {
      if (k.t === 'poj') {
        akcje = `<button class="przycisk glowny szeroki" data-a="g:zrobione">Rozstrzygnięte ⚔️</button>`;
      } else if (mojaKolej()) {
        const mozeWymienic = stan.wymiany[a] > 0;
        const mozeOdbic = czyMoznaOdbic(stan);
        akcje = `
          <button class="przycisk glowny szeroki" data-a="g:zrobione">Zrobione ❤️</button>
          <div class="rzad">
            <button class="przycisk boczny" data-a="g:wymiana" ${mozeWymienic ? '' : 'disabled'}>🔄 Wymień <small>${mozeWymienic ? `zostało ${stan.wymiany[a]}` : 'już nie'}</small></button>
            <button class="przycisk boczny" data-a="g:odbij" ${mozeOdbic ? '' : 'disabled'}>↩️ Odbij <small>${mozeOdbic ? `−${KOSZT_ODBICIA} pkt` : 'nie tę'}</small></button>
          </div>`;
      } else {
        akcje = `<p class="czekam">${imie(a)} działa. Ty się relaksuj 😏</p>`;
      }
    } else if (stan.faza === 'ocena') {
      if (k.t === 'poj') {
        akcje = `
          <p class="pytanie-oceny">Kto wygrał pojedynek?</p>
          <div class="rzad">
            <button class="przycisk wybor g0" data-a="g:wygral" data-kto="0">${imie(0)}</button>
            <button class="przycisk wybor g1" data-a="g:wygral" data-kto="1">${imie(1)}</button>
          </div>
          <button class="przycisk cichy maly" data-a="g:wygral" data-kto="">Remis</button>`;
      } else if (mojaOcena()) {
        akcje = `
          <p class="pytanie-oceny">${imie(1 - a)}, jak było?</p>
          <div class="plomienie">
            <button data-a="g:ocena" data-n="1"><span>🔥</span>Miło</button>
            <button data-a="g:ocena" data-n="2"><span>🔥🔥</span>Gorąco</button>
            <button data-a="g:ocena" data-n="3"><span>🔥🔥🔥</span>Ogień!</button>
          </div>`;
      } else {
        akcje = `<p class="czekam">${imie(1 - a)} wystawia ocenę... 🔥</p>`;
      }
    }
  }

  const ileDoKonca = stan.tempo - stan.tura;
  return `
    <div class="stol">${srodek}</div>
    <div class="akcje">${akcje}</div>
    <p class="licznik-kart">${ileDoKonca === 1 ? 'Ostatnia karta poziomu' : `Do następnego poziomu: ${ileDoKonca} kart`}</p>`;
}

function licznik(klucz, cz) {
  const t = lokalnie.timer?.klucz === klucz ? lokalnie.timer : null;
  const obwod = 2 * Math.PI * 26;
  return `
    <button class="timer ${t ? (t.koniec ? 'koniec' : 'leci') : ''}" data-a="timer" data-k="${klucz}" data-cz="${cz}">
      <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" class="tor"/><circle cx="30" cy="30" r="26" class="wsk" style="stroke-dasharray:${obwod};stroke-dashoffset:${t ? obwod * Math.min(1, (Date.now() - t.start) / (cz * 1000)) : 0}" data-obwod="${obwod}"/></svg>
      <span class="timer-cyfry">${t ? (t.koniec ? 'Czas!' : Math.ceil(cz - (Date.now() - t.start) / 1000)) : `${cz}s`}</span>
      <small>${t ? (t.koniec ? '' : 'dotknij, by zatrzymać') : 'start'}</small>
    </button>`;
}

function ekranPoziomu() {
  const { kto, remis, opcje } = stan.nagrody;
  const [a, b] = stan.poziomPkt;
  const mojeDoWyboru = !dwa() || lokalnie.rola === kto;
  return `
  <div class="podsumowanie">
    <div class="korona">👑</div>
    <h2>${remis ? 'Remis!' : `${imie(kto)} wygrywa poziom`}</h2>
    <p class="pomoc">${remis ? `Nagrodę bierze ${imie(kto)}, bo goni w ogólnym wyniku.` : `${POZIOMY[stan.poziom].nazwa} zaliczony.`}</p>
    <div class="wynik-poziomu">
      <div class="g0"><b>${a}</b><span>${imie(0)}</span></div>
      <div class="g1"><b>${b}</b><span>${imie(1)}</span></div>
    </div>
    <h3>${mojeDoWyboru ? `${imie(kto)}, wybierz nagrodę` : `${imie(kto)} wybiera nagrodę...`}</h3>
    <div class="nagrody">
      ${opcje.map((id, i) => {
        const n = NAGRODY.find((x) => x.id === id);
        return `<button class="nagroda" style="--i:${i}" data-a="g:nagroda" data-id="${id}" ${mojeDoWyboru ? '' : 'disabled'}>${odmien(n.tx, kto)}</button>`;
      }).join('')}
    </div>
  </div>`;
}

function ekranKonca() {
  const t = tytuly(stan);
  const [on, ona] = stan.gracze;
  const zw = on.pkt === ona.pkt ? null : on.pkt > ona.pkt ? 0 : 1;
  const hity = stan.hity.slice(-4).map((h) => {
    const karta = KARTY.find((x) => x.id === h.id);
    return karta ? `<li><b>${imie(h.aktor)}:</b> ${esc(odmien(karta.tx, h.aktor))}</li>` : '';
  }).join('');
  const zyczenia = stan.zyczenia.map((n, i) => (n ? `${imie(i)} ma ${n} ${n === 1 ? 'życzenie' : 'życzenia'} do spełnienia. Teraz jest na to czas.` : '')).filter(Boolean);
  return `
  <div class="koniec">
    <div class="karta przod typ-raz rozdanie final">
      <div class="typ"><span>❤️‍🔥</span>Finał</div>
      <p class="tekst-karty">${esc(stan.karta.tx)}</p>
    </div>
    ${zyczenia.length ? `<div class="przypomnienie">${zyczenia.join('<br>')}</div>` : ''}
    <div class="podium">
      ${[0, 1].map((i) => `
        <div class="miejsce g${i} ${zw === i ? 'zwyciezca' : ''}">
          ${zw === i ? '<span class="korona-mala">👑</span>' : ''}
          <b>${stan.gracze[i].pkt}</b>
          <span class="m-imie">${imie(i)}</span>
          <span class="tytul">${t[i]}</span>
          <small>🔥 ${stan.gracze[i].plomienie} · ⚔️ ${stan.gracze[i].pojedynki} · 🔄 ${stan.gracze[i].wymianyUzyte}</small>
        </div>`).join('')}
    </div>
    ${hity ? `<div class="hity"><h3>Hity wieczoru 🔥🔥🔥</h3><ul>${hity}</ul></div>` : ''}
    <button class="przycisk cichy" data-a="doMenu">Zamknij grę</button>
  </div>`;
}

function ekranPauzy() {
  return `
  <div class="pauza">
    <div class="pauza-okno">
      <span class="pauza-serce">🫶</span>
      <h2>Chwila przerwy</h2>
      <p>Przytulcie się, napijcie wody. Wszystko w porządku? Każde z was może pominąć kartę albo zwolnić tempo, bez tłumaczenia.</p>
      <button class="przycisk glowny szeroki" data-a="g:pauzaOff">Gramy dalej</button>
      ${stan.karta && ['karta', 'odkryta'].includes(stan.faza) ? '<button class="przycisk szeroki" data-a="g:pomin">Pomiń tę kartę (bez kary)</button>' : ''}
      ${stan.poziom > 1 ? '<button class="przycisk szeroki" data-a="g:nizej">Zwolnijmy: poziom niżej</button>' : ''}
      <button class="przycisk cichy" data-a="doMenu">Kończymy na dziś</button>
    </div>
  </div>`;
}

/* ------------------------------------------------------------- efekty */

function wybuch(emoji, ile = 18, x = innerWidth / 2, y = innerHeight / 2) {
  for (let i = 0; i < ile; i += 1) {
    const s = document.createElement('span');
    s.className = 'czastka';
    s.textContent = Array.isArray(emoji) ? emoji[i % emoji.length] : emoji;
    const kat = Math.random() * Math.PI * 2;
    const dal = 80 + Math.random() * 160;
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.setProperty('--dx', `${Math.cos(kat) * dal}px`);
    s.style.setProperty('--dy', `${Math.sin(kat) * dal - 60}px`);
    s.style.setProperty('--r', `${Math.random() * 120 - 60}deg`);
    s.style.fontSize = `${18 + Math.random() * 18}px`;
    efekty.append(s);
    setTimeout(() => s.remove(), 1400);
  }
}

function baner(tekst, klasa = '') {
  const b = document.createElement('div');
  b.className = `baner ${klasa}`;
  b.innerHTML = tekst;
  efekty.append(b);
  setTimeout(() => b.remove(), 2200);
}

function plywajacePunkty(kto, pkt) {
  const el = app.querySelector(`[data-gracz="${kto}"] .g-pkt`);
  if (!el) return;
  const r = el.getBoundingClientRect();
  const s = document.createElement('span');
  s.className = 'plus';
  s.textContent = `+${pkt}`;
  s.style.left = `${r.left + r.width / 2}px`;
  s.style.top = `${r.top + r.height}px`;
  efekty.append(s);
  el.classList.add('puls');
  setTimeout(() => s.remove(), 1300);
}

function pokazZdarzenie(z) {
  const im = (i) => (i === null ? '' : esc(stan.gracze[i].imie));
  switch (z.typ) {
    case 'punkty': plywajacePunkty(z.kto, z.pkt); wybuch(['❤️', '💕'], 8); break;
    case 'ogien': plywajacePunkty(z.kto, z.pkt); wybuch(['🔥', '❤️‍🔥', '✨'], 24); dzwiek('ding'); break;
    case 'seria': plywajacePunkty(z.kto, z.pkt); baner(`<b>SERIA!</b><span>${im(z.kto)} +${z.pkt} premii</span>`, 'seria'); wybuch(['⚡', '🔥', '💥'], 22); dzwiek('fanfara'); break;
    case 'pojedynek': plywajacePunkty(z.kto, z.pkt); baner(`<b>⚔️ ${im(z.kto)}</b><span>wygrywa pojedynek!</span>`); wybuch(['⚔️', '🏆', '✨'], 16); dzwiek('fanfara'); break;
    case 'remis': baner('<b>Remis</b><span>punkty po połowie</span>'); break;
    case 'odbicie': baner(`<b>↩️ Odbite!</b><span>${im(z.kto)} oddaje kartę i płaci ${z.pkt} pkt</span>`, 'odbicie'); dzwiek('swish'); break;
    case 'wymiana': baner('<b>🔄 Wymiana</b><span>nowa karta w drodze</span>', 'maly'); dzwiek('swish'); break;
    case 'poziom': wybuch(['👑', '✨', '💛'], 24); dzwiek('fanfara'); break;
    case 'awans': wybuch(['❤️', '💋', '🔥', '✨'], 34); dzwiek('awans'); break;
    case 'koniec': wybuch(['❤️‍🔥', '💞', '✨', '🥂'], 44); dzwiek('awans'); break;
    default: break;
  }
  if (navigator.vibrate && ['seria', 'awans', 'pojedynek', 'koniec'].includes(z.typ)) navigator.vibrate([40, 60, 40]);
}

let audio;
function dzwiek(rodzajDzwieku) {
  try {
    audio ||= new AudioContext();
    const nuty = {
      ding: [880, 1320], swish: [520, 340], fanfara: [523, 659, 784, 1047],
      awans: [392, 523, 659, 784, 1047], koniec: [784, 659, 784, 1047],
    }[rodzajDzwieku] || [660];
    nuty.forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t = audio.currentTime + i * 0.11;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.4);
    });
  } catch { /* bez dźwięku też się da */ }
}

/* Licznik czasu chodzi lokalnie, w każdym telefonie osobno. */
function tykaj() {
  const t = lokalnie.timer;
  if (t && !t.koniec) {
    const minelo = Date.now() - t.start;
    const el = app.querySelector(`.timer[data-k="${t.klucz}"]`);
    if (minelo >= t.cz * 1000) {
      t.koniec = true;
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      dzwiek('koniec');
      if (el) { el.classList.add('koniec'); el.classList.remove('leci'); el.querySelector('.timer-cyfry').textContent = 'Czas!'; el.querySelector('small').textContent = ''; }
    } else if (el) {
      const wsk = el.querySelector('.wsk');
      wsk.style.strokeDashoffset = wsk.dataset.obwod * (minelo / (t.cz * 1000));
      el.querySelector('.timer-cyfry').textContent = Math.ceil(t.cz - minelo / 1000);
    }
  }
  requestAnimationFrame(tykaj);
}

/* ------------------------------------------------------------- start gry */

async function utworzGre() {
  const u = lokalnie.ustawienia;
  zapisz(K_USTAWIENIA, u);
  stan = nowyStan({ ...u, telefonHosta: Number(u.telefonHosta) });
  poprzedni = null;
  ostatnieZdarzenie = stan.zdarzenie.n;
  lokalnie.ekran = 'gra';
  lokalnie.gosc = false;
  if (u.tryb === 'dwa') {
    lokalnie.rola = Number(u.telefonHosta);
    lokalnie.pokojDane = { pokoj: losowyPokoj(), klucz: losowyKlucz(), broker: 0 };
    await otworzPokojGospodarza();
  } else {
    lokalnie.rola = null;
    lokalnie.pokojDane = null;
    stan = wykonaj(stan, { typ: 'start' });
  }
  zapisz(K_GRA, { stan, pokoj: lokalnie.pokojDane, rola: lokalnie.rola });
  zbudzEkran();
  rysuj();
}

async function otworzPokojGospodarza() {
  lokalnie.pokoj?.zamknij();
  const pokoj = new Pokoj({ ...lokalnie.pokojDane, rola: 'h' });
  lokalnie.pokoj = pokoj;
  pokoj.onStan = (s) => { lokalnie.lacze = s; odswiezLacze(); };
  pokoj.onWiadomosc = (w) => {
    if (w.t === 'hej') {
      if (!stan.gosc.polaczony) zastosuj({ ...stan, gosc: { ...stan.gosc, polaczony: true } });
      else rozglos();
    }
    if (w.t === 'akcja' && w.id && !wykonaneAkcje.has(w.id)) {
      wykonaneAkcje.add(w.id);
      zastosuj(wykonaj(stan, w.a));
    }
  };
  try {
    const nr = await pokoj.otworz();
    lokalnie.pokojDane.broker = nr;
  } catch { /* pokój sam ponawia */ }
  clearInterval(lokalnie.nadajnik);
  lokalnie.nadajnik = setInterval(rozglos, 3000);
  rysuj();
}

async function dolaczJakoGosc(zaproszenie) {
  lokalnie.ekran = 'gosc';
  lokalnie.gosc = true;
  stan = null;
  zapisz(K_GOSC, zaproszenie);
  rysuj();
  const pokoj = new Pokoj({ ...zaproszenie, rola: 'g' });
  lokalnie.pokoj = pokoj;
  pokoj.onStan = (s) => { lokalnie.lacze = s; odswiezLacze(); if (s === 'ok') pokoj.nadaj({ t: 'hej' }); };
  let ostatniTekst = '';
  pokoj.onWiadomosc = (w) => {
    if (w.t !== 'stan') return;
    const tekst = JSON.stringify(w.stan);
    if (tekst === ostatniTekst) return;
    ostatniTekst = tekst;
    poprzedni = stan;
    if (!stan) ostatnieZdarzenie = w.stan.zdarzenie.n;
    stan = w.stan;
    lokalnie.rola = 1 - stan.telefonHosta;
    if (stan.faza === 'lobby' && !stan.gosc.gotowy) lokalnie.graniceWyslane = false;
    rysuj();
  };
  const pukaj = setInterval(() => { if (stan) clearInterval(pukaj); else pokoj.nadaj({ t: 'hej' }); }, 1500);
  try { await pokoj.otworz(); } catch { /* ponawia */ }
  zbudzEkran();
}

function odswiezLacze() {
  const el = app.querySelector('.lacze');
  if (el) el.className = `lacze lacze-${lokalnie.lacze}`;
  if (!stan || stan.faza === 'lobby') rysuj();
}

let blokada;
async function zbudzEkran() {
  try { blokada = await navigator.wakeLock?.request('screen'); } catch { /* nie szkodzi */ }
}

/* ------------------------------------------------------------- dotyk */

app.addEventListener('input', (e) => {
  const i = e.target.dataset.imie;
  if (i !== undefined) lokalnie.ustawienia.imiona[Number(i)] = e.target.value.trim() || (i === '0' ? 'On' : 'Ona');
});

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const a = el.dataset.a;
  const u = lokalnie.ustawienia;

  if (a.startsWith('g:')) {
    const typ = a.slice(2);
    if (typ === 'pauzaOff') return akcja({ typ: 'pauza', wl: false });
    const dane = { typ };
    if (el.dataset.n) dane.plomienie = Number(el.dataset.n);
    if ('kto' in el.dataset) dane.kto = el.dataset.kto === '' ? null : Number(el.dataset.kto);
    if (el.dataset.id) dane.id = el.dataset.id;
    if (typ === 'odkryj' && stan.karta?.t === 'kos') {
      el.disabled = true;
      app.querySelector('.karta')?.classList.add('trzesie');
      dzwiek('swish');
      setTimeout(() => akcja(dane), 650);
      return;
    }
    return akcja(dane);
  }

  switch (a) {
    case 'wiek':
      localStorage.setItem(K_WIEK, '1');
      lokalnie.ekran = 'menu';
      break;
    case 'menu': lokalnie.ekran = 'menu'; break;
    case 'nowa': lokalnie.ekran = 'ustawienia'; break;
    case 'jak': document.getElementById('jak')?.classList.toggle('ukryte'); return;
    case 'wznow': {
      const z = czytaj(K_GRA);
      stan = z.stan;
      poprzedni = null;
      ostatnieZdarzenie = stan.zdarzenie.n;
      lokalnie.rola = z.rola;
      lokalnie.pokojDane = z.pokoj;
      lokalnie.ekran = 'gra';
      lokalnie.gosc = false;
      if (stan.tryb === 'dwa' && z.pokoj) otworzPokojGospodarza();
      zbudzEkran();
      break;
    }
    case 'ustaw': {
      const v = el.dataset.v;
      u[el.dataset.pole] = el.dataset.pole === 'telefonHosta' ? Number(v) : v;
      break;
    }
    case 'zabawka': {
      const id = el.dataset.id;
      u.zabawki = u.zabawki.includes(id) ? u.zabawki.filter((z) => z !== id) : [...u.zabawki, id];
      break;
    }
    case 'granica': u.granice[el.dataset.id] = !u.granice[el.dataset.id]; break;
    case 'granicaGoscia': lokalnie.graniceGoscia[el.dataset.id] = !lokalnie.graniceGoscia[el.dataset.id]; break;
    case 'wyslijGranice':
      lokalnie.graniceWyslane = true;
      akcja({ typ: 'gosc', granice: { ...lokalnie.graniceGoscia } });
      break;
    case 'utworz': await utworzGre(); return;
    case 'jednymTelefonem':
      lokalnie.pokoj?.zamknij();
      lokalnie.pokoj = null;
      lokalnie.pokojDane = null;
      lokalnie.rola = null;
      stan = wykonaj({ ...stan, tryb: 'jeden', granice: [stan.granice[0], stan.granice[0]], gosc: { polaczony: false, gotowy: true } }, { typ: 'start' });
      zapisz(K_GRA, { stan, pokoj: null, rola: null });
      break;
    case 'kopiuj':
      try { await navigator.clipboard.writeText(el.dataset.tekst); el.textContent = 'Skopiowano ✓'; } catch { /* trudno */ }
      return;
    case 'pauza': akcja({ typ: 'pauza', wl: true }); return;
    case 'odslon': lokalnie.sekretOdkryty = el.dataset.k; break;
    case 'timer': {
      const t = lokalnie.timer;
      if (t?.klucz === el.dataset.k && !t.koniec) lokalnie.timer = null;
      else lokalnie.timer = { klucz: el.dataset.k, start: Date.now(), cz: Number(el.dataset.cz), koniec: false };
      break;
    }
    case 'doMenu':
      lokalnie.pokoj?.zamknij();
      lokalnie.pokoj = null;
      clearInterval(lokalnie.nadajnik);
      if (lokalnie.gosc) { localStorage.removeItem(K_GOSC); history.replaceState(null, '', location.pathname); }
      lokalnie.gosc = false;
      if (stan?.faza === 'koniec') localStorage.removeItem(K_GRA);
      stan = null;
      lokalnie.ekran = 'menu';
      blokada?.release?.();
      break;
    default: return;
  }
  rysuj();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    lokalnie.pokoj?.sprawdz();
    if (stan) zbudzEkran();
  }
});

/* ------------------------------------------------------------- uruchomienie */

const zaproszenie = czytajZaproszenie();
if (zaproszenie) {
  localStorage.setItem(K_WIEK, '1');
  dolaczJakoGosc(zaproszenie);
} else {
  lokalnie.ekran = localStorage.getItem(K_WIEK) ? 'menu' : 'start';
  rysuj();
}
requestAnimationFrame(tykaj);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
