// Server (bölgə) seçimi və otaq siyahısı. Öz serverimiz yoxdur: hər bölgənin nömrələnmiş yerləri var, otaq birinci boş yeri tutur,
// siyahı isə həmin yerlərə birbaşa sual göndərib açıq otaqları yığır. Oyunun özü yenə iki cihaz arasında birbaşa gedir.
import { cleanName } from './data.js';

export const PREFIX = 'nitro-v29-', SLOTS = 24, cleanRoom = s => (typeof s === 'string' ? s.replace(/[\s\u0000-\u001f]+/g, ' ').trim().slice(0, 24) : '');
// id, ad, ehtiyat ötürücünün yeri (birbaşa əlaqə alınmayanda)
export const REGIONS = [['eu', 'Avropa (Almaniya)', 'eu'], ['az', 'Azərbaycan və Qafqaz', 'eu'], ['tr', 'Türkiyə', 'eu'], ['ru', 'Rusiya', 'eu'], ['as', 'Asiya', 'eu'], ['am', 'Amerika', 'us']];
export function homeRegion() { // ilk dəfə: cihazın saat qurşağına görə
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; if (/Baku|Tbilisi|Yerevan/.test(z)) return 1; if (/Istanbul/.test(z)) return 2;
  if (/Moscow|Samara|Volgograd|Saratov|Yekaterinburg|Omsk|Novosibirsk|Krasnoyarsk|Irkutsk|Vladivostok|Kaliningrad|Minsk/.test(z)) return 3; return /^America/.test(z) ? 5 : /^(Asia|Australia|Pacific)/.test(z) ? 4 : 0;
}
export const peerOpts = r => ({ debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, { urls: `turn:${REGIONS[r][2]}-0.turn.peerjs.com:3478`, username: 'peerjs', credential: 'peerjsp' }], iceCandidatePoolSize: 1, sdpSemantics: 'unified-plan' } });
export const roomId = (r, n) => PREFIX + REGIONS[r][0] + '-' + n;
// Dəvət linkinin quyruğu: bölgə.yer.açar
export function parseLink(h) { const a = /^#([a-z]{2})\.(\d{1,2})\.([a-z0-9]{4})$/.exec(h || ''), r = a ? REGIONS.findIndex(q => q[0] === a[1]) : -1; return r < 0 || +a[2] < 1 || +a[2] > SLOTS ? null : { r, n: +a[2], key: a[3] }; }
export const makeKey = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join('');
const now = () => performance.now(), int = (v, m) => (Number.isInteger(v) && v >= 0 && v < m ? v : 0);

export class Lobby {
  // on(): siyahı və ya vəziyyət dəyişdi. state: '' | open | off
  constructor(r, on) {
    this.r = r; this.on = on; this.rooms = new Map(); this.ask = new Map(); this.state = ''; this.round = 0; this.dead = false;
    const p = this.peer = new Peer(peerOpts(r)); p.on('open', () => { if (this.dead) return; this.state = 'open'; this.scan(); });
    p.on('error', e => { if (this.dead) return; const m = /-(\d+)$/.exec(e.message || ''); if (e.type === 'peer-unavailable') { if (m) this.drop(+m[1]); return; } if (e.type !== 'webrtc' && this.state !== 'open') { this.state = 'off'; on(); } });
    p.on('disconnected', () => setTimeout(() => { if (!this.dead && !p.destroyed && p.disconnected) p.reconnect(); }, 1500));
    this.timer = setInterval(() => this.beat(), 1000); this.at = now();
  }
  get list() { return [...this.rooms.values()].filter(q => q.info && !q.info.v).sort((a, b) => a.n - b.n); }
  get busy() { return this.state === '' || this.round < 1; }
  scan() { // boş görünən yerlər yoxlanır, açıq otaqlarla əlaqə isə qalır
    if (this.dead || this.peer.disconnected) return; this.at = now(); const top = Math.min(SLOTS, Math.max(6, ...[...this.rooms.keys()].map(n => n + 4)));
    for (let n = 1; n <= top; n++) if (!this.rooms.has(n) && !this.ask.has(n)) this.probe(n);
  }
  probe(n) {
    const c = this.peer.connect(roomId(this.r, n), { reliable: true, serialization: 'raw', metadata: { q: 1 } }); if (!c) return; const e = { n, c, t: now(), info: null, ping: 0 }; this.ask.set(n, e);
    c.on('data', d => {
      let m; try { m = JSON.parse(typeof d === 'string' ? d : new TextDecoder().decode(d)); } catch { return; } if (this.dead || !m || typeof m !== 'object') return; e.rx = now();
      if (m.q === 'p') { const r = now() - e.s; e.ping = e.ping ? e.ping * .6 + r * .4 : r; this.on(); return; }
      if (m.q !== 'i') return; const first = !e.info; e.info = { h: cleanRoom(m.h) || '?', o: cleanName(m.o), k: int(m.k, 5), a: int(m.a, 200), l: int(m.l + 1, 100) - 1, p: int(m.p, 11), x: int(m.x, 11), v: m.v ? 1 : 0 }; this.ask.delete(n); this.rooms.set(n, e); if (first) this.hit(e); this.on();
    });
    c.on('close', () => this.drop(n)); c.on('error', () => this.drop(n));
  }
  hit(e) { e.s = now(); try { e.c.send('{"q":"p"}'); } catch { /* bağlanır */ } }
  drop(n) { const e = this.rooms.get(n) || this.ask.get(n); if (!e) return; this.ask.delete(n); const had = this.rooms.delete(n); try { e.c.close(); } catch { /* bağlıdır */ } if (had && !this.dead) this.on(); }
  beat() {
    if (this.dead) return; const t = now(); for (const e of [...this.ask.values()]) if (t - e.t > 6500) this.drop(e.n);
    for (const e of [...this.rooms.values()]) { if (t - (e.rx || t) > 7000) this.drop(e.n); else this.hit(e); }
    if (this.state === 'open' && !this.round && (t - this.at > 2600 || !this.ask.size)) { this.round = 1; this.on(); } if (this.state === 'open' && t - this.at > (this.rooms.size ? 9000 : 3000)) this.scan() /* siyahı boşdursa, tez-tez yoxlanır */; if (this.state === '' && t - this.at > 12000) { this.state = 'off'; this.on(); }
  }
  // keep: eyni qoşulma ilə otağa girmək olsun deyə tapışma əlaqəsi saxlanır
  close(keep) { if (this.dead) return null; this.dead = true; clearInterval(this.timer); for (const e of [...this.rooms.values(), ...this.ask.values()]) try { e.c.close(); } catch { /* bağlıdır */ } if (keep && !this.peer.destroyed && this.peer.open) return this.peer; this.peer.destroy(); return null; }
}
