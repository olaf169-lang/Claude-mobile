/* ==========================================================================
   Zasady Płomienia. Czysta funkcja: (stan, akcja) daje nowy stan.
   --------------------------------------------------------------------------
   Bez punktów. Liczy się tylko to, co robicie. Trzy sposoby gry:

   los       karty losują się same, poziom po poziomie, najpierw te,
             których jeszcze nie widzieliście
   wybor     przed każdym poziomem każde z was wybiera zadania dla drugiego
   ulubione  gracie tylko karty z serduszkiem, od najłagodniejszych

   Stan trzyma jeden telefon (gospodarz). Drugi telefon tylko wysyła akcje.
   ========================================================================== */

import { KARTY, KARTA, FINAL, blokada, wykonawcy, podobienstwo } from './karty.js';

export const DLUGOSCI = { krotko: 4, wieczor: 6, noc: 8 };

const losuj = (t) => t[Math.floor(Math.random() * t.length)];
const tasuj = (t) => [...t].sort(() => Math.random() - 0.5);

export function ustawieniaGry(stan) {
  return { rzeczy: stan.rzeczy, klimaty: stan.klimaty };
}

export function nowyStan(u) {
  const { imiona, rzeczy, klimaty, dlugosc, naPoziom, odPoziomu, doPoziomu, tryb, telefonHosta, styl, klasyki, widziane, ulubione } = u;
  const od = Math.min(Math.max(Number(odPoziomu) || 1, 1), 6);
  const stan = {
    wersja: 2,
    styl,                                   // los | wybor | ulubione
    tryb,                                   // jeden | dwa
    telefonHosta,
    gosc: { polaczony: false, gotowy: tryb === 'jeden' },
    gracze: imiona.map((imie) => ({ imie, zrobione: 0 })),
    rzeczy: [...rzeczy],
    klimaty: [0, 1].map((i) => (tryb === 'jeden' || i === telefonHosta ? { ...klimaty } : null)),
    // 0 znaczy „wszystkie” i ma sens tylko w grze z ulubionych
    naPoziom: naPoziom ?? (DLUGOSCI[dlugosc] || DLUGOSCI.wieczor),
    odPoziomu: od,
    doPoziomu: Math.min(Math.max(Number(doPoziomu) || 6, od), 6),
    klasyki: Boolean(klasyki),
    poziom: od,
    tura: 0,
    ileNaPoziomie: 0,
    zaczyna: Math.random() < 0.5 ? 0 : 1,
    aktor: 0,
    faza: 'lobby',
    karta: null,
    uzyte: [],
    nowe: 0,
    widziane: { ...(widziane || {}) },
    wymiany: [1, 1],
    kolejka: [],
    wybory: [[], []],
    gotowe: [false, false],
    wybierajacy: 0,
    ulubione: [...(ulubione || [])],
    pauza: false,
    zdarzenie: { n: 0, typ: null, kto: null },
    goraco: [0, 0],                         // ile razy komuś było gorąco od Twoich zadań
    hity: [],                               // karty, przy których było gorąco
  };
  stan.ileNaPoziomie = stan.naPoziom;
  return stan;
}

/* ------------------------------------------------------------- dobieranie */

export function dostepna(stan, karta, aktor) {
  return blokada(karta, aktor, ustawieniaGry(stan)) === null;
}

/** Karty poziomu, które ktoś może wykonać przy waszych ustawieniach. */
export function pulaPoziomu(stan, p, aktor) {
  return KARTY.filter((k) => k.p === p && dostepna(stan, k, aktor));
}

/**
 * Losowanie bez nudy. Najpierw karty najrzadziej widziane. Klasyk, który już
 * znacie, może wrócić najwyżej raz na poziom i tylko czasami. Na każdym
 * poziomie trafia się jedna karta „wow”. Z tego, co zostaje, wygrywa karta
 * najmniej podobna do już zagranych, więc po „on jej” nie przychodzi zaraz
 * to samo jako „ona jemu”.
 */
