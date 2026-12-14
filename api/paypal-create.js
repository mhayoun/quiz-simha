const { PRICE, CURRENCY, pp } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const o = await pp('/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{ description: 'Quiz Simha – 6 à 10 équipes, 30 jours', amount: { currency_code: CURRENCY, value: PRICE } }],
      application_context: { shipping_preference: 'NO_SHIPPING', brand_name: 'Quiz Simha' }
    });
    if (!o.id) return res.status(500).json({ error: 'create failed', detail: JSON.stringify(o).slice(0, 300) });
    res.json({ id: o.id });
  } catch (e) { res.status(500).json({ error: 'server', detail: String(e && e.message || e).slice(0, 300) }); }
};
