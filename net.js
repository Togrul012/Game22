// Brauzerlər arasında birbaşa əlaqə (WebRTC). PeerJS yalnız kodla bir-birini tapmaq üçündür.
// Ulduz quruluşu: otağı açan hamıya bağlıdır, hesablamanı o aparır. Bir otaqda 10 nəfərə qədər.
import { makeInput } from './physics.js';
import { t } from './i18n.js';
import { SLOTS, peerOpts, roomId, makeKey } from './lobby.js';


export const CODE_LEN = 6;
const REDUNDANT = 16; // hər paket son 16 girişi daşıyır, itki hiss olunmur

export const cleanCode = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LEN);


const q8 = v => Math.round(Math.max(-1, Math.min(1, v)) * 100);
// Qonaq öz proqnozunda da məhz göndərilən (yuvarlaqlaşmış) dəyəri istifadə etməlidir
export function quantize(i) { i.th = q8(i.th) / 100; i.st = q8(i.st) / 100; return i; }

export function packInputs(hist, ep = 0) { // ep: xəritənin nömrəsi. Xəritə dəyişəndə köhnə paketlər yeni oyuna qarışmır
  const n = Math.min(REDUNDANT, hist.length), d = new DataView(new ArrayBuffer(6 + n * 4));
  d.setUint8(0, 1); d.setUint32(1, hist.length ? hist[hist.length - 1].seq : 0); d.setUint8(5, n | (ep & 7) << 5);
  for (let k = 0; k < n; k++) {
    const i = hist[hist.length - n + k].i, o = 6 + k * 4;
    d.setInt8(o, q8(i.th)); d.setInt8(o + 1, q8(i.st));
    d.setUint8(o + 2, (i.jump ? 1 : 0) | (i.boost ? 2 : 0) | (i.drift ? 4 : 0) | (i.reset ? 8 : 0) | (Math.round(i.roll) + 1) << 4); d.setUint8(o + 3, (i.up ? 1 : 0) | (i.dn ? 2 : 0) | (i.man ? 4 : 0) | (i.bk ? 8 : 0));
  }
  return d.buffer;
}
export function unpackInputs(buf) {
  const d = new DataView(buf), r = []; if (buf.byteLength < 6) return r;
  const last = d.getUint32(1), n = Math.min(d.getUint8(5) & 31, (buf.byteLength - 6) / 4 | 0);
  for (let k = 0; k < n; k++) {
    const o = 6 + k * 4, b = d.getUint8(o + 2), i = makeInput();
    i.th = Math.max(-1, Math.min(1, d.getInt8(o) / 100)); i.st = Math.max(-1, Math.min(1, d.getInt8(o + 1) / 100));
    i.jump = b & 1; i.boost = b >> 1 & 1; i.drift = b >> 2 & 1; i.reset = b >> 3 & 1; i.roll = Math.min(1, (b >> 4 & 3) - 1); const e = d.getUint8(o + 3); i.up = e & 1; i.dn = e >> 1 & 1; i.man = e >> 2 & 1; i.bk = e >> 3 & 1;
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
    this.high = this.q.length > 2 ? this.high + 1 : 0;
    if (this.q.length > 10) this.q.splice(0, this.q.length - 4);
    else if (this.high > 40) { this.q.shift(); this.high = 0; }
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
      const go = () => { if (this.dead || this.up || net.dead) return; this.up = true; this.born = this.lastRx = now(); net.linkUp(this); const w = this.wait; this.wait = []; for (const m of w || []) net.on.msg(this, m); };
      if (f.readyState === 'open') go(); else f.onopen = go;
    });
    conn.on('data', d => {
      let m; try { m = JSON.parse(typeof d === 'string' ? d : new TextDecoder().decode(d)); } catch { return; }
      if (!m || typeof m !== 'object' || this.dead) return;
      this.lastRx = now();
      if (m.t === 'full') net.fail(t('Bu otaq doludur.'), true); else if (m.t === 'gone') net.fail(t('Bu otaq artıq bağlanıb.'), true); else if (m.t === 'kick' && !net.host) net.fail(t('Otağın sahibi səni otaqdan çıxardı.'), true);
      else if (m.t === 'bye') this.drop(t('Dostun oyundan çıxdı.'), 'bye');
      else if (!this.up) { if ((this.wait ||= []).length < 20) this.wait.push(m); } // ikinci kanal hələ açılmayıb: mesaj itmir, növbədə gözləyir
      else net.on.msg(this, m);
    });
    conn.on('close', () => this.drop(this.up ? t('Dostunla əlaqə kəsildi.') : errText('timeout')));
    conn.on('error', () => this.drop(this.up ? t('Dostunla əlaqə kəsildi.') : errText('timeout')));
  }
  receive(buf) {
    if (this.dead || !(buf instanceof ArrayBuffer) || !buf.byteLength) return;
    this.lastRx = now(); const type = new Uint8Array(buf)[0], net = this.net;
    if (type === 1 && net.host) { if (buf.byteLength > 5 && new Uint8Array(buf)[5] >> 5 === (net.ep & 7)) this.queue.push(unpackInputs(buf)); }
    else if (type === 2 && !net.host && buf.byteLength % 4 === 0) { if (new Uint8Array(buf)[1] !== (net.ep & 7)) return; const f = new Float32Array(buf); net.on.state(f.subarray(2), f[1]); }
    else if (type === 5 && !net.host && buf.byteLength % 4 === 0 && new Uint8Array(buf)[1] === (net.ep & 7)) net.on.props?.(new Float32Array(buf));
    else if (type === 3) { new Uint8Array(buf)[0] = 4; this.raw(buf); }
    else if (type === 4 && buf.byteLength === 16) { const r = now() - new Float64Array(buf)[1]; this.ping = this.ping ? this.ping * .8 + r * .2 : r; }
  }
  raw(b) { if (this.fast?.readyState === 'open' && this.fast.bufferedAmount < 60000) try { this.fast.send(b); } catch { /* bağlanır */ } }
  send(o) { if (this.conn.open) try { this.conn.send(JSON.stringify(o)); } catch { /* bağlanır */ } }
  drop(reason, bye) { if (this.dead) return; this.dead = true; this.net.linkDown(this, reason, bye); setTimeout(() => this.conn.close(), 300); }
}

