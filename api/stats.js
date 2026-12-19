const crypto = require('crypto');
const { redis, EVENTS, day } = require('./_stats');
const HASH = '97fee24895818ff506eb4ba35d5d939e8202b13dcd99c03437d63cefbd598eba';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = String((req.query && req.query.key) || '');
  if (crypto.createHash('sha256').update(key).digest('hex') !== HASH) return res.status(401).json({ error: 'mot de passe' });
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
