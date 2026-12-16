// -----------------------------------------------------------------------------
// Device: the ROUTER. Two read-only features: reachability and the number of
// connected devices. Every read also diffs the device table against the
// previous one and fires the connect/disconnect scene triggers.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchConnectedDevices } from '../router.js';

const DEVICE_TYPE = 'router';
// One router per integration: a fixed id, so changing the host keeps the device.
const PLATFORM_DEVICE_ID = 'main';
const FEATURE = { ONLINE: 'online', CONNECTED: 'connected-devices' };

export const DEVICE_CONNECTED_TRIGGER = 'device_connected';
export const DEVICE_DISCONNECTED_TRIGGER = 'device_disconnected';

const logger = createLogger({ name: DEVICE_TYPE });

// Last device table by MAC; null until the first successful read, so nothing
// fires for the devices already there when the integration starts.
let known = null;
// Last read, for the widget and the scene action.
let lastStatus = { online: null, devices: [] };

export const router = {
  key: DEVICE_TYPE,
  sceneTriggers: [DEVICE_CONNECTED_TRIGGER, DEVICE_DISCONNECTED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Router',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Router online',
          external_id: ids.feature(FEATURE.ONLINE),
          category: DEVICE_FEATURE_CATEGORIES.SWITCH,
          type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
          min: 0,
          max: 1,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Connected devices',
          external_id: ids.feature(FEATURE.CONNECTED),
          category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          min: 0,
          max: 1000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  featureExternalId(gladys, key) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(key);
  },

  actions: {
    async test_connection(gladys, { config }) {
      logger.info('Action test_connection');
      const devices = await fetchConnectedDevices(config);
      return {
        en: `Router reachable: ${devices.length} connected device(s).`,
        fr: `Routeur joignable : ${devices.length} appareil(s) connecté(s).`,
        de: `Router erreichbar: ${devices.length} verbundene(s) Gerät(e).`,
        es: `Router accesible: ${devices.length} dispositivo(s) conectado(s).`,
      };
    },
  },

  /**
   * Read the router, publish the states and fire the triggers.
   * `emit: false` (scene action) updates the state without firing events.
   */
  async refresh(gladys, config, { emit = true } = {}) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    let devices;
    try {
      devices = await fetchConnectedDevices(config);
    } catch (err) {
      lastStatus = { online: false, devices: [] };
      await gladys.publishStates([
        { device_feature_external_id: ids.feature(FEATURE.ONLINE), state: 0 },
      ]);
      throw err;
    }
    const current = new Map(devices.map((d) => [d.mac, d]));
    if (emit && known) {
      for (const [mac, d] of current) {
        if (!known.has(mac)) {
          await gladys.publishSceneEvent(DEVICE_CONNECTED_TRIGGER, d);
        }
      }
      for (const [mac, d] of known) {
        if (!current.has(mac)) {
          await gladys.publishSceneEvent(DEVICE_DISCONNECTED_TRIGGER, d);
        }
      }
    }
    known = current;
    lastStatus = { online: true, devices };
    await gladys.publishStates([
      { device_feature_external_id: ids.feature(FEATURE.ONLINE), state: 1 },
      { device_feature_external_id: ids.feature(FEATURE.CONNECTED), state: devices.length },
    ]);
    return lastStatus;
  },

  async onPoll(gladys, config) {
    await this.refresh(gladys, config);
  },

  getLastStatus: () => lastStatus,

  // For the tests.
  reset() {
    known = null;
    lastStatus = { online: null, devices: [] };
  },
};
