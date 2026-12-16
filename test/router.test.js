import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { fetchConnectedDevices, baseUrl } from '../src/router.js';
import { normalizeConfig } from '../src/config.js';
import { mockRouter, dev } from './helpers.js';

const config = normalizeConfig({ password: 'secret-pw' });

test('baseUrl accepts a bare host or a URL', () => {
  assert.equal(baseUrl('192.168.0.1'), 'http://192.168.0.1');
  assert.equal(baseUrl('https://r.local/'), 'https://r.local');
});

test('fetchConnectedDevices logs in then reads the table', async (t) => {
  const state = mockRouter(t, { devices: [dev('aa:bb:cc:00:00:01', 'phone', '192.168.0.10')] });
  const devices = await fetchConnectedDevices(config);
  assert.deepEqual(devices, [{ mac: 'AA:BB:CC:00:00:01', name: 'phone', ip: '192.168.0.10' }]);
  assert.match(state.calls[0].url, /\/goform\/login$/);
  assert.equal(state.calls[1].options.headers.Cookie, 'userid=abc');
});

test('a login without session cookie fails without leaking the password', async (t) => {
  mockRouter(t, { loginOk: false });
  await assert.rejects(fetchConnectedDevices(config), (err) => {
    assert.match(err.message, /login failed/);
    assert.ok(!err.message.includes('secret-pw'));
    return true;
  });
});

test('the router device passes the fake Gladys publication checks', async () => {
  const { buildDiscoveredDevices } = await import('../src/devices/index.js');
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});
