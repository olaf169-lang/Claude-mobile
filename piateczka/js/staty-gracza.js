/* ==========================================================================
   Statystyki gracza: JEDEN panel dla całej apki.

   Otwiera się tak samo z każdego miejsca: kafel „Twoje statystyki” i karta
   „Twoje miejsce” na Starcie, skrót tabeli, pełna tabela, ranking Formy.
   Wcześniej liczby siedziały w trzech miejscach pod trzema nazwami
   (Wyniki, Forma, Twoje staty) i każde pokazywało co innego
   (zgłoszone 2026-11-29). Teraz wszystko o jednej osobie jest tu:

   • Liczby:    tabela Debel / Singiel / Razem, wiersz pod wierszem,
   • Forma:     ELO obu trybów, przebieg, krzywa wieczoru,
   • Rywale:    z kim w parze i przeciw komu, znów Debel / Singiel / Razem,
   • Przydomki: wybór noszonego.
   ========================================================================== */

import { GRACZE, gracz, krotkaData } from './dane.js';
import { klasyfikacja, zbierz, miejsceGracza, krzywaWieczoru } from './liczenie.js';
import { ranking, poziomFormy, znaczekSerii, START } from './elo.js';
import { dymek } from './pomoc.js';
import { arkusz, bez, zeZnakiem, klasaSalda } from './ui.js';
import { iskra, kolorGracza } from './wykresy.js';
import { mojePrzydomki, godlo, historiaMvp, okresy } from './tytuly.js';
import { wybory as wyboryPrzydomkow } from './baza.js';
import { listaWyboru, podepnijWybor } from './wybor-przydomka.js';
import { ZDARZENIA, statystykiSezonu, ileSedziowanych, skutecznosc, wskazniki,
  sedziowaneGracza } from './sedzia.js';

export const ZAKLADKI = [
  { id: 'liczby', nazwa: 'Liczby' },
  { id: 'forma', nazwa: 'Forma' },
  { id: 'rywale', nazwa: 'Rywale' },
  { id: 'przydomki', nazwa: 'Przydomki' },
];

const KOLUMNY = [
  { id: 'debel', nazwa: 'Debel' },
  { id: 'singiel', nazwa: 'Singiel' },
  { id: 'razem', nazwa: 'Razem' },
];

const PUSTE = '<span class="cichy">·</span>';
const z1 = (x) => x.toFixed(1).replace('.', ',');
const proc = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : null);
const saldo = (w, p) => `<b class="${w > p ? 'plus' : w < p ? 'minus' : 'zero'}">${w}:${p}</b>`;

/** Wszystko, czego potrzebują zakładki, policzone raz. */
function policz(id, wieczory) {
  const sezonowe = wieczory.filter((w) => !w.towarzyski);
  const kol = {};
  for (const t of ['debel', 'singiel']) {
    const r = klasyfikacja(sezonowe, { tryb: t }).find((x) => x.id === id) ?? null;
    const elo = ranking(sezonowe, t).find((x) => x.id === id) ?? null;
    kol[t] = { r: r?.mecze ? r : null, miejsce: miejsceGracza(sezonowe, t, id), elo };
  }
  const razem = zbierz(sezonowe).get(id) ?? null;
  kol.razem = { r: razem?.mecze ? razem : null, miejsce: null, elo: null };

  const mvp = historiaMvp(sezonowe).filter((x) => x.mvp.gracze.includes(id)).length;
  const miesiace = okresy(sezonowe).filter((o) => !o.otwarty && o.zwyciezca?.id === id).length;
  return { sezonowe, kol, mvp, miesiace };
}

/* -------------------------------------------------------------- Liczby */

/* Wiersze tabeli. `f` dostaje kolumnę i zwraca HTML albo null (wtedy kropka).
   `tylko` ogranicza wiersz do trybów albo do kolumny Razem. */
