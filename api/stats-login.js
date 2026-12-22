const { checkPass, body, b64, sign } = require('./_lib');
const ADMIN = 'yelotag@gmail.com';
/* GET : renvoie l'identifiant client Google (public). POST {credential} : vérifie le jeton Google et donne un accès d'un an. */
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const cid = process.env.GOOGLE_CLIENT_ID || '';
  if (req.method !== 'POST') return res.json({ clientId: cid });
  if (!cid) return res.status(503).json({ error: 'connexion Google non configurée' });
  const cred = String(body(req).credential || '');
  try {
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
    const j = await r.json();
    const ok = r.ok && j.aud === cid && /^(https:\/\/)?accounts\.google\.com$/.test(j.iss) && String(j.email_verified) === 'true' && String(j.email || '').toLowerCase() === ADMIN && +j.exp * 1000 > Date.now();
    if (!ok) return res.status(403).json({ error: 'Ce compte Google n’a pas accès aux statistiques.' });
    const p = b64(JSON.stringify({ adm: ADMIN, exp: Date.now() + 365 * 864e5 }));
    res.json({ token: p + '.' + sign(p) });
  } catch (e) { res.status(502).json({ error: 'vérification Google impossible' }); }
};
