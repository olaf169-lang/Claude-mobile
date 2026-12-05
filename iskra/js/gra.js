/* ==========================================================================
   Logika gry. Czysta funkcja: (stan, akcja) daje nowy stan.
   --------------------------------------------------------------------------
   Stan trzyma tylko jeden telefon (gospodarz). W trybie dwóch telefonów
   drugi telefon wysyła akcje, a gospodarz odsyła cały stan. Dzięki temu
   nigdy nie ma dwóch prawd o tym, czyja jest kolej.

   Zasady w skrócie:
   - tura to jedna karta, kolej przechodzi na zmianę,
   - zrobione zadanie: 10 pkt razy poziom, do tego ocena partnera w płomykach,
   - trzy zadania z rzędu bez wymiany to seria i premia,
   - wymiana: jedna darmowa na poziom, nowa karta dla tej samej osoby,
   - odbicie: raz na poziom, kosztuje punkty, kartę robi partner,
   - pominięcie z menu pauzy: zawsze wolno, bez kary i bez pytań,
   - na koniec poziomu zwycięzca wybiera jedną z trzech nagród.
   ========================================================================== */

import { KARTY, KOSCI, NAGRODY, FINAL } from './karty.js';

export const TEMPA = { krotko: 6, srednio: 8, dlugo: 10 };
export const KOSZT_ODBICIA = 15;
const DLUGOSC_SERII = 3;

const losuj = (tablica) => tablica[Math.floor(Math.random() * tablica.length)];

export function nowyStan({ imiona, zabawki, granice, tempo, tryb, telefonHosta }) {
  return {
    wersja: 1,
    tryb,                       // 'jeden' | 'dwa'
    telefonHosta,               // który gracz trzyma telefon gospodarza (0 albo 1)
    gosc: { polaczony: false, gotowy: tryb === 'jeden' },
    gracze: imiona.map((imie) => ({
      imie, pkt: 0, plomienie: 0, zadania: 0, wymianyUzyte: 0, pojedynki: 0, odbicia: 0,
    })),
    zabawki,
    // W trybie dwóch telefonów granice drugiej osoby przyjdą z jej telefonu.
    granice: [0, 1].map((i) => (tryb === 'jeden' || i === telefonHosta ? { ...granice } : null)),
    tempo: TEMPA[tempo] || TEMPA.srednio,
    poziom: 1,
    tura: 0,
    zaczyna: Math.random() < 0.5 ? 0 : 1,
    aktor: 0,
    faza: 'lobby',              // lobby, intro, karta, odkryta, ocena, poziom, koniec
    karta: null,
    czasStart: 0,
    uzyte: [],
    wymiany: [1, 1],
    odbicieDostepne: [true, true],
    premiaWymian: [0, 0],
    seria: [0, 0],
    poziomPkt: [0, 0],
    nagrody: null,              // { kto, opcje: [id] }
    ostatniaNagroda: null,      // { kto, id }
    zyczenia: [0, 0],
    hity: [],                   // karty ocenione na trzy płomyki
    zdarzenie: { n: 0, typ: null, kto: null, pkt: 0 },
    pauza: false,
  };
}

/* ------------------------------------------------------------- talia */

function granicaOk(stan, g) {
  if (!g) return true;
  return stan.granice.every((zestaw) => !zestaw || zestaw[g] !== false);
}

function kartaPasuje(stan, karta, aktor) {
  if (karta.dla === 'on' && aktor !== 0) return false;
  if (karta.dla === 'ona' && aktor !== 1) return false;
  if (karta.z && !karta.z.every((z) => stan.zabawki.includes(z))) return false;
  return granicaOk(stan, karta.g) && (!karta.z?.includes('kajdanki') || granicaOk(stan, 'wiazanie'));
}

function rzutKosci(poziom) {
  const akcje = KOSCI.akcje.filter(([od]) => od <= poziom).map(([, a]) => a);
  const miejsca = KOSCI.miejsca.filter(([od]) => od <= poziom).map(([, m]) => m);
  return { id: `kos-${Date.now()}`, t: 'kos', akcja: losuj(akcje), miejsce: losuj(miejsca), cz: losuj(KOSCI.czasy) };
}

