/* ==========================================================================
   Wspólna baza wyników (Firestore).

   Ten sam projekt Firebase co „Jaka to Melodia”. Darmowy plan spokojnie to
   udźwignie, bo cały sezon to kilkadziesiąt dokumentów. Dzięki temu KAŻDY
   z czwórki wpisuje wynik ze swojego telefonu i wszyscy widzą go od razu.

   Dwie rzeczy warte uwagi:

   1. Jeden dokument na wieczór, a mecze siedzą w nim jako mapa (`mecze.1`,
      `mecze.2`...). Zapis idzie ścieżką pola, więc gdy Tomek wpisuje mecz 1,
      a Kafaar w tej samej chwili mecz 3, nic się nie nadpisuje.
   2. Bez sieci appka nadal działa: czyta z kopii w localStorage, a zapisy
      Firestore kolejkuje i wyśle, gdy łącze wróci.
   ========================================================================== */

import { PIERWSZY_RAPORT, idGry } from './zegarek.js';

const KONFIGURACJA = {
  apiKey: 'AIzaSyAi5qeqVfRlNhEzgGAxS5bQ5T5T55cViGY',
  authDomain: 'jaka-to-piosenka-8ca81.firebaseapp.com',
  projectId: 'jaka-to-piosenka-8ca81',
  storageBucket: 'jaka-to-piosenka-8ca81.firebasestorage.app',
  messagingSenderId: '1002531904130',
  appId: '1:1002531904130:web:79cf379250586c2177329b',
};
const WERSJA_SDK = '10.14.1';
const KOLEKCJA = 'piateczkaWieczory';
const USTAWIENIA = 'piateczkaUstawienia';   // wspólne ustawienia, jeden dokument
const DOK_PRZYDOMKI = 'przydomki';          // { jacek: 'wilk', tomek: null, ... }
const KOPIA = 'pp:wieczory';
const KOPIA_WYB = 'pp:wybory-przydomkow';
const ZEGAREK = 'piateczkaZegarek';         // raporty z zegarka, dokument na grę
const KOPIA_ZEG = 'pp:zegarek';

let bazaPromise = null;
const sluchacze = new Set();
// Daty z lokalnym, jeszcze niepotwierdzonym zapisem. Póki data tu siedzi,
// migawka z serwera jej nie nadpisuje, żeby odbity zapis (np. reguły) nie
// skasował świeżo wpisanych wyników. data -> licznik zapisów w locie; zostaje
// >0, gdy któryś się nie udał, więc lokalna wersja przeżywa do skutku.
const brudne = new Map();
let ostatnie = wczytajKopie();
let wyboryMapa = wczytajWybory();
let gryZeg = wczytajZegarek();
let stanLacza = 'laczenie';   // laczenie | online | lokalnie

export function wieczory() { return ostatnie; }
export function stan() { return stanLacza; }
/** Wspólny wybór noszonego przydomka: mapa id gracza -> id przydomka. */
export function wybory() { return wyboryMapa; }
/** Raporty z zegarka (wszystkich graczy). Te jeszcze niewysłane mają `_lokalne`. */
export function gryZegarka() { return gryZeg; }

function wczytajKopie() {
  try {
    const s = localStorage.getItem(KOPIA);
    return s ? JSON.parse(s) : [];
  } catch { return []; }
}

function zapiszKopie(lista) {
  try { localStorage.setItem(KOPIA, JSON.stringify(lista)); } catch { /* prywatne okno */ }
}

function wczytajWybory() {
  try {
    const s = localStorage.getItem(KOPIA_WYB);
    return s ? JSON.parse(s) : {};
  } catch { return {}; }
}

/* Raporty z zegarka: kopia lokalna + pierwszy raport wpisany w kodzie.
   Pierwszy raport (z czatu, 2026-12-30) dokładamy, jeśli go jeszcze nie ma,
   i próbujemy wysłać do bazy przy każdym starcie, aż przejdzie. */