function dobierz(stan, aktor) {
  const wszystkie = pulaPoziomu(stan, stan.poziom, aktor);
  let pula = wszystkie.filter((k) => !stan.uzyte.includes(k.id));
  if (!pula.length) pula = wszystkie;
  if (!pula.length) return null;

  const ile = (k) => stan.widziane[k.id] || 0;
  const najnowsze = (t) => {
    const min = Math.min(...t.map(ile));
    return t.filter((k) => ile(k) === min);
  };
  const zagrane = stan.uzyte.map((id) => KARTA[id]).filter(Boolean);
  const naPoziomie = zagrane.filter((k) => k.p === stan.poziom);
  const klasyki = pula.filter((k) => k.kl);
  const wow = pula.filter((k) => k.wow);
  const zostalo = Math.max(1, stan.ileNaPoziomie - stan.tura);

  let kandydaci;
  // Nowa karta „wow” trafia się na pewno, znana już tylko czasami.
  const szansaWow = wow.some((k) => !ile(k)) ? 1 : 0.35;
  if (wow.length && !naPoziomie.some((k) => k.wow) && Math.random() < szansaWow / zostalo) {
    kandydaci = najnowsze(wow);
  } else if (stan.klasyki && klasyki.length && !naPoziomie.some((k) => k.kl) && Math.random() < 0.15) {
    kandydaci = klasyki;
  } else {
    const zwykle = pula.filter((k) => !k.wow);
    kandydaci = najnowsze(zwykle.length ? zwykle : pula);
  }

  const ostatnie = zagrane.slice(-3).reverse();
  const kara = (k) => {
    let suma = 0;
    ostatnie.forEach((o, i) => {
      if (o.kat === k.kat) suma += 6 - 2 * i;
      if ((k.z || []).some((z) => o.z?.includes(z))) suma += 3;
      if (k.cz && o.cz) suma += 1;
    });
    // Na szóstym poziomie prawie wszystko jest jednej kategorii, więc tam jej nie liczymy.
    if (k.kat !== 'seks') suma += 2 * naPoziomie.filter((o) => o.kat === k.kat).length;
    // Odwzajemnienie bywa przyjemne, byle nie od razu: świeży bliźniak mocno
    // przeszkadza, taki sprzed ośmiu kart już tylko trochę.
    zagrane.forEach((o, i) => {
      const b = podobienstwo(k, o);
      if (b >= 0.4) suma += (zagrane.length - i <= 8 ? 20 : 3) * b;
    });
    return suma;
  };
  const kary = new Map(kandydaci.map((k) => [k, kara(k)]));
  const najmniej = Math.min(...kary.values());
  return losuj(kandydaci.filter((k) => kary.get(k) <= najmniej + 1));
}

/** Ostatni poziom tej gry. Starsze zapisy grały zawsze do szóstego. */
export const doPoziomu = (stan) => stan.doPoziomu || 6;

const kolej = (stan) => (stan.zaczyna + stan.tura) % 2;

function polozKarte(stan, karta, aktor) {
  return { ...stan, karta: { id: karta.id }, aktor, faza: 'karta', uzyte: [...stan.uzyte, karta.id] };
}

function losowaKarta(stan, aktor = kolej(stan)) {
  let karta = dobierz(stan, aktor);
  if (!karta) {
    aktor = 1 - aktor;
    karta = dobierz(stan, aktor);
  }
  if (!karta) return nastepnyPoziom(stan);
  return polozKarte(stan, karta, aktor);
}

function zKolejki(stan) {
  const [pierwsza, ...reszta] = stan.kolejka;
  const karta = KARTA[pierwsza.id];
  return polozKarte({ ...stan, kolejka: reszta }, karta, pierwsza.aktor);
}

/* ------------------------------------------------------------- poziomy */

function zdarzenie(stan, typ, kto = null) {
  return { ...stan, zdarzenie: { n: stan.zdarzenie.n + 1, typ, kto } };
}

function koniec(stan) {
  return zdarzenie({ ...stan, faza: 'koniec', karta: { id: FINAL.id }, pauza: false }, 'koniec');
}

function wejdzNaPoziom(stan, poziom) {
  return zdarzenie({
    ...stan,
    poziom,
    tura: 0,
    faza: 'intro',
    karta: null,
    zaczyna: 1 - stan.zaczyna,
    wymiany: [1, 1],
    wybory: [[], []],
    gotowe: [false, false],
    wybierajacy: 1 - stan.zaczyna,
    pauza: false,
  }, 'awans');
}

function nastepnyPoziom(stan) {
  if (stan.styl === 'ulubione') {
    if (!stan.kolejka.length) return koniec(stan);
    return wejdzNaPoziom(stan, KARTA[stan.kolejka[0].id].p);
  }
  if (stan.poziom >= doPoziomu(stan)) return koniec(stan);
  return wejdzNaPoziom(stan, stan.poziom + 1);
}

