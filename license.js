const crypto = require('crypto'), fs = require('fs'), path = require('path');
const { app } = require('electron');
const PUB = crypto.createPublicKey(require('./license-public.js'));
const FREE_EMPLOYEES = 3; // employees allowed without a licence
const kf = () => path.join(app.getPath('userData'), 'licence.key');
const unb64u = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
function parse(key) {
  key = String(key || '').trim().replace(/\s+/g, '');
  if (!key.startsWith('BHD1-')) throw new Error('That is not a Bhadala licence key.');
  const [p, s] = key.slice(5).split('.');
  if (!p || !s) throw new Error('The licence key is incomplete. Please paste the whole key.');
  let ok = false; try { ok = crypto.verify(null, Buffer.from(p), PUB, unb64u(s)); } catch {}
  if (!ok) throw new Error('This licence key is not valid. Please check it was copied exactly.');
  try { return JSON.parse(unb64u(p).toString('utf8')); } catch { throw new Error('This licence key is damaged.'); }
}
function status() {
  const base = { free: FREE_EMPLOYEES, tier: 'free', max: FREE_EMPLOYEES };
  let key; try { key = fs.readFileSync(kf(), 'utf8'); } catch { return base; }
  try {
    const d = parse(key), exp = d.expires ? new Date(d.expires + 'T23:59:59') : null;
    const info = { name: d.name, email: d.email, edition: d.edition, expires: d.expires || null };
    if (exp && exp < new Date()) return { ...base, ...info, tier: 'expired' };
    return { ...base, ...info, tier: 'licensed', max: d.max > 0 ? d.max : 1000000 };
  } catch { return base; }
}
function activate(key) {
  try { const d = parse(key); const exp = d.expires ? new Date(d.expires + 'T23:59:59') : null; if (exp && exp < new Date()) throw new Error('This licence expired on ' + d.expires + '. Please request a renewal.');
    fs.writeFileSync(kf(), String(key).trim()); return { ok: true, status: status() }; } catch (e) { return { ok: false, error: e.message }; }
}
function remove() { try { fs.unlinkSync(kf()); } catch {} return status(); }
module.exports = { status, activate, remove, FREE_EMPLOYEES };
