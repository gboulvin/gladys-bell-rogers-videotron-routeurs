// Integration configuration: defaults mirror the manifest `config_schema`, and
// the values received from a form are coerced so the rest of the code never
// deals with `undefined`.

export const DEFAULT_CONFIG = {
  router_host: '192.168.0.1',
  username: 'cusadmin',
  password: '',
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    router_host: String(raw.router_host || DEFAULT_CONFIG.router_host).trim(),
    username: String(raw.username || DEFAULT_CONFIG.username).trim(),
    password: String(raw.password ?? DEFAULT_CONFIG.password),
    poll_frequency: Number.isFinite(frequency) ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}
