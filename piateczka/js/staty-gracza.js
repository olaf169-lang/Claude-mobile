/* ==========================================================================
   Statystyki gracza: JEDEN panel dla całej apki.

   Otwiera się tak samo z każdego miejsca: kafel „Twoje statystyki” i karta
   „Twoje miejsce” na Starcie, skrót tabeli, pełna tabela, ranking Formy.
   Wcześniej liczby siedziały w trzech miejscach pod trzema nazwami
   (Wyniki, Forma, Twoje staty) i każde pokazywało co innego
   (zgłoszone 2026-11-29). Teraz wszystko o jednej osobie jest tu:

   • Liczby:    przełącznik Razem / Debel / Singiel i kafle w kartach tematycznych,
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
import { podsumowanieGracza } from './podsumowanie-gracza.js';
import { sekcjaZegarka, podepnijZegarek } from './zegarek-widok.js';
import { ZDARZENIA, statystykiSezonu, ileSedziowanych, skutecznosc, wskazniki,
  sedziowaneGracza } from './sedzia.js';

const KOLUMNY = [
  { id: 'debel', nazwa: 'Debel' },
  { id: 'singiel', nazwa: 'Singiel' },
  { id: 'razem', nazwa: 'Razem' },
];

const PUSTE = '<span class="cichy">·</span>';
const z1 = (x) => x.toFixed(1).replace('.', ',');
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

/* Liczby jednego trybu jako karty tematyczne z kafelkami. Wcześniej była tu
   jedna tabela Debel / Singiel / Razem z wierszami schowanymi pod przyciskiem
   na dole: czytało się ją źle i nie było widać, że coś jest schowane
   (zgłoszone 2026-11-29). Teraz przełącznik Razem / Debel / Singiel u góry,
   a pod nim wszystko widoczne, przewija się palcem. Krótkie podpowiedzi siedzą
   w samym kafelku, zamiast osobnej noty „co znaczą te liczby”. */

const TRYBY_STATY = [
  { id: 'razem', nazwa: 'Razem' },
  { id: 'debel', nazwa: 'Debel' },
  { id: 'singiel', nazwa: 'Singiel' },
];

function kafel({ v, l, h = '', pasek = null, klasa = '', szeroki = false }) {
  return `<div class="kafel-st${szeroki ? ' kafel-st-szeroki' : ''}${klasa ? ` ${klasa}` : ''}">
    <b class="kafel-st-v">${v ?? PUSTE}</b>
    <span class="kafel-st-l">${l}</span>
    ${pasek !== null ? `<span class="kafel-st-pasek" aria-hidden="true"><i style="width:${pasek}%"></i></span>` : ''}
    ${h ? `<em class="kafel-st-h">${h}</em>` : ''}
  </div>`;
}

function grupa(ikona, tytul, kafle) {
  return `<section class="grupa-st">
    <h4 class="grupa-st-tytul"><span aria-hidden="true">${ikona}</span>${tytul}</h4>
    <div class="grupa-st-kafle">${kafle.join('')}</div>
  </section>`;
}