function wiersze(d) {
  const kolejno = (r, f) => r.meczeKolejno.filter(f).length;
  return [
    { sekcja: 'Tabela' },
    { nazwa: 'Miejsce', tylko: 'tryby', f: (k) => k.miejsce
      ? `${k.miejsce.miejsce}.<small> z ${k.miejsce.ilu}</small>${strzalka(k.miejsce.zmiana)}` : null },
    { nazwa: 'Forma (ELO)', tylko: 'tryby', f: (k) => (k.elo && k.r)
      ? `${k.elo.rating}<small> ${poziomFormy(k.elo.dokladny).emoji}</small>` : null },
    { sekcja: 'Mecze' },
    { nazwa: 'Rozegrane', f: (k) => k.r.mecze },
    { nazwa: 'Bilans W:P', f: (k) => saldo(k.r.meczeW, k.r.meczeP)
      + (k.r.meczeR ? `<small> +${k.r.meczeR} rem.</small>` : '') },
    { nazwa: 'Skuteczność', f: (k) => proc(k.r.meczeW, k.r.mecze) },
    { nazwa: 'Bez straty seta', f: (k) => kolejno(k.r, (m) => m.wygrany && !m.trzySety) },
    { nazwa: 'Trzysetówki W:P', f: (k) => {
      const w = kolejno(k.r, (m) => m.trzySety && m.wygrany);
      const p = kolejno(k.r, (m) => m.trzySety && !m.wygrany && !m.remis);
      return w + p ? saldo(w, p) : '0';
    } },
    { sekcja: 'Sety' },
    { nazwa: 'Bilans W:P', f: (k) => saldo(k.r.setyW, k.r.setyP) },
    { nazwa: 'Skuteczność', f: (k) => proc(k.r.setyW, k.r.setyW + k.r.setyP) },
    { nazwa: 'Na przewagę', f: (k) => k.r.setyPrzewagaW },
    { nazwa: 'Rywal do 8 pkt', f: (k) => k.r.meczeKolejno.reduce((s, m) => s + (m.setyDoOsmiu ?? 0), 0) },
    { sekcja: 'Punkty' },
    { nazwa: 'Zdobyte', f: (k) => k.r.zdobyte },
    { nazwa: 'Stracone', f: (k) => k.r.stracone },
    { nazwa: 'Bilans', f: (k) => `<b class="${klasaSalda(k.r.roznica)}">${zeZnakiem(k.r.roznica)}</b>` },
    { nazwa: 'Średnio na set', f: (k) => {
      const sety = k.r.setyW + k.r.setyP;
      return sety ? z1(k.r.zdobyte / sety) : null;
    } },
    { nazwa: 'Najsłabszy set', f: (k) => k.r.najgorszyPrzegranySet },
    { sekcja: 'Serie' },
    { nazwa: 'Najdłuższa W', f: (k) => k.r.najdluzszaSeria },
    { nazwa: 'Teraz', f: (k) => (k.r.seria ? `<b class="plus">${k.r.seria} W</b>`
      : k.r.przegraneZRzedu ? `<b class="minus">${k.r.przegraneZRzedu} P</b>` : '0') },
    { nazwa: 'Najlepszy wieczór', f: (k) => {
      const naj = [...k.r.dni].sort((a, b) => b.w - a.w || (b.w - b.p) - (a.w - a.p))[0];
      return naj && naj.w ? `${saldo(naj.w, naj.p)}<small> ${krotkaData(naj.data)}</small>` : null;
    } },
    { sekcja: 'Obecność i tytuły' },
    { nazwa: 'Wieczory', f: (k) => k.r.wieczory },
    { nazwa: 'Meczów/wieczór', f: (k) => (k.r.wieczory ? z1(k.r.mecze / k.r.wieczory) : null) },
    { nazwa: 'MVP', tylko: 'razem', f: () => d.mvp },
    { nazwa: 'Gracz Miesiąca', tylko: 'razem', f: () => d.miesiace },
  ];
}

function strzalka(zmiana) {
  if (!zmiana) return '';
  return `<small class="${zmiana > 0 ? 'plus' : 'minus'}"> ${zmiana > 0 ? '▲' : '▼'}${Math.abs(zmiana)}</small>`;
}

