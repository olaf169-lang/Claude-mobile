/* ==========================================================================
   Podsumowanie gracza: 3 mocne strony i 1-2 rzeczy do poprawy.

   Pisane w TRZECIEJ osobie, bez „Ty”: panel ogląda każdy, także cudzy
   (prośba użytkownika 2026-11-29). Imiona tylko w mianowniku.

   Prośba użytkownika 2026-11-29: na górze panelu statystyk ma być krótkie
   podsumowanie z liczb, które apka i tak liczy. ZAWSZE trzy pozytywy (ich ma
   być więcej niż uwag), do tego jedna albo dwie konkretne wskazówki, co
   zmienić, żeby wygrywać więcej punktów. Widać je w panelu każdego gracza,
   nie tylko własnym.

   Jak to działa:
   • każda reguła sprawdza warunek i, jeśli pasuje, dorzuca kandydata z wagą
     (im mocniejszy dowód, tym wyższa),
   • najmocniejszy kandydat zostaje zawsze, pozostałe miejsca rotują wśród
     kilku następnych w kolejności wag,
   • rotacja przesuwa się o jeden przy każdym nowym rozegranym wieczorze,
     więc podsumowanie zmienia się z wieczorem, a nie przy każdym otwarciu,
   • gdy reguł jest za mało (początek sezonu), dobieramy z zapasu: fakty
     z sezonu po stronie plusów i ogólne porady badmintonowe po stronie uwag.

   Czysta logika, bez DOM: da się ją sprawdzić w node.
   ========================================================================== */

import { GRACZE, gracz, krotkaData } from './dane.js';
import { zbierz, miejsceGracza, krzywaWieczoru, wieczorRozegrany } from './liczenie.js';
import { ranking } from './elo.js';
import { historiaMvp, okresy } from './tytuly.js';
import { statystykiSezonu, wskazniki } from './sedzia.js';

const z1 = (x) => x.toFixed(1).replace('.', ',');
const proc = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const W_TRYBIE = { debel: 'w deblu', singiel: 'w singlu' };

function liczba(n, poj, malo, duzo) {
  const d = n % 10, s = n % 100;
  if (n === 1) return poj;
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? malo : duzo;
}

/** Zwraca `{ mocne: [{t, d}], doPoprawy: [{t, d}] }` albo `null`, gdy gracz
    nie ma jeszcze żadnego dogranego meczu. */
