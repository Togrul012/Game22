// Profilin ehtiyat nüsxəsi: Google Drive, fayl və ya 6 simvolluq kod ilə başqa cihaza keçirmək.
// Google üçün index.html-də window.MF_GOOGLE-a OAuth Client ID yazılmalıdır. Oyun yalnız öz gizli qovluğunu (appDataFolder) görür, başqa fayllara çıxışı yoxdur.
import { me, dump, restore, save, watch } from './profile.js';
import { cleanCode, CODE_LEN } from './net.js';

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata', FILE = 'nitro-profil.json', API = 'https://www.googleapis.com/', PRE = 'nitro-firtinasi-profil-';
export const googleOn = () => typeof window.MF_GOOGLE === 'string' && window.MF_GOOGLE.length > 20;
export const cloud = { state: 'off', at: 0, onChange: null }; // off, wait, on, old (icazənin vaxtı bitib), err
let token = '', until = 0, client = null, fileId = '', timer = 0, own = false, busy = false;
const set = s => { cloud.state = s; cloud.onChange?.(); };
function script() { return window.google?.accounts?.oauth2 ? Promise.resolve() : new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'https://accounts.google.com/gsi/client'; e.onload = ok; e.onerror = () => { e.remove(); no(new Error('net')); }; document.head.append(e); }); }
export const warm = () => { if (googleOn() && navigator.onLine) script().catch(() => {}); }; // əvvəlcədən yüklənir ki, basanda brauzer Google pəncərəsini bloklamasın
function login() { return new Promise((ok, no) => { client = google.accounts.oauth2.initTokenClient({ client_id: window.MF_GOOGLE, scope: SCOPE, callback: r => { if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) no(new Error('denied')); else { token = r.access_token; until = Date.now() + (r.expires_in - 60) * 1000; ok(); } }, error_callback: e => no(new Error(e?.type || 'closed')) }); client.requestAccessToken({ prompt: '' }); }); }
async function api(path, o = {}) { const r = await fetch(API + path, { ...o, headers: { Authorization: 'Bearer ' + token, ...o.headers } }); if (r.status === 401) { token = ''; throw new Error('old'); } if (!r.ok) throw new Error('http' + r.status); return r; }
async function find() { const l = await (await api('drive/v3/files?spaces=appDataFolder&fields=files(id)&orderBy=modifiedTime%20desc&q=' + encodeURIComponent(`name='${FILE}'`))).json(); fileId = l.files?.[0]?.id || ''; return fileId ? (await api(`drive/v3/files/${fileId}?alt=media`)).json() : null; }
async function upload() {
  const d = dump(), body = JSON.stringify(d); d.data.cl = d.at;
  if (!fileId) fileId = (await (await api('drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: FILE, parents: ['appDataFolder'] }) })).json()).id;
  await api(`upload/drive/v3/files/${fileId}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); me.cl = d.at; own = true; save(); own = false; cloud.at = d.at; set('on');
}
// choose(uzaq profil): 'cloud' Google-dakını yüklə, 'here' bu cihazdakını yaz, null heç nə etmə
export async function connect(choose) {
  if (busy) return false; busy = true; set('wait');
  try { await script(); if (!token || Date.now() > until) await login(); const far = await find(); if (far?.data?.made && far.at !== me.cl) { const c = await choose(far); if (c === 'cloud') { far.data.cl = far.at; return restore(far); } if (c !== 'here') { set('off'); return false; } } if (!me.made) { set('off'); return false; } await upload(); return true; } catch (e) { set(e.message === 'net' || e.message.startsWith('http') ? 'err' : 'off'); return false; } finally { busy = false; }
}
watch(() => { if (own || cloud.state !== 'on') return; clearTimeout(timer); timer = setTimeout(async () => { if (busy) return; if (Date.now() > until) { set('old'); return; } busy = true; try { await upload(); } catch (e) { set(e.message === 'old' ? 'old' : 'err'); } finally { busy = false; } }, 6000); });

// ---------- Fayl ----------
export function saveFile() { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(dump())], { type: 'application/json' })); a.href = u; a.download = 'nitro-firtinasi-profil.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
export async function readFile(f) { try { if (f.size > 200000) return null; const o = JSON.parse(await f.text()); return o?.app === 'nitro' && o.data?.made ? o : null; } catch { return null; } }

// ---------- Kod ilə köçürmə: iki cihaz birbaşa danışır ----------
let peer = null; export function stopCode() { peer?.destroy(); peer = null; }
export function giveCode(done) { stopCode(); const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', code = Array.from(crypto.getRandomValues(new Uint8Array(CODE_LEN)), v => ABC[v % ABC.length]).join(''); return new Promise((ok, no) => { const p = peer = new Peer(PRE + code, { debug: 0 }); p.on('open', () => ok(code)); p.on('error', () => no(new Error('net'))); p.on('connection', c => c.on('open', () => { c.send(JSON.stringify(dump())); setTimeout(() => { if (peer === p) stopCode(); done(); }, 1500); })); }); }
export function takeCode(raw) { stopCode(); const code = cleanCode(raw); return new Promise(ok => { if (code.length !== CODE_LEN) { ok(null); return; } const p = peer = new Peer({ debug: 0 }), end = v => { clearTimeout(h); if (peer === p) stopCode(); ok(v); }, h = setTimeout(() => end(null), 15000); p.on('error', () => end(null)); p.on('open', () => p.connect(PRE + code, { reliable: true }).on('data', s => { try { const o = JSON.parse(s); end(o?.app === 'nitro' && o.data?.made ? o : null); } catch { end(null); } })); }); }
export { restore };
