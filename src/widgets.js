// Dashboard widget: router status, live counters and the connected devices.

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  WIDGET_COLORS,
} from '@gladysassistant/integration-sdk';
import { router } from './devices/router.js';

const logger = createLogger({ name: 'widgets' });

export const ROUTER_STATUS_WIDGET = 'router_status';
const ACTIONS = { REFRESH: 'refresh' };
const MAX_LISTED = 8;

function featureId(gladys, config, category) {
  const device = router.buildDevice(gladys, config);
  return device.features.find((f) => f.category === category).external_id;
}

export const WIDGETS = {
  [ROUTER_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${ROUTER_STATUS_WIDGET}`);
      const { online, devices } = router.getLastStatus();
      const items = devices.slice(0, MAX_LISTED).map((d) => ({
        label: d.name,
        icon: 'wifi',
        value: d.ip || d.mac,
        color: WIDGET_COLORS.NEUTRAL,
      }));
      const components = [
        {
          type: 'value',
          label: {
            en: 'Connected devices',
            fr: 'Appareils connectés',
            de: 'Verbundene Geräte',
            es: 'Dispositivos conectados',
          },
          icon: 'users',
          device_feature: featureId(gladys, config, DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR),
        },
        {
          type: 'status',
          items: [
            {
              label: { en: 'Router', fr: 'Routeur', de: 'Router', es: 'Router' },
              icon: 'activity',
              value:
                online === null
                  ? { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' }
                  : online
                    ? { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' }
                    : {
                        en: 'Unreachable',
                        fr: 'Injoignable',
                        de: 'Nicht erreichbar',
                        es: 'Inaccesible',
                      },
              color:
                online === null
                  ? WIDGET_COLORS.NEUTRAL
                  : online
                    ? WIDGET_COLORS.SUCCESS
                    : WIDGET_COLORS.DANGER,
            },
            ...items,
          ],
        },
        {
          type: 'button',
          label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
          icon: 'refresh-cw',
          style: 'secondary',
          action: { key: ACTIONS.REFRESH, params: {} },
        },
      ];
      return { ttl_seconds: 60, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${ROUTER_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const { devices } = await router.refresh(gladys, config);
        return {
          en: `${devices.length} connected device(s).`,
          fr: `${devices.length} appareil(s) connecté(s).`,
          de: `${devices.length} verbundene(s) Gerät(e).`,
          es: `${devices.length} dispositivo(s) conectado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
