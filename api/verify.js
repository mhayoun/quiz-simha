const { checkPass, body } = require('./_lib');
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const d = checkPass(body(req).token);
  res.json(d ? { ok: true, exp: d.exp } : { ok: false });
};
