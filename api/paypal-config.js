const { PRICE, CURRENCY } = require('./_lib');
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ clientId: process.env.PAYPAL_CLIENT_ID || '', price: PRICE, currency: CURRENCY });
};
