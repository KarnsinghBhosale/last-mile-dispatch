import test from 'node:test';
import assert from 'node:assert/strict';
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const base = 'http://127.0.0.1:' + (process.env.PORT || 4000) + '/api';
async function request(path, token, body, expected = 200, method = body ? 'POST' : 'GET') {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  assert.equal(response.status, expected, path + ' ' + (data.error || ''));
  assert.doesNotMatch(JSON.stringify(data), /"password":/);
  return data;
}

test('Seeded delivery from estimate through retry to completion', async t => {
  const db = new PrismaClient();
  t.after(() => db.$disconnect());
  const login = async (name, password) => (await request('/auth/login', null,
    { email: name + '@lastmile.com', password })).token;
  const customer = await login('customer1', 'customer123');
  const other = await login('customer2', 'customer123');
  const agent = await login('agent.west', 'agent123');
  const admin = await login('admin', 'admin123');
  await request('/orders', null, undefined, 401);
  await request('/dev/sms', customer, undefined, 403);
  const parcel = { length: 40, width: 30, height: 20, actualWeight: 2,
    orderType: 'B2C', paymentType: 'COD', pickupPincode: '400001',
    dropPincode: '560001', pickupAddress: 'Demo Mumbai', dropAddress: 'Demo Bengaluru' };
  await request('/orders/estimate', customer, { ...parcel, width: -1 }, 400);
  const estimate = await request('/orders/estimate', customer, parcel);
  assert.equal(estimate.totalCharge, 136.68);
  const order = await request('/orders', customer, parcel, 201);
  assert.equal(order.totalCharge, estimate.totalCharge);
  assert.equal(order.agent?.email, 'agent.west@lastmile.com');
  const path = '/orders/' + order.id;
  await request(path, other, undefined, 403);
  const update = (status, notes, expected) =>
    request(path + '/status', agent, { status, notes }, expected, 'PUT');
  const secondAgent = await login('agent.south', 'agent123');
  const history = () => db.orderTracking.count({ where: { orderId: order.id } });
  const beforeDeniedUpdate = await history();
  await request(path, secondAgent, undefined, 403);
  await request(path + '/status', secondAgent, {status:'PICKED_UP'}, 403, 'PUT');
  assert.equal((await request(path,customer)).status, 'ASSIGNED');
  assert.equal(await history(), beforeDeniedUpdate, 'Denied updates must not append tracking events');
  await update('FAILED', '', 400);
  await update('DELIVERED', undefined, 400);
  await update('FAILED', 'Customer away');
  const beforeRetry = await history();
  const future = new Date(Date.now() + 86400000).toISOString();
  await request(path + '/reschedule', other, { rescheduledDate: future }, 403);
  for (const rescheduledDate of ['2020-01-01T00:00:00Z', 'invalid']) {
    await request(path + '/reschedule', customer, { rescheduledDate }, 400);
  }
  assert.equal(await history(), beforeRetry, 'Rejected retries must not append tracking events');
  assert.equal((await request(path, customer)).status, 'FAILED');
  await request(path + '/reschedule', customer, { rescheduledDate: future });
  const retried = await db.order.findUniqueOrThrow({ where: { id: order.id } });
  assert.equal(retried.rescheduledDate.toISOString(), future);
  assert.equal(retried.failedReason, null);
  assert.equal(retried.status, 'ASSIGNED');
  for (const status of ['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED']) {
    assert.equal((await update(status)).status, status);
  }
  const detail = await request(path, admin);
  assert.ok(detail.trackingHistory.some(event => event.status === 'FAILED'));
  const stored = await db.order.findUniqueOrThrow({ where: { id: order.id }, include: { trackingHistory: true } });
  assert.equal(stored.status, 'DELIVERED');
  assert.equal(stored.trackingHistory.length, detail.trackingHistory.length);
  assert.ok((await request('/dev/sms', admin)).length);
});

test('Admin zone CRUD, duplicate rejection and invalid pricing', async () => {
  const {token} = await request('/auth/login', null, {email:'admin@lastmile.com',password:'admin123'});
  const zone = {name:'Test zone ' + Date.now(), pincodes:['411001']};
  const created = await request('/zones',token,zone,201);
  try {
    await request('/zones',token,zone,400);
    const updated = await request('/zones/'+created.id,token,{pincodes:['411002']},200,'PUT');
    assert.deepEqual(updated.pincodes,['411002']);
  } finally {
    await request('/zones/'+created.id,token,undefined,200,'DELETE');
  }
  assert.ok(!(await request('/zones',token)).some(z => z.id === created.id));
  const [rate] = await request('/rate-cards',token);
  await request('/rate-cards',token,{...rate,baseRate:-5},400);
  await request('/orders?status=UNKNOWN',token,undefined,400);
});

test('Local prepaid B2C pricing at and above the base weight', async () => {
  const { token } = await request('/auth/login', null, {
    email: 'customer1@lastmile.com', password: 'customer123',
  });
  const parcel = {
    length: 10, width: 10, height: 10, orderType: 'B2C', paymentType: 'PREPAID',
    pickupPincode: '400001', dropPincode: '400002',
  };
  for (const [actualWeight, extra, total] of [[2, 0, 60], [2.1, 1.2, 61.2]]) {
    const quote = await request('/orders/estimate', token, { ...parcel, actualWeight });
    assert.equal(quote.weightCharge, extra);
    assert.equal(quote.totalCharge, total);
  }
});
