// Scene actions, keyed by the manifest `scene_actions` key. Triggers are fired
// by the router device (src/devices/router.js).

import { router } from './devices/router.js';

export const SCENE_ACTIONS = {
  // Re-reads the router now. No trigger is fired from here: a scene bound to
  // device_connected would otherwise loop through this action.
  async refresh_devices(gladys, { config }) {
    const status = await router.refresh(gladys, config, { emit: false });
    return { online: status.online, connected_count: status.devices.length };
  },
};