export class Net {
  // on: { join(link), leave(link, reason), msg(link, obj), state(arr, ack), close(reason) }
  constructor(on) { this.on = on; this.host = false; this.links = []; this.max = 1; this.dead = false; this.sim = null; this.ep = 0; this.key = ''; this.room = null; this.eyes = []; }
  get ping() { return this.links.reduce((a, l) => Math.max(a, l.ping), 0); }

  // Otaq bölgənin birinci boş yerini tutur, kod lazım deyil. about(): siyahıda görünən məlumat
  createRoom(reg, max, about, ready, n = 1) {
    this.host = true; this.max = max; this.about = about; this.key ||= makeKey(); if (this.soft) this.redo = () => this.createRoom(reg, max, about, ready);
    const peer = this.peer = new Peer(roomId(reg, n), peerOpts(reg)); clearTimeout(this.timer); this.timer = setTimeout(() => { if (!this.room) this.fail(errText('')); }, 20000);
    peer.on('open', () => { if (this.dead || this.room) return; clearTimeout(this.timer); this.room = { r: reg, n }; ready(); });
    peer.on('connection', c => {
      if (c.metadata?.q) { // siyahıya baxan adam: yalnız otağın məlumatı göndərilir
        if (this.dead || this.eyes.length > 15) { c.on('open', () => c.close()); return; } this.eyes.push(c); const gone = () => { this.eyes = this.eyes.filter(x => x !== c); };
        c.on('open', () => this.tell(c)); c.on('data', () => { try { c.send('{"q":"p"}'); } catch { /* bağlanır */ } }); c.on('close', gone); c.on('error', gone); return;
      }
      if (this.dead || this.links.length >= this.max) { c.on('open', () => { c.send(JSON.stringify({ t: 'full' })); setTimeout(() => c.close(), 500); }); return; }
      this.links.push(new Link(this, c));
    });
    // Kod işlək qalsın deyə tapışma xidməti ilə əlaqə bərpa olunur
    peer.on('disconnected', () => setTimeout(() => { if (!this.dead && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500));
    peer.on('error', e => {
      if (this.dead) return;
      if (e.type === 'unavailable-id' && !this.room) { peer.destroy(); if (n < SLOTS) this.createRoom(reg, max, about, ready, n + 1); else this.fail(t('Bu serverdə boş yer qalmayıb. Başqa server seç.')); return; }
      if (!this.room && e.type !== 'peer-unavailable' && e.type !== 'webrtc') { if ((this.tries = (this.tries || 0) + 1) > 4) return this.fail(errText(e.type)); setTimeout(() => { if (!this.dead && !this.room) { peer.destroy(); this.createRoom(reg, max, about, ready, n); } }, 600); }
    });
  }
  tell(c) { const m = JSON.stringify({ q: 'i', ...this.about() }); for (const e of c ? [c] : this.eyes) if (e.open) try { e.send(m); } catch { /* bağlanır */ } }
  // old: siyahının açıq əlaqəsi varsa, yenidən tapışmağa vaxt getmir
  joinRoom(reg, n, old = null) {
    const peer = this.peer = old || new Peer(peerOpts(reg)), go = () => { if (!this.dead && !this.links.length) this.links.push(new Link(this, peer.connect(roomId(reg, n), { reliable: true, serialization: 'raw' }))); }; this.retry = go; const slow = k => setTimeout(() => { const l = this.links[0]; if (!this.dead && l && !l.up && k === (this.again || 0)) l.drop(errText('timeout')); }, 11000); slow(0); this.slow = slow; if (old) { old.removeAllListeners('error'); old.removeAllListeners('open'); go(); }
    peer.on('open', () => { if (!this.links.some(l => l.up)) { for (const l of this.links) { l.dead = true; try { l.conn.close(); } catch { /* bağlıdır */ } } this.links = []; go(); } });
    peer.on('error', e => { if (this.dead || peer !== this.peer) return;
      if (['network', 'disconnected', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && !this.links.some(l => l.up) && (this.tries = (this.tries || 0) + 1) < 5) { // tapışma xidməti bir anlıq itibsə, səssizcə təkrar yoxlanır
        setTimeout(() => { if (this.dead || peer !== this.peer || this.links.some(l => l.up)) return; if (peer.destroyed) { this.links = []; clearTimeout(this.timer); this.joinRoom(reg, n); } else if (peer.disconnected) peer.reconnect(); }, 500); return; } if (e.type === 'peer-unavailable' && !String(e.message).endsWith(roomId(reg, n))) return; /* siyahının gecikmiş cavabı: boş yer */ if (!this.links.some(l => l.up)) this.fail(errText(e.type)); });
    this.timer = setTimeout(() => { if (!this.links.some(l => l.up)) this.fail(errText('timeout')); }, 28000);
  }
  linkUp(l) { clearTimeout(this.timer); this.on.join(l); }
  linkDown(l, reason, bye) {
    this.links = this.links.filter(x => x !== l);
    if (this.dead) return;
    if (!this.host && !l.up && !bye && this.retry && !this.peer?.destroyed && (this.again = (this.again || 0) + 1) < 3) { setTimeout(() => { if (!this.dead && !this.links.length) { this.retry(); this.slow(this.again); } }, 500); return; } // birbaşa əlaqə ilk cəhddə qurulmaya bilər: özü təkrar yoxlayır
    if (!this.host) this.fail(reason, bye); else if (l.up) this.on.leave(l, reason);
  }

  // Sınaq üçün süni gecikmə və itki: net.sim = { delay: 50, jitter: 10, loss: 0.05 }
  later(f) { const s = this.sim; if (!s) return f(); if (Math.random() < s.loss) return; setTimeout(f, s.delay + Math.random() * (s.jitter || 0)); }

  sendInputs(hist) { this.links[0]?.raw(packInputs(hist, this.ep)); }
  sendProps(f) { const b = new Uint8Array(f.buffer); b[0] = 5; b[1] = this.ep & 7; for (const l of this.links) if (l.slot >= 0 || l.watch) l.raw(f); }
  sendState(world) {
    if (this.buf?.length !== world.size + 2) this.buf = new Float32Array(world.size + 2);
    const f = this.buf; world.write(f.subarray(2)); { const b = new Uint8Array(f.buffer); b[0] = 2; b[1] = this.ep & 7; }
    for (const l of this.links) if (l.slot >= 0 || l.watch) { if (l.lite && (l.odd = !l.odd)) continue; f[1] = l.queue.ack; l.raw(f); }
  }
  send(o, except) { for (const l of this.links) if (l !== except && l.up) l.send(o); }
  pulse() { // saniyədə bir: gecikmə ölçüsü və səssiz qırılmanın tutulması
    const f = new Float64Array(2); new Uint8Array(f.buffer)[0] = 3; f[1] = now();
    if (now() - (this.beat || 0) > 2500) for (const l of this.links) l.lastRx = now(); this.beat = now(); // cihazın özü donmuşdusa, qarşı tərəf günahkar deyil
    if (this.host) this.tell(); for (const l of [...this.links]) { l.raw(f.buffer); if (l.up && now() - l.lastRx > (now() - l.born < 45000 ? 25000 : 9000)) l.drop(t('Dostunla əlaqə kəsildi.')); }
  }
  // soft: oyun artıq gedir, otaq arxada açılır. Alınmasa, oyun dayanmır, bir azdan yenə yoxlanır
  fail(reason, bye) { if (this.dead) return; if (this.soft) { clearTimeout(this.timer); this.peer?.destroy(); this.tries = 0; this.timer = setTimeout(() => { if (!this.dead && !this.room) this.redo?.(); }, 20000); return; } this.close(); this.on.close(reason, bye); }
  close() {
    if (this.dead) return; this.dead = true; clearTimeout(this.timer);
    this.send({ t: 'bye' }); for (const c of this.eyes) c.close(); const p = this.peer; setTimeout(() => p?.destroy(), 250);
  }
}

function errText(type) {
  switch (type) {
    case 'peer-unavailable': return t('Bu otaq artıq bağlanıb.');
    case 'browser-incompatible': return t('Bu brauzer birbaşa əlaqəni dəstəkləmir. Chrome, Edge və ya Safari ilə aç.');
    case 'timeout': case 'webrtc': return t('Birbaşa əlaqə qurulmadı. Şəbəkə bunu bloklaya bilər: başqa internetlə (məsələn, evdəki Wi-Fi) yoxla.');
    default: return t('Qoşulma xidmətinə çatmaq olmadı. İnterneti yoxla və yenidən cəhd et.');
  }
}
