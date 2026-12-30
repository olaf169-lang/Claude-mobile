/* ==========================================================================
   Widok statystyk z zegarka: sekcja „Zegarek” w panelu gracza, okno
   dodawania raportu (zrzut ekranu z odczytem albo ręcznie) i ikona zegarka.

   Ikona stoi przy każdym graczu na Starcie. Wyszarzona, gdy ktoś nie ma
   jeszcze żadnego raportu; po dotknięciu panel pokazuje „Dodaj swój pierwszy
   raport z zegarka” i od pierwszego raportu wszystko działa (prośba
   użytkownika 2026-12-30: na razie zegarek ma tylko Piąteczka).
   ========================================================================== */

import { gracz, krotkaData } from './dane.js';
import { arkusz, bez, komunikat, potwierdz } from './ui.js';
import { iskra } from './wykresy.js';
import * as baza from './baza.js';
import {
  GRUPY, POLE, WYMAGANE, OSIE, piecokat, piecokatSredni, gryGracza, srednia, miara,
  dropy, siatka, rekordy, idGry,
} from './zegarek.js';
import { rozpoznaj } from './zegarek-odczyt.js';

/** Ikona zegarka (obrys), kolor z `currentColor`. */
export function ikonaZegarka(rozmiar = 18) {
  return `<svg width="${rozmiar}" height="${rozmiar}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="6" y="6" width="12" height="12" rx="3.2"/><path d="M9 6l.9-3h4.2l.9 3M9 18l.9 3h4.2l.9-3M12 9.3V12l1.7 1.3"/></svg>`;
}

export const maRaporty = (id) => gryGracza(baza.gryZegarka(), id).length > 0;

