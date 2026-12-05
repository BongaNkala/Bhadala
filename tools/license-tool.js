#!/usr/bin/env node
/* Bhadala licence tool (vendor only. Never ship this file or the keys folder to customers).
   node tools/license-tool.js init                      create your key pair (once)
   node tools/license-tool.js issue --name "ACME" --email a@b.co --max 25 [--years 1 | --expires 2027-12-31 | --perpetual]
   node tools/license-tool.js verify <key>              check a key
   --plan monthly|yearly   shortcut: unlimited employees, expires in 1 month (+3 days grace) or 1 year (+7 days grace). Override with --grace N.
   --max 0 means unlimited employees. */
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), keyDir = path.join(root, 'keys'), privFile = path.join(keyDir, 'private.pem'), pubJs = path.join(root, 'license-public.js');
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
const [cmd, ...rest] = process.argv.slice(2);
const arg = (n) => { const i = rest.indexOf('--' + n); return i >= 0 ? rest[i + 1] : undefined; };
const die = (m) => { console.error('Error: ' + m); process.exit(1); };
if (cmd === 'init') {
  if (fs.existsSync(privFile) && !rest.includes('--force')) die('keys/private.pem already exists. Use --force to replace it (every licence key issued so far would stop working).');
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  fs.mkdirSync(keyDir, { recursive: true });
  fs.writeFileSync(privFile, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  fs.writeFileSync(pubJs, 'module.exports = `' + publicKey.export({ type: 'spki', format: 'pem' }) + '`;\n');
  console.log('Key pair created.\n  Private key: keys/private.pem  (KEEP SECRET. Back it up. Never commit or share it.)\n  Public key:  license-public.js (built into the app)\nRebuild the installer so it contains the new public key.');
} else if (cmd === 'issue') {
  if (!fs.existsSync(privFile)) die('No private key. Run: node tools/license-tool.js init');
  const plan = arg('plan'), name = arg('name'), email = arg('email') || '', max = parseInt(arg('max') ?? (plan ? '0' : ''), 10);
  if (!name || isNaN(max)) die('Usage: issue --name "Company" --email a@b.co --max 25 [--years 1 | --expires YYYY-MM-DD | --perpetual]');
  let expires = null;
  if (plan === 'monthly' || plan === 'yearly') { const d = new Date(); if (plan === 'monthly') d.setMonth(d.getMonth() + 1); else d.setFullYear(d.getFullYear() + 1); d.setDate(d.getDate() + (parseInt(arg('grace') ?? (plan === 'monthly' ? '3' : '7'), 10) || 0)); expires = d.toISOString().slice(0, 10); }
  else if (arg('expires')) expires = arg('expires'); else if (!rest.includes('--perpetual')) { const d = new Date(); d.setFullYear(d.getFullYear() + (parseFloat(arg('years')) || 1)); expires = d.toISOString().slice(0, 10); }
  const payload = { v: 1, name, email, max, edition: arg('edition') || (plan ? 'Bhadala Pro ' + (plan === 'yearly' ? 'Yearly' : 'Monthly') : max > 0 ? 'Up to ' + max + ' employees' : 'Unlimited employees'), expires, issued: new Date().toISOString().slice(0, 10) };
  const p = b64u(JSON.stringify(payload)), s = b64u(crypto.sign(null, Buffer.from(p), crypto.createPrivateKey(fs.readFileSync(privFile))));
  const key = 'BHD1-' + p + '.' + s;
  const log = path.join(keyDir, 'issued.csv'); if (!fs.existsSync(log)) fs.writeFileSync(log, 'issued,name,email,max,expires,key\n');
  fs.appendFileSync(log, [payload.issued, '"' + name + '"', email, max, expires || 'perpetual', key].join(',') + '\n');
  console.log('\nLicence for ' + name + ' (' + payload.edition + ', ' + (expires ? 'valid until ' + expires : 'perpetual') + ')\n\n' + key + '\n\n(Logged in keys/issued.csv)');
} else if (cmd === 'verify') {
  const k = (rest[0] || '').trim(); if (!k.startsWith('BHD1-')) die('Not a Bhadala key.');
  const [p, s] = k.slice(5).split('.');
  const pub = crypto.createPublicKey(require(pubJs));
  console.log(crypto.verify(null, Buffer.from(p), pub, unb64u(s)) ? 'VALID\n' + JSON.stringify(JSON.parse(unb64u(p).toString()), null, 2) : 'INVALID signature');
} else { console.log('Commands: init | issue | verify'); }