function zakladkaLiczby(id, d, wieczory) {
  const komorka = (w, kolumna) => {
    const k = d.kol[kolumna.id];
    const pasuje = !w.tylko || (w.tylko === 'razem') === (kolumna.id === 'razem');
    if (!pasuje || !k.r) return `<td>${PUSTE}</td>`;
    const v = w.f(k);
    return `<td>${v === null || v === undefined ? PUSTE : v}</td>`;
  };
  const tabela = `<table class="staty-3">
    <thead><tr><th></th>${KOLUMNY.map((k) => `<th class="kol-${k.id}">${k.nazwa}</th>`).join('')}</tr></thead>
    <tbody>${wiersze(d).map((w) => (w.sekcja
      ? `<tr class="staty-sekcja"><th colspan="4">${w.sekcja}</th></tr>`
      : `<tr><th>${w.nazwa}</th>${KOLUMNY.map((k) => komorka(w, k)).join('')}</tr>`)).join('')}
    </tbody></table>`;
  const nieGral = KOLUMNY.filter((k) => k.id !== 'razem' && !d.kol[k.id].r).map((k) => k.nazwa.toLowerCase());

  return `${tabela}
    <p class="pomoc-nota">${nieGral.length ? `W ${nieGral.join(' i ')} jeszcze bez meczu, stąd kropki. ` : ''}
    <b>Na przewagę</b>: sety wygrane po grze na przewagi. <b>Rywal do 8 pkt</b>: wygrane sety,
    w których rywal zdobył najwyżej 8 punktów. <b>Najsłabszy set</b>: najmniej Twoich punktów
    w przegranym secie. <b>Teraz</b>: bieżąca seria wygranych (W) albo porażek (P).
    Razem to debel i singiel w jednej puli. Miejsca i Formy dla „razem” nie ma, bo to
    dwie osobne rozgrywki. Liczą się tylko mecze dograne do końca, bez wieczorów towarzyskich.</p>
    ${sedziowanie(id, wieczory)}`;
}

function sedziowanie(id, wieczory) {
  const zagr = statystykiSezonu(wieczory).get(id);
  if (!zagr || !zagr.razem) return '';
  const w = wskazniki(zagr);
  const ileMeczow = sedziowaneGracza(wieczory, id);
  const sedziowanych = ileSedziowanych(wieczory);
  const na = (x) => (ileMeczow ? z1(x / ileMeczow) : '0');
  return `<h4>Z sędziowania ${dymek('sedzia')}</h4>
    <div class="statystyki">
      <div><span>${w.winnery}</span><em>winnerów</em></div>
      <div><span>${w.bledy}</span><em>błędów</em></div>
      <div><span>${w.skutecznosc}%</span><em>skuteczność</em></div>
      <div><span>${na(w.winnery)}</span><em>winnerów/mecz</em></div>
      <div><span>${na(w.bledy)}</span><em>błędów/mecz</em></div>
      <div><span>${w.bilans > 0 ? '+' : ''}${w.bilans}</span><em>bilans</em></div>
    </div>
    <ul class="lista-prosta lista-zagran-staty">
      ${ZDARZENIA.map((z) => `<li><span>${z.ikona} ${z.nazwa}</span>
        <b class="${zagr[z.id] ? (z.dobre ? 'plus' : 'minus') : 'zero'}">${zagr[z.id]}</b></li>`).join('')}
      <li><span><b>Zagrania wygrywające</b></span><b class="plus">${skutecznosc(zagr).procent}%</b></li>
    </ul>
    <p class="pomoc-nota">Z ${ileMeczow} ${ileMeczow === 1 ? 'sędziowanego meczu' : 'sędziowanych meczów'} tej osoby
    (wszystkich sędziowanych: ${sedziowanych}). Asy: ${w.asy}, błędy serwisowe: ${w.bledySerwisowe}.
    Nie liczy się do tabeli ani do Formy.</p>`;
}

/* --------------------------------------------------------------- Forma */

