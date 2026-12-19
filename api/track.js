const { redis, EVENTS, day } = require('./_stats');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const list = [].concat((b && b.e) || []).filter(e => EVENTS.includes(e)).slice(0, 6);
  if (!list.length) return res.status(204).end();
  const k = day(Date.now());
  try {
    const h = req.headers || {};
    const dec = v => { try { return decodeURIComponent(String(v || '')); } catch (e) { return String(v || ''); } };
    const row = JSON.stringify({ t: Date.now(), c: String(h['x-vercel-ip-country'] || '').slice(0, 2), r: dec(h['x-vercel-ip-country-region']).slice(0, 40), city: dec(h['x-vercel-ip-city']).slice(0, 60), e: list });
    await redis([...list.flatMap(e => [['INCR', `ev:${e}:${k}`], ['EXPIRE', `ev:${e}:${k}`, 60 * 60 * 24 * 400]]), ['LPUSH', 'log', row], ['LTRIM', 'log', 0, 199]]);
  } catch (e) { /* stockage pas encore configuré */ }
  res.status(204).end();
};
