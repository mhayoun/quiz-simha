// Compteurs anonymes (Upstash Redis via Vercel Storage)
const URL_ = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
let tcp = null;
async function redisTcp(cmds) {
  const { createClient } = require('redis');
  if (!tcp) { tcp = createClient({ url: process.env.REDIS_URL || process.env.KV_URL }); tcp.on('error', () => {}); await tcp.connect(); }
  const out = [];
  for (const c of cmds) out.push({ result: await tcp.sendCommand(c.map(String)) });
  return out;
}
async function redis(cmds) {
  if ((!URL_() || !TOK()) && (process.env.REDIS_URL || process.env.KV_URL)) return redisTcp(cmds);
  if (!URL_() || !TOK()) throw new Error('no-store');
  const r = await fetch(URL_() + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOK(), 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  return r.json();
}
const EVENTS = ['visit', 'start', 'finish', 'paywall', 'paid', 'install',
  'th_hanouka', 'th_bday', 'th_pourim', 'th_tubishvat',
  'lang_he', 'lang_fr', 'lang_en',
  'bank_1', 'bank_2', 'bank_3', 'bank_4', 'bank_5', 'bank_6', 'bank_p1', 'bank_p2', 'bank_p3', 'bank_p4', 'bank_p5', 'bank_p6', 'bank_t1', 'bank_t2', 'bank_t3', 'bank_t4', 'bank_t5', 'bank_t6'];
const day = (d) => new Date(d).toISOString().slice(0, 10);
module.exports = { redis, EVENTS, day };