function zakladkaForma(id, d) {
  const bloki = ['debel', 'singiel'].map((t) => {
    const k = d.kol[t];
    const nazwa = t === 'debel' ? 'Debel' : 'Singiel';
    if (!k.r || !k.elo) {
      return `<div class="forma-gracza"><div class="forma-gracza-gora">
        <span class="forma-gracza-tryb kol-${t}">${nazwa}</span><b class="cichy">·</b></div>
        <p class="pomoc-nota">Jeszcze bez dogranego meczu w tym trybie, rating stoi na ${START}.</p></div>`;
    }
    const h = k.elo.historia.map((p) => p.rating);
    const naj = Math.max(...h), min = Math.min(...h);
    const kiedy = (v) => k.elo.historia.find((p) => p.rating === v)?.data;
    const poz = poziomFormy(k.elo.dokladny);
    const znak = znaczekSerii(k.elo.seria);
    return `<div class="forma-gracza">
      <div class="forma-gracza-gora">
        <span class="forma-gracza-tryb kol-${t}">${nazwa}</span>
        <b>${k.elo.rating}</b>
        <span class="poziom-formy">${poz.emoji} ${poz.nazwa}</span>
        ${iskra(h.map((v) => v - START), kolorGracza(id), { szer: 96, wys: 30 })}
      </div>
      <ul class="lista-prosta">
        <li><span>Miejsce w Formie</span><b>${k.elo.miejsce}. z ${GRACZE.length}</b></li>
        <li><span>Po ostatnim dniu</span><b class="${klasaSalda(k.elo.zmiana)}">${k.elo.zmiana ? zeZnakiem(k.elo.zmiana) : '0'}</b></li>
        <li><span>Seria zwycięstw</span><b>${znak || k.elo.seria}</b></li>
        <li><span>Najwyżej w sezonie</span><b>${Math.round(naj)}${kiedy(naj) ? `<small> ${krotkaData(kiedy(naj))}</small>` : ''}</b></li>
        <li><span>Najniżej w sezonie</span><b>${Math.round(min)}${kiedy(min) ? `<small> ${krotkaData(kiedy(min))}</small>` : ''}</b></li>
      </ul>
    </div>`;
  }).join('');

  const k = krzywaWieczoru(d.sezonowe, id);
  const krzywa = k ? `<h4>Krzywa wieczoru</h4>
    <div class="krzywa">
      <div class="krzywa-kafel"><span>Pierwsza połowa</span><b>${k.wcz.proc}%</b><em>${k.wcz.w} z ${k.wcz.ile}</em></div>
      <div class="krzywa-kafel ${k.roznica >= 10 ? 'krzywa-gora' : k.roznica <= -10 ? 'krzywa-dol' : ''}">
        <span>Druga połowa</span><b>${k.poz.proc}%</b><em>${k.poz.w} z ${k.poz.ile}</em></div>
    </div>
    <p class="pomoc-nota">${k.roznica >= 10 ? 'Rozkręcasz się w trakcie wieczoru.'
      : k.roznica <= -10 ? 'Najlepiej grasz na początku, potem schodzi.'
        : 'Równe tempo przez cały wieczór.'} Skuteczność w pierwszej i drugiej połowie meczów
    wieczoru, z wieczorów z co najmniej 4 dogranymi meczami. Ciekawostka, nie liczy się nigdzie.</p>` : '';

  return `${bloki}
    <p class="pomoc-nota">Forma to rating ELO ${dymek('elo')}: rośnie za wygrane z mocniejszymi,
    spada za porażki ze słabszymi. Debel i singiel mają osobne. Nie liczy się do tabeli.</p>
    ${krzywa}
    <p><a class="naglowek-link" href="#/elo">Ranking Formy i szanse zestawień ›</a></p>`;
}

/* -------------------------------------------------------------- Rywale */

