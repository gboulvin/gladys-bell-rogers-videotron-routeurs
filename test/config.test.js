import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces the interval', () => {
  const config = normalizeConfig({
    router_host: ' 10.0.0.1 ',
    password: 'x',
    poll_frequency: '120',
  });
  assert.equal(config.router_host, '10.0.0.1');
  assert.equal(config.password, 'x');
  assert.equal(config.poll_frequency, 120);
});

test('normalizeConfig falls back to the defaults on empty or invalid values', () => {
  const config = normalizeConfig({ router_host: '', username: '', poll_frequency: 'abc' });
  assert.equal(config.router_host, DEFAULT_CONFIG.router_host);
  assert.equal(config.username, DEFAULT_CONFIG.username);
  assert.equal(config.poll_frequency, DEFAULT_CONFIG.poll_frequency);
});
