import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { router } from '../src/devices/router.js';
import { ROUTER_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { mockRouter, dev } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ password: 'pw' });
const widget = WIDGETS[ROUTER_STATUS_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the content is valid before any read, and after one', async (t) => {
  router.reset();
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  mockRouter(t, { devices: [dev('AA:AA:AA:AA:AA:01', 'phone', '192.168.0.10')] });
  await router.refresh(gladys, config);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.find((c) => c.type === 'status').items.length >= 2);
});

test('the live tile references a published feature', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  for (const tile of (await getContent()).components.filter((c) => c.device_feature)) {
    assert.ok(ids.has(tile.device_feature));
  }
});

test('the refresh button is handled and answers a short toast', async (t) => {
  router.reset();
  mockRouter(t, { devices: [] });
  const button = (await getContent()).components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  assert.ok(message.en && message.en.length <= 200);
});

test('an unknown widget action fails', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'x', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
