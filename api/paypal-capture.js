const { PRICE, CURRENCY, pp, makePass, body } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const { orderID } = body(req);
  if (!/^[A-Z0-9]{8,40}$/.test(orderID || '')) return res.status(400).json({ error: 'bad order' });
  try {
    const c = await pp('/v2/checkout/orders/' + orderID + '/capture');
    const cap = c && c.purchase_units && c.purchase_units[0] && c.purchase_units[0].payments && c.purchase_units[0].payments.captures && c.purchase_units[0].payments.captures[0];
    if (c.status !== 'COMPLETED' || !cap || cap.status !== 'COMPLETED' || cap.amount.value !== PRICE || cap.amount.currency_code !== CURRENCY)
      return res.status(402).json({ error: 'not paid' });
    res.json(makePass(orderID));
  } catch (e) { res.status(500).json({ error: 'server', detail: String(e && e.message || e).slice(0, 300) }); }
};
