// Symulacja: kilkaset wieczorów w trzech trybach z losowymi decyzjami.
// Gra ma zawsze dojść do finału, a karty mają respektować rzeczy, klimaty
// i to, kto może je wykonać.
import { nowyStan, wykonaj, ileDoWyboru, dostepna } from '../js/gra.js';
import { KARTY, KARTA, KLIMATY, tekst, klimatyKarty, podobienstwo } from '../js/karty.js';

let bledy = 0;
const sprawdz = (w, opis) => { if (!w) { bledy += 1; if (bledy < 20) console.error('BŁĄD:', opis); } };

for (const k of KARTY) {
  for (const a of [0, 1]) {
    const t = tekst(k, a);
    sprawdz(!/[[\]<>|{}]/.test(t), `nieodmieniony znacznik w karcie ${k.id}: ${t}`);
    sprawdz(!/[\u2013\u2014]/.test(t), `pauza w karcie ${k.id}`);
    sprawdz(!k.tx.includes('{cz}') || k.cz, `karta ${k.id} ma {cz}, ale nie ma czasu`);
  }
}
sprawdz(new Set(KARTY.map((k) => k.id)).size === KARTY.length, 'powtórzone identyfikatory kart');

const wszystkieRzeczy = ['jajko', 'pierscien', 'wibrator', 'dildo', 'kajdanki', 'pejcz', 'ponczochy', 'okulary', 'lubrykant'];
for (let n = 0; n < 300; n += 1) {
  const styl = ['los', 'wybor', 'ulubione'][n % 3];
  const rzeczy = n % 2 ? [] : wszystkieRzeczy;
  const klimaty = Object.fromEntries(KLIMATY.map((k) => [k.id, Math.random() < 0.7]));
  const ulubione = KARTY.filter(() => Math.random() < 0.15).map((k) => k.id);
  const od = 1 + Math.floor(Math.random() * 6);
  const doP = od + Math.floor(Math.random() * (7 - od));
  const naPoziom = styl === 'ulubione' ? [0, 2, 4][n % 3] : [3, 4, 6, 10][n % 4];
  let s = nowyStan({
    imiona: ['A', 'B'], rzeczy, klimaty, naPoziom, odPoziomu: od, doPoziomu: doP,
    tryb: 'jeden', telefonHosta: 0, styl, klasyki: n % 2 === 0, widziane: {}, ulubione,
  });
  s = wykonaj(s, { typ: 'start' });
  let kroki = 0;
  while (s.faza !== 'koniec' && kroki < 3000) {
    kroki += 1;
    if (s.karta && KARTA[s.karta.id]) {
      const k = KARTA[s.karta.id];
      sprawdz((k.z || []).every((z) => rzeczy.includes(z)), `karta ${k.id} bez rzeczy`);
      sprawdz(klimatyKarty(k, s.aktor).every((g) => klimaty[g]), `karta ${k.id} łamie klimat`);
      sprawdz(k.dla !== 'on' || s.aktor === 0, `karta ${k.id} tylko dla niego trafiła do niej`);
      sprawdz(k.dla !== 'ona' || s.aktor === 1, `karta ${k.id} tylko dla niej trafiła do niego`);
      sprawdz(k.p >= od && k.p <= doP, `karta ${k.id} spoza wybranych poziomów ${od} do ${doP}`);
      sprawdz(k.p === s.poziom, `karta ${k.id} z poziomu ${k.p} na poziomie ${s.poziom}`);
    }
    const r = Math.random();
    if (s.faza === 'intro') s = wykonaj(s, { typ: 'zaczynamy' });
    else if (s.faza === 'podaj') s = wykonaj(s, { typ: 'podane' });
    else if (s.faza === 'wybor') {
      const kto = s.wybierajacy;
      const ids = KARTY.filter((k) => k.p === s.poziom && dostepna(s, k, 1 - kto)).slice(0, ileDoWyboru(s)).map((k) => k.id);
      s = wykonaj(s, { typ: 'wybor', kto, ids });
    } else if (s.faza === 'karta') s = wykonaj(s, { typ: 'odkryj' });
    else if (s.faza === 'odkryta') {
      if (r < 0.1) s = wykonaj(s, { typ: 'wymiana' });
      else if (r < 0.14) s = wykonaj(s, { typ: 'pomin' });
      else s = wykonaj(s, { typ: 'zrobione' });
    }
  }
  sprawdz(s.faza === 'koniec', `gra ${n} (${styl}) nie skończyła się: ${s.faza}, poziom ${s.poziom}`);
}
// Osiem wieczorów z rzędu: klasyki nie mogą wypierać nowych kart.
{
  let widziane = {};
  let znane = 0;
  let blizniaki = 0;
  let bezWow = 0;
  for (let g = 0; g < 8; g += 1) {
    let s = nowyStan({ imiona: ['A', 'B'], rzeczy: wszystkieRzeczy, klimaty: Object.fromEntries(KLIMATY.map((k) => [k.id, k.domyslnie])), naPoziom: 6, odPoziomu: 1, doPoziomu: 6, tryb: 'jeden', telefonHosta: 0, styl: 'los', klasyki: true, widziane, ulubione: [] });
    s = wykonaj(s, { typ: 'start' });
    while (s.faza !== 'koniec') s = wykonaj(s, { typ: { intro: 'zaczynamy', karta: 'odkryj', odkryta: 'zrobione' }[s.faza] });
    const karty = s.uzyte.map((id) => KARTA[id]);
    karty.forEach((k, i) => { if (karty.slice(Math.max(0, i - 8), i).some((o) => podobienstwo(k, o) >= 0.6)) blizniaki += 1; });
    for (let p = 1; p <= 6; p += 1) if (g < 3 && !karty.some((k) => k.p === p && k.wow)) bezWow += 1;
    znane += 36 - s.nowe;
    widziane = s.widziane;
  }
  sprawdz(blizniaki <= 3, `zadania bliźniacze w jednej grze: ${blizniaki} na osiem wieczorów`);
  sprawdz(bezWow === 0, `poziomy bez karty „wow”: ${bezWow}`);
  sprawdz(znane <= 288 * 0.15, `za dużo powtórek przez osiem wieczorów: ${znane} z 288`);
}
console.log(bledy ? `${bledy} błędów` : `OK: ${KARTY.length} kart, 300 wieczorów w trzech trybach bez błędu`);
process.exit(bledy ? 1 : 0);
