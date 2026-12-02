const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_MAX = '2';
const app = require('../src/app');

test('Authentication rate limit returns useful JSON 429 and Retry-After', async () => {
  await request(app).post('/api/v1/user/login').send({});
  await request(app).post('/api/v1/user/signup').send({});
  const result = await request(app).post('/api/v1/user/login').send({});
  assert.equal(result.status, 429);
  assert.equal(result.body.error.code, 'RATE_LIMITED');
  assert.ok(Number(result.headers['retry-after']) > 0);
});
