const { redis, EVENTS, day } = require('./_stats');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const list = [].concat((b && b.e) || []).filter(e => EVENTS.includes(e)).slice(0, 6);
  if (!list.length) return res.status(204).end();
  const k = day(Date.now());
  try {
    await redis(list.flatMap(e => [['INCR', `ev:${e}:${k}`], ['EXPIRE', `ev:${e}:${k}`, 60 * 60 * 24 * 400]]));
  } catch (e) { /* stockage pas encore configuré */ }
  res.status(204).end();
};
