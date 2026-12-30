// Brauzerlər arasında birbaşa əlaqə (WebRTC). PeerJS yalnız kodla bir-birini tapmaq üçündür.
// Ulduz quruluşu: otağı açan hamıya bağlıdır, hesablamanı o aparır. Bir otaqda 10 nəfərə qədər.
import { makeInput } from './physics.js';
import { t } from './i18n.js';

const PREFIX = 'masin-futbolu-v3-';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // oxşar simvollar (0/O, 1/I/L) yoxdur
export const CODE_LEN = 6;
const REDUNDANT = 16; // hər paket son 16 girişi daşıyır, itki hiss olunmur

export const cleanCode = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LEN);
function makeCode() { return Array.from(crypto.getRandomValues(new Uint8Array(CODE_LEN)), v => ABC[v % ABC.length]).join(''); }

const q8 = v => Math.round(Math.max(-1, Math.min(1, v)) * 100);
// Qonaq öz proqnozunda da məhz göndərilən (yuvarlaqlaşmış) dəyəri istifadə etməlidir
export function quantize(i) { i.th = q8(i.th) / 100; i.st = q8(i.st) / 100; return i; }

export function packInputs(hist) {
  const n = Math.min(REDUNDANT, hist.length), d = new DataView(new ArrayBuffer(6 + n * 3));
  d.setUint8(0, 1); d.setUint32(1, hist.length ? hist[hist.length - 1].seq : 0); d.setUint8(5, n);
  for (let k = 0; k < n; k++) {
    const i = hist[hist.length - n + k].i, o = 6 + k * 3;
    d.setInt8(o, q8(i.th)); d.setInt8(o + 1, q8(i.st));
    d.setUint8(o + 2, (i.jump ? 1 : 0) | (i.boost ? 2 : 0) | (i.drift ? 4 : 0) | (i.reset ? 8 : 0) | (Math.round(i.roll) + 1) << 4);
  }
  return d.buffer;
}
export function unpackInputs(buf) {
  const d = new DataView(buf), r = []; if (buf.byteLength < 6) return r;
  const last = d.getUint32(1), n = Math.min(d.getUint8(5), (buf.byteLength - 6) / 3 | 0);
  for (let k = 0; k < n; k++) {
    const o = 6 + k * 3, b = d.getUint8(o + 2), i = makeInput();
    i.th = Math.max(-1, Math.min(1, d.getInt8(o) / 100)); i.st = Math.max(-1, Math.min(1, d.getInt8(o + 1) / 100));
    i.jump = b & 1; i.boost = b >> 1 & 1; i.drift = b >> 2 & 1; i.reset = b >> 3 & 1; i.roll = Math.min(1, (b >> 4 & 3) - 1);
    r.push({ seq: last - n + 1 + k, i });
  }
  return r;
}

// Ev sahibində hər qonağın girişləri: hər addımda biri işlənir
export class InputQueue {
  constructor() { this.q = []; this.ack = 0; this.top = 0; this.last = makeInput(); this.high = 0; }
  push(list) { for (const e of list) if (e.seq > this.top) { this.top = e.seq; this.q.push(e); } if (this.q.length > 60) this.q.splice(0, this.q.length - 10); }
  next() {
    // Növbə uzun müddət dolu qalırsa, gecikmə yığılmasın deyə bir giriş atlanır
    this.high = this.q.length > 3 ? this.high + 1 : 0;
    if (this.q.length > 10) this.q.splice(0, this.q.length - 4);
    else if (this.high > 30) { this.q.shift(); this.high = 0; }
    const e = this.q.shift();
    if (e) { this.last = e.i; this.ack = e.seq; }
    return this.last;
  }
}

const now = () => performance.now();

// Bir qarşı tərəf: etibarlı kanal (conn) + itkiyə dözümlü sürətli kanal (fast)
class Link {
  constructor(net, conn) {
    this.net = net; this.conn = conn; this.queue = new InputQueue(); this.ping = 0; this.lastRx = now(); this.up = false; this.dead = false; this.slot = -1;
    conn.on('open', () => {
      const f = this.fast = conn.peerConnection.createDataChannel('fast', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 });
      f.binaryType = 'arraybuffer'; f.onmessage = e => net.later(() => this.receive(e.data));
      const go = () => { if (this.dead || this.up || net.dead) return; this.up = true; this.lastRx = now(); net.linkUp(this); };
      if (f.readyState === 'open') go(); else f.onopen = go;
    });
    conn.on('data', d => {
      let m; try { m = JSON.parse(typeof d === 'string' ? d : new TextDecoder().decode(d)); } catch { return; }
      if (!m || typeof m !== 'object' || this.dead) return;
      this.lastRx = now();
      if (m.t === 'full') net.fail(t('Bu otaq doludur.'));
      else if (m.t === 'bye') this.drop(t('Rəqib oyundan çıxdı.'));
      else net.on.msg(this, m);
    });
    conn.on('close', () => this.drop(this.up ? t('Rəqiblə əlaqə kəsildi.') : errText('timeout')));
    conn.on('error', () => this.drop(this.up ? t('Rəqiblə əlaqə kəsildi.') : errText('timeout')));
  }
  receive(buf) {
    if (this.dead || !(buf instanceof ArrayBuffer) || !buf.byteLength) return;
    this.lastRx = now(); const type = new Uint8Array(buf)[0], net = this.net;
    if (type === 1 && net.host) this.queue.push(unpackInputs(buf));
    else if (type === 2 && !net.host && buf.byteLength % 4 === 0) { const f = new Float32Array(buf); net.on.state(f.subarray(2), f[1]); }
    else if (type === 3) { new Uint8Array(buf)[0] = 4; this.raw(buf); }
    else if (type === 4 && buf.byteLength === 16) { const r = now() - new Float64Array(buf)[1]; this.ping = this.ping ? this.ping * .8 + r * .2 : r; }
  }
  raw(b) { if (this.fast?.readyState === 'open' && this.fast.bufferedAmount < 60000) try { this.fast.send(b); } catch { /* bağlanır */ } }
  send(o) { if (this.conn.open) try { this.conn.send(JSON.stringify(o)); } catch { /* bağlanır */ } }
  drop(reason) { if (this.dead) return; this.dead = true; this.net.linkDown(this, reason); setTimeout(() => this.conn.close(), 300); }
}