function dalej(stan) {
  const tura = stan.tura + 1;
  const s = { ...stan, tura };
  if (stan.styl === 'los') return tura >= stan.ileNaPoziomie ? nastepnyPoziom(s) : losowaKarta(s);
  if (stan.styl === 'wybor') return s.kolejka.length ? zKolejki(s) : nastepnyPoziom(s);
  // ulubione
  if (!s.kolejka.length) return koniec(s);
  if (KARTA[s.kolejka[0].id].p !== s.poziom) return nastepnyPoziom(s);
  return zKolejki(s);
}

/** Ulubione układamy od najłagodniejszych i dzielimy na zmianę między was. */
function kolejkaUlubionych(stan) {
  const grane = (k) => wykonawcy(k).some((a) => dostepna(stan, k, a));
  const karty = [];
  for (let p = stan.odPoziomu || 1; p <= doPoziomu(stan); p += 1) {
    const zPoziomu = tasuj(stan.ulubione.map((id) => KARTA[id]).filter((k) => k?.p === p && grane(k)));
    karty.push(...(stan.naPoziom ? zPoziomu.slice(0, stan.naPoziom) : zPoziomu));
  }
  const kolejka = [];
  let nastepny = stan.zaczyna;
  for (const k of karty) {
    const mozliwi = [nastepny, 1 - nastepny].filter((a) => dostepna(stan, k, a));
    if (!mozliwi.length) continue;
    kolejka.push({ id: k.id, aktor: mozliwi[0] });
    nastepny = 1 - mozliwi[0];
  }
  return kolejka;
}

/** Z dwóch wyborów jedna kolejka: na zmianę, karty wybrane dla Ciebie robisz Ty. */
function kolejkaWyborow(stan) {
  const dla = [stan.wybory[1].map((id) => ({ id, aktor: 0 })), stan.wybory[0].map((id) => ({ id, aktor: 1 }))];
  const kolejka = [];
  let a = stan.zaczyna;
  while (dla[0].length || dla[1].length) {
    if (dla[a].length) kolejka.push(dla[a].shift());
    a = 1 - a;
  }
  return kolejka;
}

export const ileDoWyboru = (stan) => Math.max(2, Math.round(stan.naPoziom / 2));

function zacznijPoziom(stan) {
  if (stan.styl === 'los') return losowaKarta({ ...stan, ileNaPoziomie: stan.naPoziom });
  if (stan.styl === 'wybor') return { ...stan, faza: 'wybor' };
  const ile = stan.kolejka.filter((x) => KARTA[x.id].p === stan.poziom).length;
  return zKolejki({ ...stan, ileNaPoziomie: ile });
}

/* ------------------------------------------------------------- akcje */