const z1 = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
const mmss = (s) => (s == null ? null : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`);

/* ------------------------------------------------------------ pięciokąt */

function radar(obecny, sredni) {
  const R = 92, cx = 130, cy = 118;
  const pkt = (i, v) => {
    const a = (-90 + i * 72) * Math.PI / 180;
    return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v];
  };
  const wielokat = (vals) => OSIE.map((o, i) => pkt(i, (vals[o.id] ?? 0) / 100).map((x) => x.toFixed(1)).join(',')).join(' ');
  const siatkaR = [0.25, 0.5, 0.75, 1].map((f) =>
    `<polygon points="${OSIE.map((_, i) => pkt(i, f).map((x) => x.toFixed(1)).join(',')).join(' ')}" class="zr-siatka"/>`).join('');
  const osie = OSIE.map((_, i) => { const [x, y] = pkt(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="zr-os"/>`; }).join('');
  // Podpis w dwóch liniach (nazwa, liczba), żeby długie nazwy nie wychodziły
  // poza wykres na wąskim telefonie.
  const podpisy = OSIE.map((o, i) => {
    const [x, y] = pkt(i, 1.2);
    const kotwica = Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end';
    const gora = y < cy - R * 0.9;
    const y0 = gora ? y - 14 : y - 2;
    return `<text x="${x.toFixed(1)}" y="${y0.toFixed(1)}" text-anchor="${kotwica}" class="zr-podpis">${o.nazwa}
      <tspan x="${x.toFixed(1)}" dy="14" class="zr-liczba">${obecny[o.id] ?? '·'}</tspan></text>`;
  }).join('');
  return `<svg class="zr-radar" viewBox="-30 -22 320 258" role="img"
    aria-label="Pięciokąt: ${OSIE.map((o) => `${o.nazwa} ${obecny[o.id] ?? 'brak'}`).join(', ')}">
    ${siatkaR}${osie}
    ${sredni ? `<polygon points="${wielokat(sredni)}" class="zr-sredni"/>` : ''}
    <polygon points="${wielokat(obecny)}" class="zr-obecny"/>
    ${OSIE.map((o, i) => { const [x, y] = pkt(i, (obecny[o.id] ?? 0) / 100); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" class="zr-kropka"/>`; }).join('')}
    ${podpisy}
  </svg>`;
}

/* ----------------------------------------------------------- kafle i paski */

/* Miary z kierunkiem: 1 = więcej znaczy lepiej (zieleń przy wzroście),
   0 = neutralne, bo to styl gry, a nie jakość (np. więcej liftów to nie
   lepiej ani gorzej), więc zmiana jest szara. */
const MIARY = {
  zamachy: ['zamachy', 1], smecze: ['smecze', 1], cleary: ['cleary', 0], lifty: ['lifty', 0],
  dropy: ['dropy (szac.)', 0], siatka: ['gra przy siatce (szac.)', 0], inne: ['płaskie i slajsy', 0],
  predkoscMax: ['prędkość maks.', 1], predkoscSr: ['średnia prędkość', 1], mocMax: ['siła uderzenia', 1],
  tempo: ['częstotliwość zamachów', 1], czasGry: ['czas w grze', 1], tetnoSr: ['średnie tętno', 0],
  najdluzszaWymiana: ['najdłuższa wymiana', 1], dlugieWymiany: ['długie wymiany', 1],
  kcal: ['kalorie', 1], kroki: ['kroki', 1],
};

/** Zmiana względem średniej z pozostałych gier: procent, kierunek i siła.
    Siła 1 (3-10%) to lekka zmiana, 2 (10-25%) wyraźna, 3 (od 25%) duża.
    Prośba użytkownika 2026-12-30: jasny kolor przy małej zmianie, mocny przy dużej. */
function zmiana(g, inne, k) {
  const v = miara(g, k);
  const avg = inne.length ? srednia(inne, k) : null;
  if (v == null || avg == null || avg === 0) return null;
  const proc = Math.round(((v - avg) / avg) * 100);
  const a = Math.abs(proc);
  if (a < 3) return null;
  const kierunek = MIARY[k]?.[1] ? (proc > 0 ? 'plus' : 'minus') : 'neutral';
  return { proc, kierunek, sila: a >= 25 ? 3 : a >= 10 ? 2 : 1 };
}

function kafelZ(g, inne, k, { n, h = '', u = '', szac = false, czas = false, szeroki = false } = {}) {
  const v = miara(g, k);
  const z = zmiana(g, inne, k);
  const delta = z ? `<span class="zk-delta ${z.kierunek} s${z.sila}" title="względem średniej z pozostałych gier">${z.proc > 0 ? '▲' : '▼'} ${Math.abs(z.proc)}%</span>` : '';
  const mocno = z && z.sila === 3 && z.kierunek !== 'neutral' ? ` zk-mocno-${z.kierunek}` : '';
  const wart = v == null ? '<span class="cichy">·</span>' : czas ? mmss(v) : (Number.isInteger(v) ? v : z1(v));
  return `<div class="kafel-st${szeroki ? ' kafel-st-szeroki' : ''}${szac ? ' kafel-szac' : ''}${mocno}">
    <b class="kafel-st-v">${szac && v != null ? '≈' : ''}${wart}${u && v != null ? `<small> ${u}</small>` : ''}${delta}</b>
    <span class="kafel-st-l">${n}</span>
    ${h ? `<em class="kafel-st-h">${h}</em>` : ''}
  </div>`;
}

/** „Co się zmieniło”: największe zmiany tej gry względem pozostałych. */
function coSieZmienilo(g, inne) {
  if (!inne.length) return '';
  const l = Object.keys(MIARY).map((k) => ({ k, z: zmiana(g, inne, k) }))
    .filter((x) => x.z && x.z.sila >= 2 && x.z.kierunek !== 'neutral')
    .sort((a, b) => Math.abs(b.z.proc) - Math.abs(a.z.proc)).slice(0, 3);
  if (!l.length) return '<p class="staty-nota">Ta gra wyszła równo ze średnią, bez wyraźnych zmian.</p>';
  return `<ul class="zk-zmiany">${l.map(({ k, z }) => `<li class="${z.kierunek} s${z.sila}">
      <span>${z.proc > 0 ? '▲' : '▼'}</span><b>${MIARY[k][0]}</b><em>${z.proc > 0 ? '+' : ''}${z.proc}%</em></li>`).join('')}</ul>`;
}

function pasekUdzialow(czesci) {
  const suma = czesci.reduce((s, c) => s + (c.v ?? 0), 0);
  if (!suma) return '';
  return `<div class="zk-pasek" role="img" aria-label="${czesci.map((c) => `${c.n} ${c.v}`).join(', ')}">
      ${czesci.map((c) => `<i class="${c.kl}" style="width:${(c.v / suma) * 100}%"></i>`).join('')}
    </div>
    <ul class="zk-legenda">${czesci.map((c) => `<li><i class="${c.kl}"></i>${c.n}<b>${c.v}</b><span>${Math.round((c.v / suma) * 100)}%</span></li>`).join('')}</ul>`;
}

const grupaZ = (ikona, tytul, wnetrze) => `<section class="grupa-st">
  <h4 class="grupa-st-tytul"><span aria-hidden="true">${ikona}</span>${tytul}</h4>${wnetrze}</section>`;

/* --------------------------------------------------------------- sekcja */

/** Sekcja „Zegarek” w panelu statystyk. `wieczory` do podpięcia gry pod wieczór. */
export function sekcjaZegarka(id, wieczory, { gra: wybranaId = null } = {}) {
  const gry = gryGracza(baza.gryZegarka(), id);
  if (!gry.length) {
    return `<div class="zk-pusto">
      <span class="zk-pusto-ikona">${ikonaZegarka(34)}</span>
      <p><b>Brak raportów z zegarka.</b> Masz zegarek z trybem badmintona (np. Honor)?
      Wrzuć zrzut raportu po grze, a tu pojawi się pięciokąt, trendy i rekordy.</p>
      <button class="btn btn-glowny szeroki" type="button" data-zegarek-dodaj>Dodaj swój pierwszy raport z zegarka</button>
    </div>`;
  }
  // Wybrana gra (z listy albo z podsumowania wieczoru), domyślnie najnowsza.
  // Porównanie zawsze do średniej z POZOSTAŁYCH gier.
  const g = gry.find((x) => x.id === wybranaId) ?? gry[0];
  const poprzednie = gry.filter((x) => x.id !== g.id);
  const obecny = piecokat(g);
  const sredni = poprzednie.length ? piecokatSredni(poprzednie) : null;
  const wieczor = wieczory.find((w) => w.data === g.data);
  const czekaja = gry.filter((x) => x._lokalne).length;

  const naglowek = `<p class="zk-naglowek">
      <span class="zk-ikona">${ikonaZegarka(16)}</span>
      ${g === gry[0] ? 'Ostatnia gra' : 'Gra'}: <b>${krotkaData(g.data)}${g.godzina ? `, ${g.godzina}` : ''}</b>${g.zrodlo ? ` · ${bez(g.zrodlo)}` : ''}
      ${wieczor ? `<a href="#/podsumowanie/${g.data}">wieczór ›</a>` : ''}
    </p>
    ${gry.length > 1 ? `<div class="zk-dni" role="tablist" aria-label="Wybierz grę">${gry.map((x) =>
      `<button type="button" role="tab" class="zk-dzien" data-zegarek-wybierz="${x.id}" aria-selected="${x.id === g.id}">${krotkaData(x.data)}</button>`).join('')}</div>
    <p class="zk-co-tytul">Co się zmieniło względem pozostałych gier</p>
    ${coSieZmienilo(g, poprzednie)}
    <p class="staty-nota zk-legenda-zmian"><span class="plus">▲ zielony</span> lepiej, <span class="minus">▼ czerwony</span> gorzej,
      szary to zmiana stylu gry. Im mocniejszy kolor, tym większa zmiana.</p>` : ''}
    ${czekaja ? `<p class="staty-nota">Na tym telefonie: ${czekaja} ${czekaja === 1 ? 'raport czeka' : 'raporty czekają'} na wysłanie do bazy.</p>` : ''}`;

  const piec = `<div class="zk-piec">
      ${radar(obecny, sredni)}
      <p class="zk-legenda-radar"><span class="zk-l-obecny"></span>ta gra
        ${sredni ? `<span class="zk-l-sredni"></span>średnia z pozostałych (${poprzednie.length})` : ''}</p>
    </div>`;

  const uderzenia = grupaZ('🏸', 'Uderzenia', `
    <div class="grupa-st-kafle">
      ${kafelZ(g, poprzednie, 'zamachy', { n: 'zamachy łącznie', szeroki: true })}
      ${kafelZ(g, poprzednie, 'smecze', { n: 'smecze', h: g.czasGry ? `${z1(miara(g, 'smeczeNaMin'))} na minutę gry` : '' })}
      ${kafelZ(g, poprzednie, 'cleary', { n: 'cleary', h: 'wysoko i daleko na tył' })}
      ${kafelZ(g, poprzednie, 'lifty', { n: 'lifty', h: 'u Honora „Podbicia”' })}
      ${kafelZ(g, poprzednie, 'dropy', { n: 'dropy i inne znad głowy', h: 'szacunek: znad głowy − cleary − smecze', szac: true })}
      ${kafelZ(g, poprzednie, 'siatka', { n: 'gra przy siatce i obrona z dołu', h: 'szacunek: od dołu − lifty', szac: true })}
      ${kafelZ(g, poprzednie, 'inne', { n: 'płaskie i slajsy', h: 'u Honora „Inne”' })}
    </div>
    <p class="zk-podtytul">Forhend i bekhend</p>
    ${pasekUdzialow([{ n: 'Forhend', v: g.forhend, kl: 'zk-c1' }, { n: 'Bekhend', v: g.bekhend, kl: 'zk-c2' }])}
    <p class="zk-podtytul">Wysokość uderzenia</p>
    ${pasekUdzialow([{ n: 'Znad głowy', v: g.znadGlowy, kl: 'zk-c1' }, { n: 'Od dołu', v: g.odDolu, kl: 'zk-c2' }, { n: 'Płaskie i slajsy', v: g.inne, kl: 'zk-c3' }])}`);

  const progi = [['v0_50', '0-50'], ['v50_100', '50-100'], ['v100_150', '100-150'], ['v150_200', '150-200'], ['v200_250', '200-250'], ['v250', '250+']];
  const maxV = Math.max(1, ...progi.map(([k]) => g[k] ?? 0));
  const rozklad = progi.some(([k]) => g[k] != null) ? `<p class="zk-podtytul">Prędkość zamachów (km/h)</p>
    <ul class="zk-rozklad">${progi.map(([k, n]) => `<li><span>${n}</span><i><b style="width:${((g[k] ?? 0) / maxV) * 100}%"></b></i><em>${g[k] ?? 0}</em></li>`).join('')}</ul>` : '';
  const szybkosc = grupaZ('⚡', 'Szybkość i siła', `
    <div class="grupa-st-kafle">
      ${kafelZ(g, poprzednie, 'predkoscMax', { n: 'prędkość maks. zamachu', u: 'km/h' })}
      ${kafelZ(g, poprzednie, 'predkoscSr', { n: 'średnia prędkość', u: 'km/h' })}
      ${kafelZ(g, poprzednie, 'mocMax', { n: 'maks. siła uderzenia', u: 'm/s²' })}
      ${kafelZ(g, poprzednie, 'tempo', { n: 'częstotliwość zamachów', u: '/min', h: 'zamachów na minutę' })}
    </div>${rozklad}`);

  const cialo = grupaZ('❤️', 'Gra i ciało', `
    <div class="grupa-st-kafle">
      ${kafelZ(g, poprzednie, 'czasGry', { n: 'czas w grze', czas: true, h: g.czas ? `z ${mmss(g.czas)} treningu` : '' })}
      ${kafelZ(g, poprzednie, 'tetnoSr', { n: 'średnie tętno', u: 'ud./min', h: g.tetnoMax ? `maks. ${g.tetnoMax}` : '' })}
      ${kafelZ(g, poprzednie, 'najdluzszaWymiana', { n: 'najdłuższa wymiana', u: 'odbić' })}
      ${kafelZ(g, poprzednie, 'dlugieWymiany', { n: 'długie wymiany' })}
      ${kafelZ(g, poprzednie, 'kcal', { n: 'spalone kalorie', u: 'kcal', h: g.kcalAktywne ? `${g.kcalAktywne} aktywnie` : '' })}
      ${kafelZ(g, poprzednie, 'kroki', { n: 'kroki', h: g.dystans ? `${z1(g.dystans)} km` : '' })}
    </div>`);

  const TRENDY = [['smecze', 'Smecze'], ['predkoscMax', 'Prędkość maks.'], ['zamachy', 'Zamachy'], ['tetnoSr', 'Średnie tętno']];
  const chrono = [...gry].reverse();
  const trendy = grupaZ('📈', 'Trendy', gry.length < 2
    ? '<p class="staty-nota">Trend pojawi się od drugiego raportu. Zegarek pokazuje każdą grę osobno, tu zobaczysz je razem.</p>'
    : `<ul class="zk-trendy">${TRENDY.map(([k, n]) => {
      const w = chrono.map((x) => miara(x, k)).filter((x) => x != null);
      const sr = srednia(gry, k);
      return `<li><span>${n}</span>${iskra(w.map((x) => x - sr), 'var(--zielen)', { szer: 110, wys: 28 })}<b>${w.at(-1) ?? '·'}</b></li>`;
    }).join('')}</ul>`);

  const rek = rekordy(gry);
  const rekordyH = grupaZ('🏆', 'Rekordy', `<ul class="lista-prosta">${rek.map((r) =>
    `<li><span>${r.n}</span><b>${r.v}${r.u ? ` ${r.u}` : ''} <small class="cichy">${krotkaData(r.data)}</small></b></li>`).join('')}</ul>`);

  const lista = grupaZ('🗂', `Raporty (${gry.length})`, `<ul class="zk-lista">${gry.map((x) => `<li>
      <button type="button" class="zk-gra${x.id === g.id ? ' wybrana' : ''}" data-zegarek-wybierz="${x.id}">
        <b>${krotkaData(x.data)}${x.godzina ? ` ${x.godzina}` : ''}</b>
        <span>${x.zamachy ?? '·'} zamachów · ${x.smecze ?? '·'} smeczy · ${x.predkoscMax ?? '·'} km/h</span>
      </button>
      <button type="button" class="btn-ikona zk-usun" data-zegarek-edytuj="${x.id}" aria-label="Popraw raport z ${krotkaData(x.data)}">✎</button>
      <button type="button" class="btn-ikona zk-usun" data-zegarek-usun="${x.id}" aria-label="Usuń raport z ${krotkaData(x.data)}">✕</button>
    </li>`).join('')}</ul>
    <button class="btn btn-obrys szeroki" type="button" data-zegarek-dodaj>+ Dodaj raport z zegarka</button>`);

  const objasnienia = `<details class="staty-objasnienia">
    <summary>Skąd te liczby i co znaczą osie</summary>
    <p>Liczby pochodzą z raportu po grze w Honor Zdrowie. Zegarek pokazuje każdą grę osobno,
    apka łączy je w średnie, trendy i rekordy. Nazwy po polsku: „Podbicia” u Honora to lifty,
    „Przycisk zasilania” to Moc, „Przechwycenie” to Przechwyty (szybkie przejęcie lotki), „Przedłużone wymiany” to długie wymiany.
    Dropów i gry przy siatce zegarek nie liczy osobno, więc to szacunek z różnicy.</p>
    <ul class="lista-prosta">${OSIE.map((o) => `<li><span><b>${o.nazwa}</b> ${o.honor !== o.nazwa ? `<small class="cichy">(u Honora „${o.honor}”)</small>` : ''}<br><small>${o.opis}</small></span><b>${obecny[o.id] ?? '·'}</b></li>`).join('')}</ul>
    <p>Pięciokąt liczy apka według stałego wzoru, skalibrowanego do wykresu z zegarka, więc kolejne
    gry da się uczciwie porównać. Skala 0-100.</p>
  </details>`;

  return `${naglowek}${piec}${uderzenia}${szybkosc}${cialo}${trendy}${rekordyH}${lista}${objasnienia}`;
}

/** Podpina przyciski sekcji. `odswiez()` rysuje panel od nowa. */
export function podepnijZegarek(el, id, wieczory, odswiez) {
  el.querySelectorAll('[data-zegarek-wybierz]').forEach((b) =>
    b.addEventListener('click', () => odswiez(b.dataset.zegarekWybierz)));
  el.querySelectorAll('[data-zegarek-dodaj]').forEach((b) =>
    b.addEventListener('click', () => dodajRaport(id, { poZapisie: () => odswiez(), wieczory })));
  el.querySelectorAll('[data-zegarek-edytuj]').forEach((b) => b.addEventListener('click', () => {
    const gra = baza.gryZegarka().find((x) => x.id === b.dataset.zegarekEdytuj);
    if (gra) dodajRaport(id, { gra, poZapisie: () => odswiez(gra.id), wieczory });
  }));
  el.querySelectorAll('[data-zegarek-usun]').forEach((b) => b.addEventListener('click', async () => {
    const tak = await potwierdz('Usunąć raport?', 'Raport z zegarka zniknie z apki u wszystkich.', 'Tak, usuń');
    if (!tak) { odswiez(); return; }
    await baza.usunGreZegarka(b.dataset.zegarekUsun);
    komunikat('Raport usunięty');
    odswiez();
  }));
}

/* ------------------------------------------------------- dodawanie raportu */

const naSekundy = (t) => {
  const s = String(t ?? '').trim();
  if (!s) return null;
  const cz = s.split(':').map(Number);
  if (cz.some((x) => !Number.isFinite(x))) return null;
  return cz.reduce((a, x) => a * 60 + x, 0);
};

function formularz(gra) {
  const pole = (p) => {
    const v = gra[p.k];
    const wart = v == null ? '' : p.s ? mmss(v) : v;
    const wazne = WYMAGANE.includes(p.k);
    return `<label class="pole zk-pole${wazne && v == null ? ' zk-brak' : ''}">
      <span>${p.n}${p.u ? ` <small>(${p.u})</small>` : ''}</span>
      <input data-pole="${p.k}" ${p.s ? 'inputmode="numeric" placeholder="mm:ss"' : `type="number" inputmode="${p.ulamek ? 'decimal' : 'numeric'}" step="${p.ulamek ? '0.01' : '1'}" min="0"`}
        value="${wart}">
      ${p.h ? `<em>${p.h}</em>` : ''}
    </label>`;
  };
  return `<div class="pola-obok">
      <label class="pole"><span>Dzień gry</span><input type="date" data-meta="data" value="${gra.data ?? ''}"></label>
      <label class="pole"><span>Godzina</span><input type="time" data-meta="godzina" value="${gra.godzina ?? ''}"></label>
    </div>
    ${GRUPY.map((g) => `<p class="zk-podtytul">${g.nazwa}</p><div class="zk-pola">${g.pola.map(pole).join('')}</div>`).join('')}`;
}

/** Okno dodawania (albo poprawiania, gdy podasz `gra`) raportu z zegarka. */
export function dodajRaport(id, { gra = null, poZapisie = () => {}, wieczory = [] } = {}) {
  let szkic = gra ? { ...gra } : { gracz: id };
  const imie = bez(gracz(id).imie);
  const { el, zamknij } = arkusz({
    tytul: `${gra ? 'Popraw raport' : 'Raport z zegarka'}: ${imie}`,
    tresc: `
      ${gra ? '' : `<div class="zk-wgraj">
        <p>W <b>Honor Zdrowie</b> otwórz trening „Badminton w trybie sportowym”. Najlepiej:
        <b>Udostępnij</b>, zapisz obraz i wrzuć go tutaj. Mogą być też zwykłe zrzuty
        (góra raportu i „Typ uderzenia”), zaznacz kilka naraz.</p>
        <label class="btn btn-glowny szeroki zk-plik">${ikonaZegarka(18)} Wybierz zrzuty z zegarka
          <input type="file" accept="image/*" multiple data-zrzuty hidden></label>
        <div class="zk-postep" data-postep hidden><i></i><span>Pobieram silnik odczytu…</span></div>
        <button class="naglowek-link" type="button" data-recznie>albo wpisz liczby ręcznie</button>
      </div>`}
      <div data-formularz ${gra ? '' : 'hidden'}>
        <p class="staty-nota" data-info>${gra ? 'Popraw, co trzeba, i zapisz.' : ''}</p>
        <div data-pola>${gra ? formularz(szkic) : ''}</div>
      </div>`,
    stopka: '<button class="btn btn-glowny" type="button" data-zapisz-raport disabled>Zapisz raport</button>',
  });
  const zamk = el.querySelector('[data-zamknij]');
  if (zamk) { zamk.textContent = 'Anuluj'; zamk.className = 'btn btn-obrys'; }
  const przycisk = el.querySelector('[data-zapisz-raport]');
  const pokazFormularz = (info) => {
    el.querySelector('[data-formularz]').hidden = false;
    el.querySelector('[data-pola]').innerHTML = formularz(szkic);
    el.querySelector('[data-info]').innerHTML = info;
    przycisk.disabled = false;
  };
  if (gra) przycisk.disabled = false;

  el.querySelector('[data-recznie]')?.addEventListener('click', () => pokazFormularz('Wpisz liczby z raportu. Puste pola można zostawić.'));

  el.querySelector('[data-zrzuty]')?.addEventListener('change', async (e) => {
    const pliki = [...e.target.files];
    if (!pliki.length) return;
    const pasek = el.querySelector('[data-postep]');
    pasek.hidden = false;
    try {
      const { pola, meta } = await rozpoznaj(pliki, (p, opis) => {
        pasek.querySelector('i').style.width = `${Math.round(p * 100)}%`;
        pasek.querySelector('span').textContent = opis;
      });
      szkic = { ...szkic, ...meta, ...pola, gracz: id };
      const ile = Object.keys(pola).length;
      const brak = WYMAGANE.filter((k) => szkic[k] == null).map((k) => POLE[k].n.toLowerCase());
      pokazFormularz(`Odczytane pola: <b>${ile}</b>. Sprawdź liczby z raportem${brak.length ? `, brakuje: ${brak.join(', ')} (podświetlone)` : ''}.`);
    } catch (blad) {
      console.warn('Odczyt zrzutu nie wyszedł:', blad);
      pokazFormularz('Nie udało się odczytać zrzutu (może brak internetu). Wpisz liczby ręcznie.');
    } finally { pasek.hidden = true; }
  });

  przycisk.addEventListener('click', async () => {
    const wynik = { gracz: id };
    el.querySelectorAll('[data-meta]').forEach((i) => { if (i.value) wynik[i.dataset.meta] = i.value; });
    el.querySelectorAll('[data-pole]').forEach((i) => {
      const p = POLE[i.dataset.pole];
      const v = p.s ? naSekundy(i.value) : (i.value === '' ? null : Number(i.value));
      if (v !== null && Number.isFinite(v)) wynik[p.k] = v;
    });
    for (const k of ['zrodlo', 'hMoc', 'hAtak', 'hObrona', 'hTempo', 'hWytrz']) if (szkic[k] != null) wynik[k] = szkic[k];
    if (!wynik.data) { komunikat('Podaj dzień gry'); return; }
    if (gra && idGry(wynik) !== gra.id) baza.usunGreZegarka(gra.id);   // zmieniona data albo godzina
    przycisk.disabled = true;
    zamknij();
    const ok = await baza.zapiszGreZegarka(wynik);
    komunikat(ok ? 'Raport zapisany' : 'Raport zapisany na tym telefonie, do bazy wyśle się sam');
    poZapisie();
  });
}
