// -----------------------------------------------------------------------------
// Local client of the Hitron CODA cable modem/router, the model supplied by
// Bell, Rogers and Vidéotron. Same protocol as the Home Assistant `hitron_coda`
// integration: a form login on /goform/login sets a session cookie, then the
// connected devices are listed by /data/getConnectInfo.asp (JSON).
// The password is sent to the router only, and never logged.
// -----------------------------------------------------------------------------

const TIMEOUT_MS = 10_000;

// Accept the host with or without scheme, and without a trailing slash.
export function baseUrl(host) {
  const clean = String(host).trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(clean) ? clean : `http://${clean}`;
}

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Router answered HTTP ${response.status}`);
  }
  return response;
}

/** Log in and return the session cookie header value. */
export async function login(config) {
  const response = await request(`${baseUrl(config.router_host)}/goform/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ user: config.username, pws: config.password }),
    redirect: 'manual',
  });
  const cookies = (response.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]);
  if (cookies.length === 0) {
    throw new Error('Router login failed: check the username and the password');
  }
  return cookies.join('; ');
}

/** Normalize one entry of the router's device table. */
export function parseDevice(entry) {
  const mac = String(entry.macAddr ?? entry.mac ?? '')
    .trim()
    .toUpperCase();
  return {
    mac,
    name: String(entry.hostName ?? entry.hostname ?? '').trim() || mac,
    ip: String(entry.ipAddr ?? entry.ipv4Addr ?? entry.ip ?? '').trim(),
  };
}

/** Read the devices currently connected to the router: [{ mac, name, ip }]. */
export async function fetchConnectedDevices(config) {
  const cookie = await login(config);
  const response = await request(`${baseUrl(config.router_host)}/data/getConnectInfo.asp`, {
    headers: { Cookie: cookie },
  });
  let table;
  try {
    table = await response.json();
  } catch {
    throw new Error('Router login failed: unexpected answer (wrong credentials?)');
  }
  if (!Array.isArray(table)) {
    throw new Error('Unexpected device list from the router');
  }
  return table.map(parseDevice).filter((device) => device.mac !== '');
}