/** Rodzaj karty, jaki przypada na daną turę poziomu. */
function rodzajTury(stan) {
  const { tura, tempo, poziom } = stan;
  if (tura === Math.floor(tempo / 2)) return 'poj';
  if (poziom >= 2 && tura === tempo - 2) return 'kos';
  return 'zwykla';
}

function dobierzKarte(stan, aktor, rodzaj = rodzajTury(stan)) {
  if (rodzaj === 'kos') return rzutKosci(stan.poziom);
  const pasujace = (pomijajUzyte) => KARTY.filter((k) => k.p === stan.poziom
    && (rodzaj === 'poj' ? k.t === 'poj' : k.t !== 'poj')
    && (!pomijajUzyte || !stan.uzyte.includes(k.id))
    && kartaPasuje(stan, k, aktor));

  let pula = pasujace(true);
  if (!pula.length) pula = pasujace(false);
  if (!pula.length && rodzaj === 'poj') return dobierzKarte(stan, aktor, 'zwykla');
  if (!pula.length) return rzutKosci(Math.max(stan.poziom, 2));

  // Bez dwóch pytań pod rząd, żeby wieczór nie zamienił się w wywiad.
  const ostatniTyp = stan.karta?.t;
  const rozne = pula.filter((k) => k.t !== ostatniTyp);
  return losuj(rozne.length ? rozne : pula);
}

const kolej = (stan) => (stan.zaczyna + stan.tura) % 2;

function nowaKarta(stan, aktor = kolej(stan), rodzaj) {
  const karta = dobierzKarte(stan, aktor, rodzaj);
  return {
    ...stan,
    aktor,
    karta,
    faza: 'karta',
    uzyte: typeof karta.id === 'number' ? [...stan.uzyte, karta.id] : stan.uzyte,
  };
}

function zdarzenie(stan, typ, kto = null, pkt = 0) {
  return { ...stan, zdarzenie: { n: stan.zdarzenie.n + 1, typ, kto, pkt } };
}

function dodajPunkty(stan, kto, pkt, zmiany = {}) {
  const gracze = stan.gracze.map((g, i) => (i === kto ? { ...g, pkt: g.pkt + pkt, ...(zmiany[i] || {}) } : { ...g, ...(zmiany[i] || {}) }));
  const poziomPkt = stan.poziomPkt.map((p, i) => (i === kto ? p + pkt : p));
  return { ...stan, gracze, poziomPkt };
}

/* ------------------------------------------------------------- tury */

function nastepnaTura(stan) {
  const tura = stan.tura + 1;
  if (tura >= stan.tempo) return koniecPoziomu({ ...stan, tura });
  return nowaKarta({ ...stan, tura });
}

function koniecPoziomu(stan) {
  const [a, b] = stan.poziomPkt;
  let kto;
  if (a !== b) kto = a > b ? 0 : 1;
  else kto = stan.gracze[0].pkt <= stan.gracze[1].pkt ? 0 : 1;   // remis: nagroda dla goniącego
  const opcje = NAGRODY
    .filter((n) => n.od <= stan.poziom && (!n.z || n.z.every((z) => stan.zabawki.includes(z))))
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((n) => n.id);
  return zdarzenie({ ...stan, faza: 'poziom', karta: null, nagrody: { kto, remis: a === b, opcje } }, 'poziom', kto);
}

function nowyPoziom(stan) {
  const poziom = stan.poziom + 1;
  return {
    ...stan,
    poziom,
    tura: 0,
    faza: 'intro',
    zaczyna: 1 - stan.zaczyna,
    wymiany: [1 + stan.premiaWymian[0], 1 + stan.premiaWymian[1]],
    premiaWymian: [0, 0],
    odbicieDostepne: [true, true],
    poziomPkt: [0, 0],
    nagrody: null,
  };
}

/* ------------------------------------------------------------- akcje */