export function podsumowanieGracza(id, wieczory) {
  const sez = wieczory.filter((w) => !w.towarzyski);
  const wszyscy = zbierz(sez);
  const r = wszyscy.get(id);
  if (!r || !r.mecze) return null;

  const grane = sez.filter(wieczorRozegrany);
  const tryby = {
    debel: zbierz(sez, { tryb: 'debel' }).get(id),
    singiel: zbierz(sez, { tryb: 'singiel' }).get(id),
  };
  const mocne = [];
  const slabe = [];
  const plus = (waga, t, d) => mocne.push({ waga, t, d });
  const minus = (waga, t, d) => slabe.push({ waga, t, d });
  const kolejno = (f) => r.meczeKolejno.filter(f).length;

  // ------------------------------------------------ skuteczność i miejsca
  const skut = proc(r.meczeW, r.mecze);
  if (skut >= 50) plus(skut, `Wygrywa ${skut}% meczów`, `${r.meczeW} z ${r.mecze} w sezonie.`);
  if (skut < 40 && r.mecze >= 6) {
    minus(45, `${skut}% wygranych meczów`, 'Najszybciej pomoże pewny serwis i odbiór: mniej prezentów dla rywala.');
  }

  for (const t of ['debel', 'singiel']) {
    const m = tryby[t]?.mecze ? miejsceGracza(sez, t, id) : null;
    if (m?.miejsce === 1) plus(95, `Lider ${W_TRYBIE[t]}`, `1. miejsce w tabeli, ${m.meczeW} ${liczba(m.meczeW, 'wygrana', 'wygrane', 'wygranych')}.`);
    else if (m?.miejsce === 2) plus(68, `2. miejsce ${W_TRYBIE[t]}`, `${m.meczeW} ${liczba(m.meczeW, 'wygrana', 'wygrane', 'wygranych')}, tuż za liderem.`);

    const elo = tryby[t]?.mecze ? ranking(sez, t).find((x) => x.id === id) : null;
    if (elo && elo.zmiana >= 5) plus(52 + elo.zmiana, `Forma w górę ${W_TRYBIE[t]}`, `+${elo.zmiana} po ostatnim graniu, teraz ${elo.rating}.`);
    if (elo && elo.zmiana <= -12) minus(35, `Forma w dół ${W_TRYBIE[t]}`, `${elo.zmiana} po ostatnim graniu. Na następny wieczór: proste, pewne zagrania na start.`);
  }

  // Różnica między trybami: wyraźnie słabszy tryb to konkretna wskazówka.
  const sd = tryby.debel?.mecze >= 4 ? proc(tryby.debel.meczeW, tryby.debel.mecze) : null;
  const ss = tryby.singiel?.mecze >= 4 ? proc(tryby.singiel.meczeW, tryby.singiel.mecze) : null;
  if (sd !== null && ss !== null && Math.abs(sd - ss) >= 20) {
    const slabszy = sd < ss ? 'debel' : 'singiel';
    const mocniejszy = slabszy === 'debel' ? 'singiel' : 'debel';
    plus(Math.max(sd, ss) - 4, `Mocny ${mocniejszy}`, `${Math.max(sd, ss)}% wygranych ${W_TRYBIE[mocniejszy]}.`);
    minus(50, `Słabszy ${slabszy}`, slabszy === 'debel'
      ? `${sd}% w deblu przy ${ss}% w singlu. Warto ustalić z partnerem, kto bierze środek i krótkie piłki przy siatce.`
      : `${ss}% w singlu przy ${sd}% w deblu. W singlu więcej długich lobów w tył kortu, niech rywal biega.`);
  }

  // ------------------------------------------------------------- serie
  if (r.seria >= 2) plus(58 + r.seria * 5, `${r.seria} ${liczba(r.seria, 'wygrana', 'wygrane', 'wygranych')} z rzędu`, 'Seria trwa, debel i singiel razem.');
  if (r.najdluzszaSeria >= 3) plus(38 + r.najdluzszaSeria * 4, `Rekord: ${r.najdluzszaSeria} wygranych z rzędu`, 'Najdłuższa seria w tym sezonie.');
  if (r.przegraneZRzedu >= 2) {
    minus(38 + r.przegraneZRzedu * 5, `Porażki z rzędu: ${r.przegraneZRzedu}`, 'Na kolejny mecz: pewne zagrania od pierwszego punktu, bez ryzyka.');
  }

  // ------------------------------------------------------ końcówki i sety
  const trzyW = kolejno((m) => m.trzySety && m.wygrany);
  const trzyP = kolejno((m) => m.trzySety && !m.wygrany && !m.remis);
  if (trzyW >= 2 && trzyW > trzyP) plus(62, 'Mocna głowa w trzecim secie', `${trzyW}:${trzyP} w meczach na trzy sety.`);
  if (trzyP >= 2 && trzyP > trzyW) {
    minus(55 + (trzyP - trzyW) * 3, 'Decydujące sety uciekają', `${trzyW}:${trzyP} w meczach na trzy sety. W trzecim secie mniej ryzyka, więcej pewnych zagrań na środek.`);
  }
  const pW = r.setyPrzewagaW, pP = r.setyPrzewagaP ?? 0;
  if (pW >= 1 && pW >= pP) plus(48 + pW * 5, 'Wygrywa nerwówki', `${pW} ${liczba(pW, 'set wygrany', 'sety wygrane', 'setów wygranych')} na przewagi${pP ? `, przegranych ${pP}` : ''}.`);
  if (pP >= 2 && pP > pW) minus(52, 'Końcówki setów', `Na przewagi ${pW}:${pP}. Przy wyrównanym wyniku zagrania z marginesem od linii, bez ryzyka.`);

  const doOsmiu = r.meczeKolejno.reduce((s, m) => s + (m.setyDoOsmiu ?? 0), 0);
  if (doOsmiu >= 2) plus(44 + doOsmiu * 3, 'Potrafi rozjechać rywala', `${doOsmiu} ${liczba(doOsmiu, 'set', 'sety', 'setów')}, w których rywal zrobił najwyżej 8 pkt.`);
  const doZera = kolejno((m) => m.wygrany && !m.trzySety);
  if (doZera >= 2) plus(42 + doZera * 2, `${doZera} ${liczba(doZera, 'mecz wygrany', 'mecze wygrane', 'meczów wygranych')} bez straty seta`, 'Pewne zwycięstwa, bez nerwów.');

  // ------------------------------------------------------------- punkty
  const naSet = (x) => (x.setyW + x.setyP ? x.zdobyte / (x.setyW + x.setyP) : 0);
  const ligowe = [...wszyscy.values()].filter((x) => x.mecze && GRACZE.some((g) => g.id === x.id));
  const srednia = ligowe.reduce((s, x) => s + x.zdobyte, 0) / Math.max(1, ligowe.reduce((s, x) => s + x.setyW + x.setyP, 0));
  const moje = naSet(r);
  if (moje >= srednia + 0.3) plus(54, 'Dużo punktów w secie', `Średnio ${z1(moje)} pkt na set, średnia ligi ${z1(srednia)}.`);
  if (moje <= srednia - 0.5) minus(50, 'Mało punktów w secie', `Średnio ${z1(moje)} pkt na set, średnia ligi ${z1(srednia)}. Dłuższe wymiany i mniej łatwych błędów dadzą najwięcej.`);
  if (r.roznica > 0) plus(38 + Math.min(20, r.roznica / 5), `Na plusie w punktach: +${r.roznica}`, `${r.zdobyte} zdobytych, ${r.stracone} straconych.`);
  if (r.najgorszyPrzegranySet !== null && r.najgorszyPrzegranySet >= 9) {
    plus(40, 'Nie oddaje setów za darmo', `Nawet w najsłabszym secie ${r.najgorszyPrzegranySet} pkt.`);
  }
  if (r.najgorszyPrzegranySet !== null && r.najgorszyPrzegranySet <= 5) {
    minus(34, 'Zdarzają się oddane sety', `Najsłabszy set: ${r.najgorszyPrzegranySet} pkt. Po trzech straconych punktach z rzędu: oddech i zmiana rytmu.`);
  }

  // ------------------------------------------------------ krzywa wieczoru
  const k = krzywaWieczoru(sez, id);
  if (k && k.wcz.ile + k.poz.ile >= 8) {
    if (k.roznica >= 10) {
      plus(50, 'Rozkręca się w trakcie wieczoru', `${k.wcz.proc}% na początku, ${k.poz.proc}% pod koniec.`);
      minus(58, 'Wolny start', `Na początku wieczoru ${k.wcz.proc}%, pod koniec ${k.poz.proc}%. Pomoże porządna rozgrzewka przed pierwszym meczem i skupienie od pierwszej wymiany.`);
    } else if (k.roznica <= -10) {
      plus(46, 'Mocny start', `${k.wcz.proc}% wygranych w pierwszej połowie wieczoru.`);
      minus(58, 'Siada pod koniec wieczoru', `${k.wcz.proc}% na początku, ${k.poz.proc}% pod koniec. Woda między meczami i krótsze, pewniejsze wymiany w ostatnich meczach.`);
    } else if (Math.min(k.wcz.proc, k.poz.proc) >= 50) {
      plus(44, 'Równa forma przez cały wieczór', `${k.wcz.proc}% na początku i ${k.poz.proc}% pod koniec.`);
    }
  }

  // ------------------------------------------------- partnerzy i rywale
  const imie = (pid) => gracz(pid).imie;
  const partnerzy = Object.entries(tryby.debel?.partnerzy ?? {});
  const najPartner = partnerzy.filter(([, b]) => b.w >= 2 && b.w > b.p).sort((a, b) => (b[1].w - b[1].p) - (a[1].w - a[1].p))[0];
  if (najPartner) plus(48 + (najPartner[1].w - najPartner[1].p) * 4, `Zgrana para: ${imie(id)} i ${imie(najPartner[0])}`, `${najPartner[1].w}:${najPartner[1].p} razem w deblu.`);
  const slabyPartner = partnerzy.filter(([, b]) => b.p - b.w >= 2).sort((a, b) => (b[1].p - b[1].w) - (a[1].p - a[1].w))[0];
  if (slabyPartner) {
    minus(44 + (slabyPartner[1].p - slabyPartner[1].w) * 3, `Para ${imie(id)} i ${imie(slabyPartner[0])} się nie klei`, `${slabyPartner[1].w}:${slabyPartner[1].p} razem. Warto spróbować ustawienia: jeden przy siatce, drugi z tyłu kortu.`);
  }
  const rywale = Object.entries(r.przeciwnicy).filter(([pid]) => GRACZE.some((g) => g.id === pid));
  const ulubiony = rywale.filter(([, b]) => b.w >= 3 && b.w - b.p >= 2).sort((a, b) => (b[1].w - b[1].p) - (a[1].w - a[1].p))[0];
  if (ulubiony) plus(46 + (ulubiony[1].w - ulubiony[1].p) * 3, `Łatwy rywal: ${imie(ulubiony[0])}`, `${ulubiony[1].w}:${ulubiony[1].p} w meczach przeciw.`);
  const trudny = rywale.filter(([, b]) => b.p >= 3 && b.p - b.w >= 2).sort((a, b) => (b[1].p - b[1].w) - (a[1].p - a[1].w))[0];
  if (trudny) {
    minus(46 + (trudny[1].p - trudny[1].w) * 3, `Trudny rywal: ${imie(trudny[0])}`, `${trudny[1].w}:${trudny[1].p}. Rada: więcej wysokich lobów i skrótów, gra poza tempem rywala.`);
  }

  // ------------------------------------------------- tytuły i obecność
  const mvp = historiaMvp(sez).filter((x) => x.mvp.gracze.includes(id));
  if (mvp.length) plus(58 + mvp.length * 5, `${mvp.length}× MVP wieczoru`, `Ostatnio ${krotkaData(mvp[0].data)}.`);
  const miesiace = okresy(sez).filter((o) => !o.otwarty && o.zwyciezca?.id === id);
  if (miesiace.length) plus(80, `Gracz Miesiąca: ${miesiace.map((o) => o.nazwa).join(', ')}`, 'Najwięcej wygranych w całym miesiącu.');
  if (grane.length >= 4 && r.wieczory >= grane.length * 0.8) {
    plus(34, 'Zawsze na posterunku', `${r.wieczory} z ${grane.length} wieczorów sezonu.`);
  }
  const naj = [...r.dni].sort((a, b) => b.w - a.w || (b.w - b.p) - (a.w - a.p))[0];
  if (naj && naj.w >= 3) plus(34 + naj.w * 3, `Najlepszy wieczór: ${naj.w}:${naj.p}`, `${krotkaData(naj.data)}, ${naj.w} ${liczba(naj.w, 'wygrana', 'wygrane', 'wygranych')} jednego dnia.`);

  // ------------------------------------------------------ z sędziowania
  const zagr = statystykiSezonu(wieczory).get(id);
  if (zagr && zagr.razem >= 10) {
    const w = wskazniki(zagr);
    if (w.winnery > w.bledy) plus(44, 'Więcej winnerów niż błędów', `${w.winnery}:${w.bledy} w sędziowanych meczach.`);
    if (w.bledy > w.winnery) minus(50, 'Więcej błędów niż winnerów', `${w.bledy}:${w.winnery} w sędziowanych meczach. Bezpieczniejszy serwis i zagrania z marginesem od linii.`);
  }

  // ------------------------------------------------------------- zapas
  const najwiecejPkt = Math.max(0, ...r.meczeKolejno.map((m) => m.zdobyte ?? 0));
  const zapasPlus = [
    { waga: 8, t: `${r.mecze} ${liczba(r.mecze, 'mecz', 'mecze', 'meczów')} w sezonie`, d: `${r.wieczory} ${liczba(r.wieczory, 'wieczór', 'wieczory', 'wieczorów')} na korcie.` },
    { waga: 7, t: `Najwięcej punktów w meczu: ${najwiecejPkt}`, d: 'Rekord w jednym meczu w tym sezonie.' },
    { waga: 6, t: `${r.zdobyte} punktów zdobytych`, d: 'Debel i singiel razem.' },
  ];
  const zapasMinus = [
    { waga: 9, t: 'Serwis', d: 'Pewny, niski serwis to najtańsze punkty. Pięć minut serwisów przed graniem robi różnicę.' },
    { waga: 8, t: 'Powrót na środek', d: 'Powrót na środek kortu po każdym uderzeniu, wtedy da się dojść do większości lotek.' },
    { waga: 7, t: 'Rozgrzewka', d: 'Kilka minut lekkiego biegu i wymachów przed pierwszym meczem: pierwsze punkty też się liczą.' },
  ];

  const seed = grane.length;
  const ileUwag = slabe.length >= 2 ? 2 : 1;
  return {
    mocne: wybierz(mocne, 3, seed, zapasPlus),
    doPoprawy: wybierz(slabe, ileUwag, seed, zapasMinus),
  };
}

/** Najmocniejszy zostaje zawsze, reszta rotuje wśród kilku następnych.
    `seed` to liczba rozegranych wieczorów, więc zmiana przychodzi z nowym
    wieczorem. Gdy kandydatów brakuje, dobiera z zapasu. */
function wybierz(lista, ile, seed, zapas) {
  const pula = [...lista].sort((a, b) => b.waga - a.waga);
  for (const z of zapas) if (pula.length < ile + 1 && !pula.some((x) => x.t === z.t)) pula.push(z);
  const okno = pula.slice(0, Math.min(pula.length, ile + 2));
  const wynik = okno.slice(0, 1);
  const reszta = okno.slice(1);
  for (let i = 0; wynik.length < ile && i < reszta.length; i++) wynik.push(reszta[(seed + i) % reszta.length]);
  return wynik.map(({ t, d }) => ({ t, d }));
}