export function wykonaj(stan, akcja) {
  switch (akcja.typ) {
    case 'gosc': {
      const klimaty = [...stan.klimaty];
      if (akcja.klimaty) klimaty[1 - stan.telefonHosta] = akcja.klimaty;
      // Historia kart z obu telefonów, żeby powtórek nie było także po zamianie gospodarza.
      const widziane = { ...stan.widziane };
      for (const [id, n] of Object.entries(akcja.widziane || {})) widziane[id] = Math.max(widziane[id] || 0, Number(n) || 0);
      const s = { ...stan, klimaty, widziane, gosc: { polaczony: true, gotowy: Boolean(akcja.klimaty) } };
      return s.styl === 'ulubione' ? { ...s, kolejka: kolejkaUlubionych(s) } : s;
    }

    case 'start': {
      if (stan.faza !== 'lobby') return stan;
      const s = { ...stan, faza: 'intro' };
      if (s.styl !== 'ulubione') return s;
      const kolejka = kolejkaUlubionych(s);
      if (!kolejka.length) return koniec(s);
      return { ...s, kolejka, poziom: KARTA[kolejka[0].id].p };
    }

    case 'zaczynamy':
      if (stan.faza !== 'intro') return stan;
      return zacznijPoziom(stan);

    case 'wybor': {
      if (stan.faza !== 'wybor') return stan;
      const kto = akcja.kto ? 1 : 0;
      const ids = (akcja.ids || []).filter((id) => KARTA[id] && dostepna(stan, KARTA[id], 1 - kto));
      const wybory = stan.wybory.map((w, i) => (i === kto ? ids : w));
      const gotowe = stan.gotowe.map((g, i) => (i === kto ? true : g));
      let s = { ...stan, wybory, gotowe };
      if (gotowe[0] && gotowe[1]) {
        const kolejka = kolejkaWyborow(s);
        if (!kolejka.length) return nastepnyPoziom(s);
        s = { ...s, kolejka, ileNaPoziomie: kolejka.length, tura: 0 };
        return zKolejki(s);
      }
      if (stan.tryb === 'jeden') return { ...s, faza: 'podaj', wybierajacy: 1 - kto };
      return s;
    }

    case 'podane':
      if (stan.faza !== 'podaj') return stan;
      return { ...stan, faza: 'wybor' };

    case 'odkryj': {
      if (stan.faza !== 'karta') return stan;
      const id = stan.karta.id;
      const bylo = stan.widziane[id] || 0;
      return { ...stan, faza: 'odkryta', widziane: { ...stan.widziane, [id]: bylo + 1 }, nowe: stan.nowe + (bylo ? 0 : 1) };
    }

    case 'zrobione': {
      if (stan.faza !== 'odkryta') return stan;
      const gracze = stan.gracze.map((g, i) => (i === stan.aktor ? { ...g, zrobione: g.zrobione + 1 } : g));
      return dalej({ ...stan, gracze });
    }

    case 'wymiana': {
      if (stan.faza !== 'odkryta' && stan.faza !== 'karta') return stan;
      const a = stan.aktor;
      if (stan.wymiany[a] <= 0) return stan;
      const karta = dobierz(stan, a);
      if (!karta) return stan;
      const wymiany = stan.wymiany.map((w, i) => (i === a ? w - 1 : w));
      return zdarzenie(polozKarte({ ...stan, wymiany }, karta, a), 'wymiana');
    }

    case 'pomin': {
      // Bezpiecznik. Bez kary, bez liczenia, bez pytań.
      if (!stan.karta || stan.faza === 'koniec') return { ...stan, pauza: false };
      const s = { ...stan, pauza: false };
      if (stan.styl === 'los') {
        const karta = dobierz(s, s.aktor);
        return karta ? polozKarte(s, karta, s.aktor) : dalej(s);
      }
      return dalej(s);
    }

    case 'nizej': {
      if (stan.poziom <= 1 || stan.styl !== 'los') return { ...stan, pauza: false };
      return wejdzNaPoziom({ ...stan, pauza: false }, stan.poziom - 1);
    }

    case 'goraco': {
      // Komuś było gorąco. Brawa dla tego, kto robił (dla: 0, 1 albo 2 = oboje).
      if (stan.faza !== 'odkryta') return stan;
      const dla = [0, 1, 2].includes(akcja.dla) ? akcja.dla : stan.aktor;
      const goraco = (stan.goraco || [0, 0]).map((g, i) => (dla === i || dla === 2 ? g + 1 : g));
      const hity = stan.hity || [];
      return zdarzenie({ ...stan, goraco, hity: hity.includes(stan.karta.id) ? hity : [...hity, stan.karta.id] }, 'goraco', dla);
    }

    case 'final':
      return koniec(stan);

    case 'dogrywka': {
      // Po końcu można dołożyć kolejny poziom, a z szóstego jeszcze jedną rundę.
      if (stan.faza !== 'koniec' || stan.styl === 'ulubione') return stan;
      const poziom = Math.min(6, stan.poziom + 1);
      return wejdzNaPoziom({ ...stan, doPoziomu: poziom }, poziom);
    }

    case 'pauza':
      return { ...stan, pauza: Boolean(akcja.wl) };

    default:
      return stan;
  }
}

/** Ile kart zagracie w tej grze i z jak dużej puli. */
export function liczby(stan) {
  const doZagrania = stan.styl === 'ulubione'
    ? kolejkaUlubionych(stan).length
    : (doPoziomu(stan) + 1 - stan.poziom) * (stan.styl === 'wybor' ? 2 * ileDoWyboru(stan) : stan.naPoziom);
  const pula = KARTY.filter((k) => k.p >= stan.poziom && k.p <= doPoziomu(stan) && wykonawcy(k).some((a) => dostepna(stan, k, a)));
  const niewidziane = pula.filter((k) => !stan.widziane[k.id]).length;
  return { doZagrania, pula: pula.length, niewidziane };
}