export class Net {
  // on: { join(link), leave(link, reason), msg(link, obj), state(arr, ack), close(reason) }
  constructor(on) { this.on = on; this.host = false; this.links = []; this.max = 1; this.dead = false; this.sim = null; }
  get ping() { return this.links.reduce((a, l) => Math.max(a, l.ping), 0); }

  createRoom(max, ready, tries = 0) {
    this.host = true; this.max = max;
    const code = makeCode(), peer = this.peer = new Peer(PREFIX + code, { debug: 0 });
    peer.on('open', () => { if (!this.dead) ready(code); });
    peer.on('connection', c => {
      if (this.dead || this.links.length >= this.max) { c.on('open', () => { c.send(JSON.stringify({ t: 'full' })); setTimeout(() => c.close(), 500); }); return; }
      this.links.push(new Link(this, c));
    });
    // Kod işlək qalsın deyə tapışma xidməti ilə əlaqə bərpa olunur
    peer.on('disconnected', () => setTimeout(() => { if (!this.dead && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500));
    peer.on('error', e => {
      if (this.dead) return;
      if (e.type === 'unavailable-id' && tries < 4) { peer.destroy(); this.createRoom(max, ready, tries + 1); return; }
      if (!this.links.some(l => l.up) && e.type !== 'peer-unavailable' && e.type !== 'webrtc') this.fail(errText(e.type));
    });
  }
  joinRoom(code) {
    const peer = this.peer = new Peer({ debug: 0 });
    peer.on('open', () => { if (!this.dead && !this.links.length) this.links.push(new Link(this, peer.connect(PREFIX + code, { reliable: true, serialization: 'raw' }))); });
    peer.on('error', e => { if (!this.links.some(l => l.up)) this.fail(errText(e.type)); });
    this.timer = setTimeout(() => { if (!this.links.some(l => l.up)) this.fail(errText('timeout')); }, 20000);
  }
  linkUp(l) { clearTimeout(this.timer); this.on.join(l); }
  linkDown(l, reason) {
    this.links = this.links.filter(x => x !== l);
    if (this.dead) return;
    if (!this.host) this.fail(reason); else if (l.up) this.on.leave(l, reason);
  }

  // Sınaq üçün süni gecikmə və itki: net.sim = { delay: 50, jitter: 10, loss: 0.05 }
  later(f) { const s = this.sim; if (!s) return f(); if (Math.random() < s.loss) return; setTimeout(f, s.delay + Math.random() * (s.jitter || 0)); }

  sendInputs(hist) { this.links[0]?.raw(packInputs(hist)); }
  sendState(world) {
    if (this.buf?.length !== world.size + 2) this.buf = new Float32Array(world.size + 2);
    const f = this.buf; new Uint8Array(f.buffer)[0] = 2; world.write(f.subarray(2));
    for (const l of this.links) if (l.slot >= 0) { f[1] = l.queue.ack; l.raw(f); }
  }
  send(o, except) { for (const l of this.links) if (l !== except && l.up) l.send(o); }
  pulse() { // saniyədə bir: gecikmə ölçüsü və səssiz qırılmanın tutulması
    const f = new Float64Array(2); new Uint8Array(f.buffer)[0] = 3; f[1] = now();
    for (const l of [...this.links]) { l.raw(f.buffer); if (l.up && now() - l.lastRx > 7000) l.drop(t('Rəqiblə əlaqə kəsildi.')); }
  }
  fail(reason) { if (this.dead) return; this.close(); this.on.close(reason); }
  close() {
    if (this.dead) return; this.dead = true; clearTimeout(this.timer);
    this.send({ t: 'bye' }); const p = this.peer; setTimeout(() => p?.destroy(), 250);
  }
}

function errText(type) {
  switch (type) {
    case 'peer-unavailable': return t('Belə otaq tapılmadı. Kodu yoxla və otağın hələ açıq olduğuna bax.');
    case 'browser-incompatible': return t('Bu brauzer birbaşa əlaqəni dəstəkləmir. Chrome, Edge və ya Safari ilə aç.');
    case 'timeout': case 'webrtc': return t('Birbaşa əlaqə qurulmadı. Şəbəkə bunu bloklaya bilər: başqa internetlə (məsələn, evdəki Wi-Fi) yoxla.');
    default: return t('Qoşulma xidmətinə çatmaq olmadı. İnterneti yoxla və yenidən cəhd et.');
  }
}
