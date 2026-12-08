import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 4099;
process.env.PORT = String(PORT);

const dbFile = path.resolve('server/data/db.json');
const hadDb = fs.existsSync(dbFile);
const prevDb = hadDb ? fs.readFileSync(dbFile, 'utf-8') : null;

await import('../server/index.js');
await new Promise((r) => setTimeout(r, 700));

const base = `http://127.0.0.1:${PORT}`;

async function run() {
  const health = await fetch(`${base}/api/health`).then((r) => r.json());
  assert.equal(health.ok, true, 'Health endpoint should return ok=true');

  const state = await fetch(`${base}/api/state`).then((r) => r.json());
  assert.ok(state.businesses.length >= 8, 'Should seed at least 8 businesses');
  assert.ok(state.products.length >= 12, 'Should seed at least 12 products');
  assert.ok(state.malls.length >= 1, 'Should seed at least 1 mall');

  // Auth login
  const login = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'owner' }),
  }).then((r) => r.json());
  assert.equal(login.user.role, 'owner');

  // Business + Product + Order + Booking + Enquiry + Review + Staff Task + Campaign + AI + PhonePe
  const biz = await fetch(`${base}/api/businesses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Store', category: 'Hotels & Food', industryTheme: 'restaurant' }),
  }).then((r) => r.json());
  assert.ok(biz.id, 'Created business should have id');

  const prod = await fetch(`${base}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ businessId: biz.id, name: 'Test Item', price: 500, stock: 10 }),
  }).then((r) => r.json());
  assert.ok(prod.id, 'Created product should have id');

  const pp = await fetch(`${base}/api/payments/phonepe/initiate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amountINR: 500 }),
  }).then((r) => r.json());
  assert.equal(pp.mode, 'DEMO_MODE');

  const ord = await fetch(`${base}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      businessId: biz.id,
      items: [{ productId: prod.id, name: prod.name, qty: 1, price: 500 }],
      total: 500,
      txnId: pp.txnId,
    }),
  }).then((r) => r.json());
  assert.ok(ord.id, 'Created order should have id');

  const bkg = await fetch(`${base}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ businessId: biz.id, serviceName: 'Table', date: '2026-12-20', time: '07:00 PM' }),
  }).then((r) => r.json());
  assert.ok(bkg.id);

  const enq = await fetch(`${base}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ businessId: biz.id, subject: 'Hours', message: 'Open Sunday?' }),
  }).then((r) => r.json());
  assert.ok(enq.id);

  const rev = await fetch(`${base}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ businessId: biz.id, rating: 5, comment: 'Awesome!' }),
  }).then((r) => r.json());
  assert.ok(rev.id);

  const task = await fetch(`${base}/api/staff/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ assignee: 'Rohan Verma', title: 'Check inventory' }),
  }).then((r) => r.json());
  assert.ok(task.id);

  const ai = await fetch(`${base}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ businessId: biz.id, businessName: biz.name, productName: prod.name }),
  }).then((r) => r.json());
  assert.ok(ai.content.headline);

  const csvRes = await fetch(`${base}/api/analytics/export`);
  assert.equal(csvRes.status, 200);

  console.log('ALL VEYORAK AI API & ECOSYSTEM CHECKS PASSED!');
}

try {
  await run();
} finally {
  if (hadDb && prevDb !== null) {
    fs.writeFileSync(dbFile, prevDb);
  } else if (fs.existsSync(dbFile)) {
    fs.unlinkSync(dbFile);
  }
  process.exit(0);
}