function zakladkaRywale(id, d) {
  const inni = new Set();
  for (const t of ['debel', 'singiel', 'razem']) {
    for (const [pid, b] of Object.entries(d.kol[t].r?.przeciwnicy ?? {})) if (b.w + b.p) inni.add(pid);
  }
  const kolejnosc = [...inni].sort((a, b) => {
    const s = (x) => { const q = d.kol.razem.r?.przeciwnicy[x]; return q ? q.w - q.p : 0; };
    return s(b) - s(a);
  });
  const przeciw = kolejnosc.length ? `<table class="staty-3">
    <thead><tr><th></th>${KOLUMNY.map((k) => `<th class="kol-${k.id}">${k.nazwa}</th>`).join('')}</tr></thead>
    <tbody>${kolejnosc.map((pid) => `<tr><th>${bez(gracz(pid).imie)}</th>${KOLUMNY.map((k) => {
      const b = d.kol[k.id].r?.przeciwnicy[pid];
      return `<td>${b && b.w + b.p ? saldo(b.w, b.p) : PUSTE}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table>`
    : '<p class="pusto">Brak dogranych meczów.</p>';

  const partnerzy = Object.entries(d.kol.debel.r?.partnerzy ?? {}).filter(([, b]) => b.w + b.p > 0)
    .sort((a, b) => (b[1].w - b[1].p) - (a[1].w - a[1].p));
  const wParze = partnerzy.length ? `<ul class="lista-prosta">${partnerzy.map(([pid, b]) =>
    `<li><span>${bez(gracz(pid).imie)}</span>${saldo(b.w, b.p)}</li>`).join('')}</ul>`
    : '<p class="pomoc-nota">Jeszcze bez debla.</p>';

  return `<h4>Przeciw komu (W:P)</h4>${przeciw}
    <p class="pomoc-nota">Na plus to Ty jesteś ich zmorą, na minus oni Twoją.</p>
    <h4>W parze z kim, debel (W:P)</h4>${wParze}`;
}

/* ------------------------------------------------------------ Przydomki */

function zakladkaPrzydomki(id, trafione, noszonyId, reczny) {
  return `${trafione.length > 1 ? `<h4>Twoje przydomki</h4>${listaWyboru({ id, trafione, noszonyId, reczny })}`
    : `<p class="pusto">${trafione.length ? 'Na razie łapiesz się na jeden przydomek, ten u góry.'
      : 'Jeszcze nic nie wpadło, zagraj kilka meczów.'}</p>`}
    <p class="pomoc-nota">Przydomki liczą się z wszystkich meczów, debla i singla razem.
    Za co są pozostałe, zobaczysz w <a href="#/tytuly">Przydomkach</a>.</p>`;
}

/* ---------------------------------------------------------------- panel */

/** Otwiera panel. `zakladka`: liczby / forma / rywale / przydomki. */
export function pokazStatystyki(id, wieczory, { zakladka = 'liczby' } = {}) {
  if (!id || !gracz(id)) return;
  const d = policz(id, wieczory);
  const { trafione, noszonyId, reczny } = mojePrzydomki(id, wieczory, wyboryPrzydomkow());
  const p = trafione.find((x) => x.id === noszonyId) ?? null;
  const panele = {
    liczby: () => zakladkaLiczby(id, d, wieczory),
    forma: () => zakladkaForma(id, d),
    rywale: () => zakladkaRywale(id, d),
    przydomki: () => zakladkaPrzydomki(id, trafione, noszonyId, reczny),
  };

  const a = arkusz({
    tytul: `${bez(gracz(id).imie)}: statystyki`,
    tresc: `
      <div class="szczegoly-przydomek">
        ${godlo(p?.id ?? null, { rozmiar: 60 })}
        <b>${p ? bez(p.nazwa) : 'Bez przydomka'}</b>
        <em>${p ? bez(p.haslo) : 'Jeszcze nic nie wpadło, zagraj kilka meczów'}</em>
      </div>
      <div class="zakladki zakladki-4" role="tablist" aria-label="Statystyki gracza">
        ${ZAKLADKI.map((z) => `<button class="zakladka" type="button" role="tab" data-zakladka="${z.id}">${z.nazwa}${
          z.id === 'przydomki' && trafione.length > 1 ? ` <i>${trafione.length}</i>` : ''}</button>`).join('')}
      </div>
      ${ZAKLADKI.map((z) => `<div class="zakladka-panel" role="tabpanel" data-panel="${z.id}">${panele[z.id]()}</div>`).join('')}`,
  });
  const pokaz = (nazwa) => {
    a.el.querySelectorAll('[data-zakladka]').forEach((b) =>
      b.setAttribute('aria-selected', String(b.dataset.zakladka === nazwa)));
    a.el.querySelectorAll('[data-panel]').forEach((pn) => { pn.hidden = pn.dataset.panel !== nazwa; });
  };
  pokaz(panele[zakladka] ? zakladka : 'liczby');
  a.el.querySelectorAll('[data-zakladka]').forEach((b) =>
    b.addEventListener('click', () => pokaz(b.dataset.zakladka)));
  // Po wyborze przydomka arkusz rysuje się od nowa; wracamy na tę samą zakładkę.
  podepnijWybor(a.el, () => pokazStatystyki(id, wieczory, { zakladka: 'przydomki' }));
}
