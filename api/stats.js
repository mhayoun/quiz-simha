const crypto = require('crypto');
const { redis, EVENTS, day } = require('./_stats');
const { checkPass } = require('./_lib');
const HASH = '97fee24895818ff506eb4ba35d5d939e8202b13dcd99c03437d63cefbd598eba';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  let d = null; try { d = checkPass(auth); } catch (e) {}
  const okGoogle = d && d.adm === 'yelotag@gmail.com';
  /* mot de passe : seulement tant que la connexion Google n'est pas configurée */
  const key = String((req.query && req.query.key) || '');
  const okKey = !process.env.GOOGLE_CLIENT_ID && key && crypto.createHash('sha256').update(key).digest('hex') === HASH;
  if (!okGoogle && !okKey) return res.status(401).json({ error: 'accès refusé' });
  const days = Array.from({ length: 30 }, (_, i) => day(Date.now() - i * 864e5));
  try {
    const cmds = []; EVENTS.forEach(e => days.forEach(d => cmds.push(['GET', `ev:${e}:${d}`])));
    const out = await redis(cmds); let i = 0; const data = {};
    EVENTS.forEach(e => { data[e] = days.map(() => +((out[i++] || {}).result || 0)); });
    let log = [];
    try { const r = await redis([['LRANGE', 'log', 0, 199]]); log = ((r[0] || {}).result || []).map(x => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean); } catch (e) {}
    res.json({ days, data, log });
  } catch (e) { res.status(503).json({ error: 'stockage non configuré' }); }
};
