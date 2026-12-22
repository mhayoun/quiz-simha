const crypto = require('crypto');
const PRICE = '50.00', CURRENCY = 'ILS', DAYS = 30;
const base = () => process.env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
async function ppToken() {
  const auth = Buffer.from(process.env.PAYPAL_CLIENT_ID + ':' + process.env.PAYPAL_SECRET).toString('base64');
  const r = await fetch(base() + '/v1/oauth2/token', { method: 'POST', headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' });
  const j = await r.json();
  if (!j.access_token) throw new Error('auth: ' + (j.error || r.status) + ' ' + (j.error_description || '') + ' [env=' + (process.env.PAYPAL_ENV || 'sandbox(default)') + ', id=' + !!process.env.PAYPAL_CLIENT_ID + ', secret=' + !!process.env.PAYPAL_SECRET + ']');
  return j.access_token;
}
async function pp(path, body) {
  const t = await ppToken();
  const r = await fetch(base() + path, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return r.json();
}
const b64 = s => Buffer.from(s).toString('base64url');
const sign = p => crypto.createHmac('sha256', process.env.TOKEN_SECRET).update(p).digest('base64url');
function makePass(orderId) {
  const exp = Date.now() + DAYS * 864e5;
  const p = b64(JSON.stringify({ o: orderId, exp }));
  return { token: p + '.' + sign(p), exp };
}
function checkPass(token) {
  const [p, s] = String(token || '').split('.');
  if (!p || !s) return null;
  const good = sign(p);
  if (s.length !== good.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(good))) return null;
  const d = JSON.parse(Buffer.from(p, 'base64url').toString());
  return d.exp > Date.now() ? d : null;
}
function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}
module.exports = { PRICE, CURRENCY, pp, makePass, checkPass, body, b64, sign };
