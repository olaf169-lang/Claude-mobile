/* ==========================================================================
   Dwa telefony, jeden wieczór.
   --------------------------------------------------------------------------
   Tak samo jak w Jaka to Melodia: bez własnego serwera, telefony spotykają
   się na publicznym brokerze MQTT. Różnica jest jedna i ważna: tu wszystko,
   co leci przez broker, jest zaszyfrowane (AES-GCM). Klucz siedzi tylko
   w kodzie QR, po znaku #, więc nie trafia nawet do serwera strony. Na
   brokerze widać jedynie losowy pokój i ciąg bajtów.

       plomien/<pokoj>/h   gospodarz → gość   (cały stan gry)
       plomien/<pokoj>/g   gość → gospodarz   (akcje)
   ========================================================================== */

import { KlientMqtt } from './mqtt.js';

export const BROKERY = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt',
];

const b64 = (bajty) => btoa(String.fromCharCode(...bajty)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const zB64 = (tekst) => Uint8Array.from(atob(tekst.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export function losowyPokoj() {
  return b64(crypto.getRandomValues(new Uint8Array(9)));
}
export function losowyKlucz() {
  return b64(crypto.getRandomValues(new Uint8Array(16)));
}

async function kluczAes(tekst) {
  return crypto.subtle.importKey('raw', zB64(tekst), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function zaszyfruj(klucz, obiekt) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const dane = new TextEncoder().encode(JSON.stringify(obiekt));
  const szyfr = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, klucz, dane));
  const calosc = new Uint8Array(iv.length + szyfr.length);
  calosc.set(iv);
  calosc.set(szyfr, iv.length);
  return b64(calosc);
}

async function odszyfruj(klucz, tekst) {
  const bajty = zB64(tekst);
  const jawne = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bajty.slice(0, 12) }, klucz, bajty.slice(12));
  return JSON.parse(new TextDecoder().decode(jawne));
}

export function adresDolaczenia({ pokoj, broker, klucz }) {
  const adres = new URL(location.href);
  adres.search = '';
  adres.hash = `#/d/${pokoj}/${broker}/${klucz}`;
  return adres.toString();
}

export function czytajZaproszenie(hash = location.hash) {
  const m = /^#\/d\/([\w-]+)\/(\d+)\/([\w-]+)$/.exec(hash);
  return m ? { pokoj: m[1], broker: Number(m[2]), klucz: m[3] } : null;
}

/**
 * Pokój: łączy się, słucha swojego tematu, nadaje na drugi i sam wznawia
 * łącze po zerwaniu (telefon w kieszeni, ekran zgaszony, przeskok sieci).
 */
export class Pokoj {
  /**
   * @param {object} o
   * @param {'h'|'g'} o.rola  h gospodarz, g gość
   */
  constructor({ pokoj, broker, klucz, rola }) {
    this.pokoj = pokoj;
    this.broker = broker;
    this.kluczTekst = klucz;
    this.rola = rola;
    this.klient = null;
    this.zamkniety = false;
    this.proba = 0;
    this.onWiadomosc = () => {};
    this.onStan = () => {};          // 'lacze' | 'ok' | 'zerwane'
  }

  get tematNadawania() { return `plomien/${this.pokoj}/${this.rola}`; }
  get tematOdbioru() { return `plomien/${this.pokoj}/${this.rola === 'h' ? 'g' : 'h'}`; }

  /** Gospodarz bez wskazanego brokera próbuje po kolei, aż któryś odpowie. */
  async otworz() {
    this.klucz = await kluczAes(this.kluczTekst);
    this.onStan('lacze');
    const kolejnosc = [this.broker ?? 0, ...BROKERY.keys()].filter((v, i, t) => t.indexOf(v) === i);
    let ostatniBlad;
    for (const nr of kolejnosc) {
      try {
        await this._polacz(nr);
        this.broker = nr;
        return nr;
      } catch (blad) {
        ostatniBlad = blad;
      }
    }
    this.onStan('zerwane');
    this._wznow();
    throw ostatniBlad;
  }

  async _polacz(nr) {
    const klient = new KlientMqtt({ adres: BROKERY[nr], klientId: `plm-${this.rola}-${Math.random().toString(36).slice(2, 9)}` });
    await klient.polacz(8000);
    klient.onWiadomosc = async (_temat, tresc) => {
      try { this.onWiadomosc(await odszyfruj(this.klucz, tresc)); } catch { /* nie nasze */ }
    };
    klient.onRozlaczenie = () => {
      if (this.zamkniety) return;
      this.onStan('zerwane');
      this._wznow();
    };
    klient.subskrybuj(this.tematOdbioru);
    this.klient = klient;
    this.proba = 0;
    this.onStan('ok');
  }

  _wznow() {
    clearTimeout(this._timer);
    const zwloka = Math.min(1000 * 2 ** this.proba, 10000);
    this.proba += 1;
    this._timer = setTimeout(async () => {
      if (this.zamkniety) return;
      this.onStan('lacze');
      try { await this._polacz(this.broker ?? 0); } catch { this._wznow(); }
    }, zwloka);
  }

  /** Po powrocie z tła sprawdzamy, czy łącze naprawdę żyje. */
  sprawdz() {
    if (this.zamkniety || !this.klucz) return;
    if (this.klient?.czyOdpowiada()) return;
    this.proba = 0;
    if (this.klient?.zywy) this.klient.zerwij();
    else this._wznow();
  }

  async nadaj(obiekt) {
    if (!this.klient?.zywy) return;
    this.klient.opublikuj(this.tematNadawania, await zaszyfruj(this.klucz, obiekt));
  }

  zamknij() {
    this.zamkniety = true;
    clearTimeout(this._timer);
    this.klient?.rozlacz();
  }
}