export function czyMoznaOdbic(stan) {
  const k = stan.karta;
  if (!k || !stan.odbicieDostepne[stan.aktor]) return false;
  if (k.t === 'raz' || k.t === 'poj' || k.t === 'kos') return false;
  return kartaPasuje(stan, k, 1 - stan.aktor);
}

/**
 * @param {object} stan
 * @param {object} akcja  { typ, ... }
 */
export function wykonaj(stan, akcja) {
  switch (akcja.typ) {
    case 'gosc': {
      const granice = [...stan.granice];
      granice[1 - stan.telefonHosta] = akcja.granice ?? granice[1 - stan.telefonHosta];
      return { ...stan, granice, gosc: { polaczony: true, gotowy: Boolean(akcja.granice) } };
    }
    case 'start':
      if (stan.faza !== 'lobby') return stan;
      return { ...stan, faza: 'intro' };

    case 'zaczynamy':
      if (stan.faza !== 'intro') return stan;
      return nowaKarta(stan);

    case 'odkryj':
      if (stan.faza !== 'karta') return stan;
      return { ...stan, faza: 'odkryta', czasStart: Date.now() };

    case 'zrobione': {
      if (stan.faza !== 'odkryta') return stan;
      if (stan.karta.t === 'poj') return { ...stan, faza: 'ocena' };
      return { ...stan, faza: 'ocena' };
    }

    case 'ocena': {
      if (stan.faza !== 'ocena' || stan.karta.t === 'poj') return stan;
      const plomienie = Math.max(1, Math.min(3, akcja.plomienie | 0));
      const kto = stan.aktor;
      const razem = stan.karta.t === 'raz';
      const baza = 10 * stan.poziom + 5 * plomienie;
      const seria = stan.seria.map((s, i) => (i === kto ? s + 1 : s));
      const g = stan.gracze[kto];
      let nowy = dodajPunkty(stan, kto, baza, {
        [kto]: { plomienie: g.plomienie + plomienie, zadania: g.zadania + 1 },
      });
      if (razem) nowy = dodajPunkty(nowy, 1 - kto, 5 * stan.poziom);
      nowy = { ...nowy, seria };
      if (plomienie === 3 && typeof stan.karta.id === 'number') {
        nowy.hity = [...nowy.hity, { id: stan.karta.id, aktor: kto }];
      }
      if (seria[kto] >= DLUGOSC_SERII) {
        const premia = 10 * stan.poziom;
        nowy = dodajPunkty(nowy, kto, premia);
        nowy = zdarzenie({ ...nowy, seria: nowy.seria.map((s, i) => (i === kto ? 0 : s)) }, 'seria', kto, premia);
      } else {
        nowy = zdarzenie(nowy, plomienie === 3 ? 'ogien' : 'punkty', kto, baza);
      }
      return nastepnaTura(nowy);
    }

    case 'wygral': {
      if (stan.faza !== 'ocena' || stan.karta.t !== 'poj') return stan;
      const premia = 10 + 10 * stan.poziom;
      if (akcja.kto === null || akcja.kto === undefined) {
        let nowy = dodajPunkty(stan, 0, premia / 2);
        nowy = dodajPunkty(nowy, 1, premia / 2);
        return nastepnaTura(zdarzenie(nowy, 'remis', null, premia / 2));
      }
      const kto = akcja.kto ? 1 : 0;
      let nowy = dodajPunkty(stan, kto, premia, { [kto]: { pojedynki: stan.gracze[kto].pojedynki + 1 } });
      nowy = zdarzenie(nowy, 'pojedynek', kto, premia);
      return nastepnaTura(nowy);
    }

    case 'wymiana': {
      if (stan.faza !== 'karta' && stan.faza !== 'odkryta') return stan;
      const kto = stan.aktor;
      if (stan.wymiany[kto] <= 0) return stan;
      const wymiany = stan.wymiany.map((w, i) => (i === kto ? w - 1 : w));
      const seria = stan.seria.map((s, i) => (i === kto ? 0 : s));
      const gracze = stan.gracze.map((g, i) => (i === kto ? { ...g, wymianyUzyte: g.wymianyUzyte + 1 } : g));
      const rodzaj = stan.karta.t === 'poj' ? 'poj' : stan.karta.t === 'kos' ? 'kos' : 'zwykla';
      return zdarzenie(nowaKarta({ ...stan, wymiany, seria, gracze }, kto, rodzaj), 'wymiana', kto);
    }

    case 'odbij': {
      if (stan.faza !== 'odkryta' && stan.faza !== 'karta') return stan;
      if (!czyMoznaOdbic(stan)) return stan;
      const kto = stan.aktor;
      const odbicieDostepne = stan.odbicieDostepne.map((o, i) => (i === kto ? false : o));
      const gracze = stan.gracze.map((g, i) => (i === kto
        ? { ...g, pkt: Math.max(0, g.pkt - KOSZT_ODBICIA), odbicia: g.odbicia + 1 } : g));
      const seria = stan.seria.map((s, i) => (i === kto ? 0 : s));
      return zdarzenie({
        ...stan, gracze, seria, odbicieDostepne, aktor: 1 - kto, faza: 'karta',
      }, 'odbicie', kto, KOSZT_ODBICIA);
    }

    case 'pomin':
      // Bezpiecznik: bez kary, bez licznika, bez komentarza.
      if (!stan.karta) return { ...stan, pauza: false };
      return nowaKarta({ ...stan, pauza: false }, stan.aktor,
        stan.karta.t === 'poj' ? 'zwykla' : undefined);

    case 'nizej': {
      if (stan.poziom <= 1) return { ...stan, pauza: false };
      return { ...stan, pauza: false, poziom: stan.poziom - 1, tura: 0, faza: 'intro', karta: null, poziomPkt: [0, 0] };
    }

    case 'pauza':
      return { ...stan, pauza: Boolean(akcja.wl) };

    case 'nagroda': {
      if (stan.faza !== 'poziom' || !stan.nagrody) return stan;
      const { kto, opcje } = stan.nagrody;
      const id = opcje.includes(akcja.id) ? akcja.id : opcje[0];
      const nagroda = NAGRODY.find((n) => n.id === id);
      let nowy = { ...stan, ostatniaNagroda: { kto, id } };
      if (nagroda.efekt === 'pas') nowy.premiaWymian = nowy.premiaWymian.map((p, i) => (i === kto ? p + 1 : p));
      if (nagroda.efekt === 'zyczenie') nowy.zyczenia = nowy.zyczenia.map((z, i) => (i === kto ? z + 1 : z));
      if (stan.poziom >= 6) return zdarzenie({ ...nowy, faza: 'koniec', karta: FINAL, nagrody: null }, 'koniec');
      return zdarzenie(nowyPoziom(nowy), 'awans');
    }

    default:
      return stan;
  }
}

/* ------------------------------------------------------------- tytuły */

/** Żartobliwe tytuły na koniec wieczoru, po jednym dla każdego. */
export function tytuly(stan) {
  const [on, ona] = stan.gracze;
  const zwyciezca = on.pkt === ona.pkt ? null : on.pkt > ona.pkt ? 0 : 1;
  return stan.gracze.map((g, i) => {
    const m = i === 0;
    const drugi = stan.gracze[1 - i];
    if (zwyciezca === i) return m ? 'Mistrz Uwodzenia' : 'Mistrzyni Uwodzenia';
    if (g.pojedynki > drugi.pojedynki) return m ? 'Niepokonany w Pojedynkach' : 'Niepokonana w Pojedynkach';
    if (g.plomienie > drugi.plomienie) return m ? 'Złote Dłonie' : 'Złote Usta';
    if (g.wymianyUzyte === 0) return m ? 'Nieustraszony' : 'Nieustraszona';
    if (zwyciezca === null) return m ? 'Idealny Partner' : 'Idealna Partnerka';
    return m ? 'Król Kokieterii' : 'Królowa Kokieterii';
  });
}
