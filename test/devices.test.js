import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { router } from '../src/devices/router.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { mockRouter, dev } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ password: 'pw' });
const A = dev('AA:AA:AA:AA:AA:01', 'phone', '192.168.0.10');
const B = dev('AA:AA:AA:AA:AA:02', 'tv', '192.168.0.11');

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const f of device.features) {
      assert.ok(f.name);
      assert.ok(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('a poll publishes reachability and the device count, and fires nothing the first time', async (t) => {
  router.reset();
  mockRouter(t, { devices: [A, B] });
  const gladys = createFakeGladys();
  await router.onPoll(gladys, config);
  assert.equal(gladys.fake.lastState(router.featureExternalId(gladys, 'online')), 1);
  assert.equal(gladys.fake.lastState(router.featureExternalId(gladys, 'connected-devices')), 2);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('connect and disconnect triggers fire with the declared variables', async (t) => {
  router.reset();
  const state = mockRouter(t, { devices: [A] });
  const gladys = createFakeGladys();
  await router.onPoll(gladys, config);
  state.devices = [B];
  await router.onPoll(gladys, config);
  const keys = gladys.fake.sceneEvents.map((e) => e.key).sort();
  assert.deepEqual(keys, ['device_connected', 'device_disconnected']);
  for (const event of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((x) => x.key === event.key);
    const declared = [...trigger.fields, ...trigger.variables].map((x) => x.key);
    for (const k of Object.keys(event.data)) assert.ok(declared.includes(k), k);
  }
  const connected = gladys.fake.sceneEvents.find((e) => e.key === 'device_connected');
  assert.equal(connected.data.mac, B.macAddr);
});

test('an unreachable router publishes offline and rethrows', async (t) => {
  router.reset();
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('timeout');
  });
  const gladys = createFakeGladys();
  await assert.rejects(router.onPoll(gladys, config), /timeout/);
  assert.equal(gladys.fake.lastState(router.featureExternalId(gladys, 'online')), 0);
});

test('refresh_devices returns the declared outputs and fires no event', async (t) => {
  router.reset();
  const state = mockRouter(t, { devices: [A] });
  const gladys = createFakeGladys();
  await router.onPoll(gladys, config);
  state.devices = [A, B];
  const outputs = await SCENE_ACTIONS.refresh_devices(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { online: true, connected_count: 2 });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  const declared = manifest.scene_actions[0].outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(outputs), declared);
});

test('the test_connection action reports the device count', async (t) => {
  mockRouter(t, { devices: [A, B] });
  const message = await router.actions.test_connection(createFakeGladys(), { config });
  assert.match(message.en, /2 connected/);
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
});

test('the poller reads at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  router.reset();
  mockRouter(t, { devices: [A] });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: router.deviceExternalId(gladys) };
  const cfg = normalizeConfig({ poll_frequency: 120 });
  assert.equal(await pollDevice(gladys, device, cfg), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, cfg), false);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, cfg), true);
});
