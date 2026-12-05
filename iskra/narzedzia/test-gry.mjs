// Symulacja: sto pełnych wieczorów z losowymi decyzjami. Gra ma zawsze dojść
// do finału, a karty mają respektować zabawki i granice.
import { nowyStan, wykonaj, czyMoznaOdbic } from '../js/gra.js';
import { KARTY, odmien } from '../js/karty.js';

let bledy = 0;
const sprawdz = (w, opis) => { if (!w) { bledy += 1; console.error('BŁĄD:', opis); } };

for (const k of KARTY) {
  for (const a of [0, 1]) {
    const t = odmien(k.tx, a);
    sprawdz(!/[[\]<>|]/.test(t), `nieodmieniony znacznik w karcie ${k.id}: ${t}`);
  }
  sprawdz(!/[\u2013\u2014]/.test(k.tx), `pauza w karcie ${k.id}`);
}

for (let n = 0; n < 100; n += 1) {
  const zabawki = n % 2 ? [] : ['jajko', 'pierscien', 'wibrator', 'dildo', 'kajdanki', 'pejcz'];
  const granice = { oral: n % 3 !== 0, klaps: true, wiazanie: n % 4 !== 0, anal: false };
  let s = nowyStan({ imiona: ['A', 'B'], zabawki, granice, tempo: ['krotko', 'srednio', 'dlugo'][n % 3], tryb: 'jeden', telefonHosta: 0 });
  s = wykonaj(s, { typ: 'start' });
  let kroki = 0;
  while (s.faza !== 'koniec' && kroki < 2000) {
    kroki += 1;
    const k = s.karta;
    if (k && typeof k.id === 'number') {
      sprawdz(!k.z || k.z.every((z) => zabawki.includes(z)), `karta ${k.id} bez zabawki`);
      sprawdz(!k.g || granice[k.g], `karta ${k.id} łamie granicę ${k.g}`);
      sprawdz(k.dla === 'k' || (k.dla === 'on') === (s.aktor === 0), `karta ${k.id} dla złej osoby`);
      sprawdz(k.p === s.poziom, `karta ${k.id} z innego poziomu`);
    }
    const r = Math.random();
    if (s.faza === 'intro') s = wykonaj(s, { typ: 'zaczynamy' });
    else if (s.faza === 'karta') s = wykonaj(s, { typ: 'odkryj' });
    else if (s.faza === 'odkryta') {
      if (r < 0.1) s = wykonaj(s, { typ: 'wymiana' });
      else if (r < 0.15 && czyMoznaOdbic(s)) s = wykonaj(s, { typ: 'odbij' });
      else if (r < 0.18) s = wykonaj(s, { typ: 'pomin' });
      else s = wykonaj(s, { typ: 'zrobione' });
    } else if (s.faza === 'ocena') {
      s = s.karta.t === 'poj' ? wykonaj(s, { typ: 'wygral', kto: r < 0.4 ? 0 : r < 0.8 ? 1 : null }) : wykonaj(s, { typ: 'ocena', plomienie: 1 + Math.floor(r * 3) });
    } else if (s.faza === 'poziom') s = wykonaj(s, { typ: 'nagroda', id: s.nagrody.opcje[0] });
  }
  sprawdz(s.faza === 'koniec', `gra ${n} nie skończyła się (${s.faza}, poziom ${s.poziom})`);
}
console.log(bledy ? `${bledy} błędów` : 'OK: 100 wieczorów, karty zgodne z zabawkami i granicami');
process.exit(bledy ? 1 : 0);