const klasaW = (w, p) => (w > p ? 'kafel-plus' : w < p ? 'kafel-minus' : '');
const pr = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function liczbyTrybu(d, tryb) {
  const k = d.kol[tryb];
  const r = k.r;
  if (!r) {
    return `<p class="pusto">${tryb === 'singiel' ? 'Jeszcze bez dogranego singla.'
      : tryb === 'debel' ? 'Jeszcze bez dogranego debla.' : 'Jeszcze bez dogranego meczu.'}</p>`;
  }
  const kolejno = (f) => r.meczeKolejno.filter(f).length;
  const trzyW = kolejno((m) => m.trzySety && m.wygrany);
  const trzyP = kolejno((m) => m.trzySety && !m.wygrany && !m.remis);
  const sety = r.setyW + r.setyP;
  const naj = [...r.dni].sort((a, b) => b.w - a.w || (b.w - b.p) - (a.w - a.p))[0];
  const doOsmiu = r.meczeKolejno.reduce((s, m) => s + (m.setyDoOsmiu ?? 0), 0);

  // Pasek na górze: w trybie miejsce i Forma, w „razem” tytuły.
  const gora = tryb === 'razem'
    ? [kafel({ v: d.mvp, l: 'razy MVP wieczoru', klasa: d.mvp ? 'kafel-zloty' : '' }),
      kafel({ v: d.miesiace, l: d.miesiace === 1 ? 'raz Gracz Miesiąca' : 'razy Gracz Miesiąca', klasa: d.miesiace ? 'kafel-zloty' : '' })]
    : [kafel({
      v: k.miejsce ? `${MEDAL[k.miejsce.miejsce] ?? ''}${k.miejsce.miejsce}.<small> z ${k.miejsce.ilu}</small>${strzalka(k.miejsce.zmiana)}` : null,
      l: 'miejsce w tabeli', klasa: k.miejsce?.miejsce === 1 ? 'kafel-zloty' : '',
    }), kafel({
      v: k.elo ? `${k.elo.rating}<small> ${poziomFormy(k.elo.dokladny).emoji}</small>` : null,
      l: 'Forma', h: k.elo ? poziomFormy(k.elo.dokladny).nazwa : '',
    })];

  return `<div class="grupa-st-gora">${gora.join('')}</div>
    ${grupa('🏸', 'Mecze', [
      kafel({ v: `${r.meczeW}:${r.meczeP}`, l: 'wygrane : przegrane', h: `${r.mecze} rozegranych${r.meczeR ? `, ${r.meczeR} rem.` : ''}`, klasa: klasaW(r.meczeW, r.meczeP) }),
      kafel({ v: `${pr(r.meczeW, r.mecze)}%`, l: 'wygranych meczów', h: `${r.meczeW} z ${r.mecze}`, pasek: pr(r.meczeW, r.mecze) }),
      kafel({ v: kolejno((m) => m.wygrany && !m.trzySety), l: 'bez straty seta', h: 'wygrane do zera' }),
      kafel({ v: trzyW + trzyP ? `${trzyW}:${trzyP}` : '0', l: 'trzysetówki', h: 'W:P w meczach na 3 sety', klasa: klasaW(trzyW, trzyP) }),
    ])}
    ${grupa('🎯', 'Sety', [
      kafel({ v: `${r.setyW}:${r.setyP}`, l: 'wygrane : przegrane', h: `${sety} setów`, klasa: klasaW(r.setyW, r.setyP) }),
      kafel({ v: `${pr(r.setyW, sety)}%`, l: 'wygranych setów', h: `${r.setyW} z ${sety}`, pasek: pr(r.setyW, sety) }),
      kafel({ v: r.setyPrzewagaW, l: 'na przewagę', h: 'wygrane po grze na przewagi' }),
      kafel({ v: doOsmiu, l: 'rywal do 8 pkt', h: 'wygrane sety, rywal max 8' }),
    ])}
    ${grupa('💯', 'Punkty', [
      kafel({ v: zeZnakiem(r.roznica), l: 'bilans punktów', klasa: klasaW(r.roznica, 0), szeroki: true }),
      kafel({ v: r.zdobyte, l: 'zdobyte' }),
      kafel({ v: r.stracone, l: 'stracone' }),
      kafel({ v: sety ? z1(r.zdobyte / sety) : null, l: 'średnio na set' }),
      kafel({ v: r.najgorszyPrzegranySet, l: 'najsłabszy set', h: 'Twoje pkt w najgorzej przegranym' }),
    ])}
    ${grupa('🔥', 'Serie', [
      kafel({ v: r.seria ? `${r.seria} W` : r.przegraneZRzedu ? `${r.przegraneZRzedu} P` : '0', l: 'teraz',
        h: r.seria ? 'wygrane z rzędu' : r.przegraneZRzedu ? 'porażki z rzędu' : '', klasa: r.seria ? 'kafel-plus' : r.przegraneZRzedu ? 'kafel-minus' : '' }),
      kafel({ v: r.najdluzszaSeria, l: 'najdłuższa seria', h: 'wygranych z rzędu' }),
      kafel({ v: naj && naj.w ? `${naj.w}:${naj.p}` : null, l: 'najlepszy wieczór', h: naj && naj.w ? krotkaData(naj.data) : '', szeroki: true, klasa: 'kafel-plus' }),
    ])}
    ${grupa('📅', 'Obecność', [
      kafel({ v: r.wieczory, l: r.wieczory === 1 ? 'wieczór' : 'wieczorów' }),
      kafel({ v: r.wieczory ? z1(r.mecze / r.wieczory) : null, l: 'meczów na wieczór' }),
    ])}`;
}

const MEDAL = { 1: '🥇', 2: '🥈', 3: '🥉' };

function strzalka(zmiana) {
  if (!zmiana) return '';
  return `<small class="${zmiana > 0 ? 'plus' : 'minus'}"> ${zmiana > 0 ? '▲' : '▼'}${Math.abs(zmiana)}</small>`;
}

