// Fake Hitron router: mocks fetch, no network.
export function mockRouter(t, { devices = [], loginOk = true } = {}) {
  const state = { devices, loginOk, calls: [] };
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    state.calls.push({ url: String(url), options });
    if (String(url).endsWith('/goform/login')) {
      const headers = new Headers();
      if (state.loginOk) headers.append('set-cookie', 'userid=abc; path=/');
      return new Response('', { status: 200, headers });
    }
    return Response.json(state.devices);
  });
  return state;
}

export const dev = (mac, name, ip) => ({ macAddr: mac, hostName: name, ipAddr: ip });