function wczytajZegarek() {
  let lista = [];
  try { lista = JSON.parse(localStorage.getItem(KOPIA_ZEG) ?? '[]'); } catch { lista = []; }
  const id = idGry(PIERWSZY_RAPORT);
  if (!lista.some((g) => g.id === id)) lista.push({ ...PIERWSZY_RAPORT, id, _lokalne: true });
  return lista;
}
function zapiszKopieZegarka() {
  try { localStorage.setItem(KOPIA_ZEG, JSON.stringify(gryZeg)); } catch { /* prywatne okno */ }
}

function zapiszWyboryKopie() {
  try { localStorage.setItem(KOPIA_WYB, JSON.stringify(wyboryMapa)); } catch { /* prywatne okno */ }
}

function rozeslij() {
  for (const cb of sluchacze) { try { cb(ostatnie, stanLacza); } catch (e) { console.error(e); } }
}

async function baza() {
  bazaPromise ??= (async () => {
    const [{ initializeApp }, f] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${WERSJA_SDK}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${WERSJA_SDK}/firebase-firestore.js`),
    ]);
    const app = initializeApp(KONFIGURACJA);
    return { db: f.getFirestore(app), f };
  })();
  return bazaPromise;
}

/** Podpina się pod zmiany. Callback dostaje (wieczory, stanLacza) i odpala
    się od razu z tym, co jest w kopii lokalnej, więc ekran nigdy nie mruga pustką. */
export function nasluchuj(cb) {
  sluchacze.add(cb);
  cb(ostatnie, stanLacza);
  start();
  return () => sluchacze.delete(cb);
}

let wystartowano = false;
async function start() {
  if (wystartowano) return;
  wystartowano = true;
  try {
    const { db, f } = await baza();
    f.onSnapshot(
      f.query(f.collection(db, KOLEKCJA), f.orderBy('data', 'desc'), f.limit(120)),
      (migawka) => {
        const serwer = migawka.docs.map(wieczorZBazy);
        ostatnie = scalZBrudnymi(serwer);
        stanLacza = migawka.metadata.fromCache ? 'lokalnie' : 'online';
        zapiszKopie(ostatnie);
        rozeslij();
      },
      (blad) => {
        console.warn('Firestore nie odpowiada, jedziemy na kopii lokalnej.', blad);
        stanLacza = 'lokalnie';
        rozeslij();
      },
    );

    // Osobny, malutki dokument: wspólny wybór noszonych przydomków.
    f.onSnapshot(
      f.doc(db, USTAWIENIA, DOK_PRZYDOMKI),
      (migawka) => {
        const dane = migawka.data() ?? {};
        delete dane.zaktualizowano;
        wyboryMapa = dane;
        zapiszWyboryKopie();
        rozeslij();
      },
      (blad) => console.warn('Wybory przydomków offline, jedziemy z kopii.', blad),
    );

    // Raporty z zegarka. Do wymiany reguły Firestore ta kolekcja jest
    // zamknięta: wtedy zostaje kopia lokalna, bez straszenia kropką łącza.
    f.onSnapshot(
      f.collection(db, ZEGAREK),
      (migawka) => {
        const serwer = migawka.docs.map((d) => ({ ...d.data(), id: d.id }));
        const znane = new Set(serwer.map((g) => g.id));
        const lokalne = gryZeg.filter((g) => g._lokalne && !znane.has(g.id));
        serwer.forEach((g) => delete g.zaktualizowano);
        gryZeg = [...serwer, ...lokalne];
        zapiszKopieZegarka();
        rozeslij();
        lokalne.forEach((g) => wyslijGre(g));
      },
      (blad) => {
        console.warn('Raporty z zegarka: brak dostępu do bazy (reguła?), zostaje kopia lokalna.', blad);
        gryZeg.filter((g) => g._lokalne).forEach((g) => wyslijGre(g, { cicho: true }));
      },
    );
  } catch (blad) {
    console.warn('Nie udało się wczytać Firebase, tryb lokalny.', blad);
    stanLacza = 'lokalnie';
    rozeslij();
  }
}

/* Zapisy aktualizują od razu kopię lokalną (żeby ekran zareagował natychmiast),
   a potem lecą do Firestore. Gdy nie ma sieci, SDK je zakolejkuje. */

/** Migawka z serwera, ale daty z niepotwierdzonym lokalnym zapisem zostają
    przy wersji lokalnej, żeby nie zgubić świeżych wyników. */
function scalZBrudnymi(serwer) {
  if (!brudne.size) return serwer;
  const lokalne = new Map(ostatnie.map((w) => [w.data, w]));
  const znaSerwer = new Set(serwer.map((w) => w.data));
  const wynik = serwer.map((w) =>
    (brudne.has(w.data) && lokalne.has(w.data) ? lokalne.get(w.data) : w));
  for (const [data, w] of lokalne) {
    if (brudne.has(data) && !znaSerwer.has(data)) wynik.push(w);
  }
  return wynik.sort((a, b) => b.data.localeCompare(a.data));
}

/* ------------------------------------------------ kształt setów a Firestore

   Firestore NIE przyjmuje tablicy wewnątrz tablicy, a set trzymamy w apce jako
   `[a, b]`, czyli `sety` to tablica tablic. Każdy zapis meczu Z WYNIKIEM leciał
   więc wyjątkiem jeszcze w SDK, zanim cokolwiek poszło na serwer, i ginął
   w `catch`. Do bazy zapisywała się tylko pusta struktura (`sety: []`) i zamek,
   dlatego po restarcie apki wyniki znikały (zgłoszony bug 2026-09-22).

   Dlatego na granicy bazy tłumaczymy kształt: do Firestore `[{a, b}]`, z powrotem
   `[[a, b]]`. Reszta aplikacji i kopia w localStorage zostają przy `[a, b]`. */

export function setyDoBazy(sety) {
  if (!Array.isArray(sety)) return [];
  return sety.map((s) => (Array.isArray(s) ? { a: s[0] ?? null, b: s[1] ?? null } : s));
}

export function setyZBazy(sety) {
  if (!Array.isArray(sety)) return [];
  return sety.map((s) => (Array.isArray(s) ? s : [s?.a ?? null, s?.b ?? null]));
}

const meczDoBazy = (m) => (m && typeof m === 'object' ? { ...m, sety: setyDoBazy(m.sety) } : m);
const meczZBazy = (m) => (m && typeof m === 'object' ? { ...m, sety: setyZBazy(m.sety) } : m);

function mapujMecze(mecze, konwerter) {
  const wynik = {};
  for (const [klucz, m] of Object.entries(mecze ?? {})) wynik[klucz] = konwerter(m);
  return wynik;
}

/** Pola wieczoru gotowe do zapisu: sama mapa `mecze` dostaje bezpieczne sety. */
export const polaDoBazy = (pola) =>
  ('mecze' in (pola ?? {}) ? { ...pola, mecze: mapujMecze(pola.mecze, meczDoBazy) } : pola);

/** Dokument z Firestore z powrotem w kształcie, jakiego używa cała apka. */
const wieczorZBazy = (d) => {
  const dane = d.data() ?? {};
  return { ...dane, mecze: mapujMecze(dane.mecze, meczZBazy), data: d.id };
};

/** Zapis nie przeszedł: kropka łącza ma to pokazać, zamiast cicho udawać, że
    wszystko poszło. Data zostaje brudna, więc migawka nie zdepcze lokalnych wyników. */
function zapisPadl(blad, co) {
  console.warn(`${co} nie przeszedł do Firestore:`, blad);
  stanLacza = 'lokalnie';
  rozeslij();
}

function brudnyPlus(data) { brudne.set(data, (brudne.get(data) ?? 0) + 1); }
function brudnyMinus(data) {
  const n = (brudne.get(data) ?? 1) - 1;
  if (n > 0) brudne.set(data, n); else brudne.delete(data);
}

function podmienLokalnie(data, zmiana) {
  const i = ostatnie.findIndex((w) => w.data === data);
  const stary = i >= 0 ? ostatnie[i] : { data, mecze: {} };
  const nowy = zmiana(structuredClone(stary));
  ostatnie = i >= 0
    ? ostatnie.map((w, k) => (k === i ? nowy : w))
    : [nowy, ...ostatnie].sort((a, b) => b.data.localeCompare(a.data));
  zapiszKopie(ostatnie);
  rozeslij();
  return nowy;
}

export async function zapiszWieczor(data, pola, { zastap = false } = {}) {
  // `zastap` = pełne nadpisanie dokumentu (ustawianie meczów od nowa). Bez tego
  // setDoc(merge) scala mapę `mecze` z poprzednią i stare mecze z wcześniejszych
  // ustawień tego samego wieczoru zostają. Reszta zapisów (pojedynczy mecz,
  // przełączniki) dalej scala, żeby dwie osoby mogły pisać naraz.
  podmienLokalnie(data, (w) => (zastap ? { ...pola, data } : { ...w, ...pola, data }));
  brudnyPlus(data);
  try {
    const { db, f } = await baza();
    await f.setDoc(f.doc(db, KOLEKCJA, data),
      { ...polaDoBazy(pola), data, zaktualizowano: f.serverTimestamp() },
      zastap ? {} : { merge: true });
    brudnyMinus(data);
  } catch (blad) { zapisPadl(blad, 'Zapis wieczoru'); }
}

export async function zapiszMecz(data, nr, mecz) {
  podmienLokalnie(data, (w) => ({ ...w, mecze: { ...(w.mecze ?? {}), [nr]: mecz } }));
  brudnyPlus(data);
  try {
    const { db, f } = await baza();
    await f.setDoc(f.doc(db, KOLEKCJA, data),
      { data, mecze: { [nr]: meczDoBazy(mecz) }, zaktualizowano: f.serverTimestamp() },
      { merge: true });
    brudnyMinus(data);
  } catch (blad) { zapisPadl(blad, 'Zapis meczu'); }
}

export async function usunMecz(data, nr) {
  podmienLokalnie(data, (w) => {
    const m = { ...(w.mecze ?? {}) };
    delete m[nr];
    return { ...w, mecze: m };
  });
  brudnyPlus(data);
  try {
    const { db, f } = await baza();
    await f.updateDoc(f.doc(db, KOLEKCJA, data), { [`mecze.${nr}`]: f.deleteField() });
    brudnyMinus(data);
  } catch (blad) { zapisPadl(blad, 'Kasowanie meczu'); }
}

/* Zapisuje CAŁY bieżący wieczór (wszystkie mecze z wynikami) jednym zapisem.
   Pojedyncze `zapiszMecz` lecą bez `await` przy każdej zmianie pola, więc przy
   wyjściu albo zamknięciu któryś może jeszcze wisieć w locie. Zamknięcie blokuje
   dokument, a wtedy reguły odbijają spóźniony zapis meczu i wynik przepada
   (zgłoszony bug 2026-09-22: po zamknięciu zostawała pusta struktura). Dlatego
   wyjście i zamknięcie wysyłają pełny stan lokalny naraz, atomowo. */
async function wyslijPelny(data, { zamykaj = false } = {}) {
  const biezacy = ostatnie.find((w) => w.data === data);
  if (!biezacy) return;
  brudnyPlus(data);
  try {
    const { db, f } = await baza();
    const { zaktualizowano, kod, ...pola } = biezacy;
    const ladunek = { ...polaDoBazy(pola), data, zaktualizowano: f.serverTimestamp() };
    if (zamykaj) { ladunek.zamkniety = true; ladunek.kod = f.deleteField(); }
    await f.setDoc(f.doc(db, KOLEKCJA, data), ladunek, { merge: true });
    brudnyMinus(data);
  } catch (blad) { zapisPadl(blad, 'Pełny zapis wieczoru'); }
}

/** „Zapisz i wyjdź”: dosyła cały bieżący stan wieczoru, żeby nic z wpisanych
    wyników nie zostało tylko lokalnie. */
export async function zsynchronizuj(data) { return wyslijPelny(data); }

/* Zamek, patrz zamek.js. Zamknięcie niesie cały wieczór + `zamkniety: true`
   w jednym zapisie; odblokowanie musi dodatkowo nieść skrót kodu (reguły). */

export async function zamknijWieczor(data) {
  podmienLokalnie(data, (w) => ({ ...w, zamkniety: true }));
  return wyslijPelny(data, { zamykaj: true });
}

export async function odblokujWieczor(data, hashKodu) {
  podmienLokalnie(data, (w) => ({ ...w, zamkniety: false }));
  brudnyPlus(data);
  try {
    const { db, f } = await baza();
    await f.setDoc(f.doc(db, KOLEKCJA, data),
      { data, zamkniety: false, kod: hashKodu, zaktualizowano: f.serverTimestamp() },
      { merge: true });
    brudnyMinus(data);
  } catch (blad) { zapisPadl(blad, 'Odblokowanie wieczoru'); }
}

export async function usunWieczor(data) {
  brudne.delete(data);   // kasujemy: nie chronimy już lokalnej wersji
  ostatnie = ostatnie.filter((w) => w.data !== data);
  zapiszKopie(ostatnie);
  rozeslij();
  try {
    const { db, f } = await baza();
    await f.deleteDoc(f.doc(db, KOLEKCJA, data));
  } catch (blad) { zapisPadl(blad, 'Kasowanie wieczoru'); }
}

/* ------------------------------------------------ raporty z zegarka */

async function wyslijGre(g, { cicho = false } = {}) {
  try {
    const { db, f } = await baza();
    const { id, _lokalne, ...dane } = g;
    await f.setDoc(f.doc(db, ZEGAREK, id), { ...dane, zaktualizowano: f.serverTimestamp() });
    gryZeg = gryZeg.map((x) => (x.id === id ? { ...x, _lokalne: false } : x));
    zapiszKopieZegarka();
    return true;
  } catch (blad) {
    if (!cicho) console.warn('Raport z zegarka czeka na wysłanie:', blad);
    return false;
  }
}

/** Zapis raportu: od razu lokalnie, potem do bazy. Zwraca true, gdy baza
    przyjęła; false znaczy „zapisane na tym telefonie, wyśle się później”. */
export async function zapiszGreZegarka(gra) {
  const id = gra.id ?? idGry(gra);
  const g = { ...gra, id, _lokalne: true };
  gryZeg = [...gryZeg.filter((x) => x.id !== id), g];
  zapiszKopieZegarka();
  rozeslij();
  const ok = await wyslijGre(g);
  rozeslij();
  return ok;
}

export async function usunGreZegarka(id) {
  gryZeg = gryZeg.filter((x) => x.id !== id);
  zapiszKopieZegarka();
  rozeslij();
  try {
    const { db, f } = await baza();
    await f.deleteDoc(f.doc(db, ZEGAREK, id));
  } catch (blad) { console.warn('Kasowanie raportu z zegarka nie przeszło:', blad); }
}

/** Wspólny wybór noszonego przydomka. `przydomekId === null` czyści wybór
    (gracz wraca na automat). Zmiana leci do wszystkich, tak jak wyniki. */
export async function zapiszWybor(gracz, przydomekId) {
  if (przydomekId) wyboryMapa = { ...wyboryMapa, [gracz]: przydomekId };
  else { wyboryMapa = { ...wyboryMapa }; delete wyboryMapa[gracz]; }
  zapiszWyboryKopie();
  rozeslij();
  try {
    const { db, f } = await baza();
    await f.setDoc(f.doc(db, USTAWIENIA, DOK_PRZYDOMKI),
      { [gracz]: przydomekId ? przydomekId : f.deleteField(), zaktualizowano: f.serverTimestamp() },
      { merge: true });
  } catch (blad) { zapisPadl(blad, 'Zapis wyboru przydomka'); }
}