function sekcjaLiczby(id, d, wieczory, tryb) {
  return `<div class="tryby-st" role="tablist" aria-label="Rodzaj gry">
      ${TRYBY_STATY.map((t) => `<button class="tryb-st tryb-st-${t.id}" type="button" role="tab"
        data-tryb-staty="${t.id}" aria-selected="${t.id === tryb}">${t.nazwa}</button>`).join('')}
    </div>
    <div data-liczby-tresc>${liczbyTrybu(d, tryb)}</div>
    <p class="staty-nota">Liczą się tylko mecze dograne do końca, bez wieczorów towarzyskich.</p>
    ${sedziowanie(id, wieczory)}`;
}

function sedziowanie(id, wieczory) {
  const zagr = statystykiSezonu(wieczory).get(id);
  if (!zagr || !zagr.razem) return '';
  const w = wskazniki(zagr);
  const ileMeczow = sedziowaneGracza(wieczory, id);
  const na = (x) => (ileMeczow ? z1(x / ileMeczow) : '0');
  return `${grupa('🎙', `Z sędziowania <small>(${ileMeczow} ${ileMeczow === 1 ? 'mecz' : 'meczów'}, wszystkie tryby)</small>`, [
      kafel({ v: w.winnery, l: 'winnerów', h: `${na(w.winnery)} na mecz` }),
      kafel({ v: w.bledy, l: 'błędów', h: `${na(w.bledy)} na mecz` }),
      kafel({ v: `${w.skutecznosc}%`, l: 'skuteczność zagrań', pasek: w.skutecznosc }),
      kafel({ v: zeZnakiem(w.bilans), l: 'bilans zagrań', klasa: klasaW(w.bilans, 0) }),
      kafel({ v: w.asy, l: 'asy' }),
      kafel({ v: w.bledySerwisowe, l: 'błędy serwisowe' }),
    ])}
    <p class="staty-nota">Nie liczy się do tabeli ani do Formy. ${dymek('sedzia')}</p>`;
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
    <p class="staty-nota">${k.roznica >= 10 ? 'Rozkręcasz się w trakcie wieczoru.'
      : k.roznica <= -10 ? 'Najlepiej grasz na początku, potem schodzi.'
        : 'Równe tempo przez cały wieczór.'} Ciekawostka, nie liczy się nigdzie.</p>` : '';

  return `${bloki}
    <p class="staty-nota">Rośnie za wygrane, najmocniej z mocniejszymi. Nie liczy się do tabeli. ${dymek('elo')}</p>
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
    <p class="staty-nota">Na plus Ty jesteś ich zmorą, na minus oni Twoją.</p>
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

/* ------------------------------------------------------------ podsumowanie */

/** Karta na samej górze panelu: 3 mocne strony i 1-2 rzeczy do poprawy. */
function kartaPodsumowania(id, wieczory) {
  const p = podsumowanieGracza(id, wieczory);
  if (!p) return '';
  const lista = (l, klasa) => `<ul class="pods-lista ${klasa}">${l.map((x) =>
    `<li><b>${bez(x.t)}</b><span>${bez(x.d)}</span></li>`).join('')}</ul>`;
  return `<section class="pods">
    <h4 class="pods-tytul pods-tytul-plus">Mocne strony</h4>
    ${lista(p.mocne, 'pods-plus')}
    <h4 class="pods-tytul pods-tytul-uwaga">Do poprawy</h4>
    ${lista(p.doPoprawy, 'pods-uwaga')}
    <p class="pods-nota">Z liczb sezonu. Zmienia się z każdym nowym wieczorem.</p>
  </section>`;
}

/* ---------------------------------------------------------------- panel */

/* Jedna przewijana strona zamiast zakładek (wybór użytkownika 2026-11-29):
   Liczby, Forma, Rywale, Przydomki pod sobą. Na górze przyklejony pasek
   skrótów, który przewija do sekcji i podświetla tę, na której jesteś. */
const SEKCJE = [
  { id: 'liczby', nazwa: 'Liczby' },
  { id: 'zegarek', nazwa: 'Zegarek', tytul: 'Z zegarka' },
  { id: 'forma', nazwa: 'Forma' },
  { id: 'rywale', nazwa: 'Rywale' },
  { id: 'przydomki', nazwa: 'Przydomki' },
];

/** Otwiera panel. `zakladka`: sekcja, do której przewinąć (liczby / forma /
    rywale / przydomki). `tryb`: który tryb pokazać w Liczbach. */
export function pokazStatystyki(id, wieczory, { zakladka = 'liczby', tryb = 'razem', gra = null } = {}) {
  if (!id || !gracz(id)) return;
  const d = policz(id, wieczory);
  const { trafione, noszonyId, reczny } = mojePrzydomki(id, wieczory, wyboryPrzydomkow());
  const p = trafione.find((x) => x.id === noszonyId) ?? null;
  const tresci = {
    liczby: () => sekcjaLiczby(id, d, wieczory, TRYBY_STATY.some((t) => t.id === tryb) ? tryb : 'razem'),
    zegarek: () => sekcjaZegarka(id, wieczory, { gra }),
    forma: () => zakladkaForma(id, d),
    rywale: () => zakladkaRywale(id, d),
    przydomki: () => zakladkaPrzydomki(id, trafione, noszonyId, reczny),
  };

  const a = arkusz({
    tytul: `${bez(gracz(id).imie)}: statystyki`,
    tresc: `
      <div class="st-naglowek">
        ${godlo(p?.id ?? null, { rozmiar: 50 })}
        <div><b>${p ? bez(p.nazwa) : 'Bez przydomka'}</b>
        <em>${p ? bez(p.haslo) : 'Jeszcze nic nie wpadło, zagraj kilka meczów'}</em></div>
      </div>
      ${kartaPodsumowania(id, wieczory)}
      <nav class="st-skroty" aria-label="Sekcje statystyk">
        ${SEKCJE.map((z) => `<button type="button" data-skok="${z.id}">${z.nazwa}${
          z.id === 'przydomki' && trafione.length > 1 ? ` <i>${trafione.length}</i>` : ''}</button>`).join('')}
      </nav>
      ${SEKCJE.map((z) => `<section class="st-sekcja" data-sekcja="${z.id}">
        <h3 class="st-sekcja-tytul">${z.tytul ?? z.nazwa}</h3>${tresci[z.id]()}</section>`).join('')}`,
  });
  const zamknij = a.el.querySelector('[data-zamknij]');
  if (zamknij) zamknij.textContent = 'Zamknij';

  const przewijak = a.el.querySelector('.arkusz');
  const skroty = [...a.el.querySelectorAll('[data-skok]')];
  const zaznacz = (nazwa) => skroty.forEach((b) => b.setAttribute('aria-current', String(b.dataset.skok === nazwa)));
  const skocz = (nazwa, plynnie = true) => {
    const cel = a.el.querySelector(`[data-sekcja="${nazwa}"]`);
    if (!cel || !przewijak) return;
    const pasek = a.el.querySelector('.st-skroty').offsetHeight;
    przewijak.scrollTo({ top: cel.offsetTop - pasek - 6, behavior: plynnie ? 'smooth' : 'auto' });
    zaznacz(nazwa);
  };
  skroty.forEach((b) => b.addEventListener('click', () => skocz(b.dataset.skok)));
  // Podświetlenie bieżącej sekcji przy przewijaniu palcem.
  przewijak?.addEventListener('scroll', () => {
    const pasek = a.el.querySelector('.st-skroty').getBoundingClientRect().bottom;
    let biezaca = SEKCJE[0].id;
    for (const sk of a.el.querySelectorAll('[data-sekcja]')) {
      if (sk.getBoundingClientRect().top - pasek < 40) biezaca = sk.dataset.sekcja;
    }
    if (przewijak.scrollTop + przewijak.clientHeight >= przewijak.scrollHeight - 4) biezaca = SEKCJE.at(-1).id;
    zaznacz(biezaca);
  }, { passive: true });

  // Przełącznik Razem / Debel / Singiel podmienia tylko kafle, bez skakania.
  a.el.querySelectorAll('[data-tryb-staty]').forEach((b) => b.addEventListener('click', () => {
    a.el.querySelectorAll('[data-tryb-staty]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    a.el.querySelector('[data-liczby-tresc]').innerHTML = liczbyTrybu(d, b.dataset.trybStaty);
  }));

  zaznacz('liczby');
  if (zakladka !== 'liczby' && tresci[zakladka]) requestAnimationFrame(() => skocz(zakladka, false));
  // Po wyborze przydomka arkusz rysuje się od nowa i wraca do przydomków.
  podepnijWybor(a.el, () => pokazStatystyki(id, wieczory, { zakladka: 'przydomki' }));
  podepnijZegarek(a.el, id, wieczory, (gid = gra) => pokazStatystyki(id, wieczory, { zakladka: 'zegarek', gra: gid }));
}
