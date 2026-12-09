import type { HassService } from 'home-assistant-js-websocket'
import type { HassSnapshot } from '../../src/snapshot.js'

const ctx = { id: 'c', parent_id: null, user_id: null }
const t = '2026-01-01T00:00:00+00:00'

/** A collapsible field section, as get_services returns it (not modelled by home-assistant-js-websocket's types) */
const section = (fields: HassService['fields']) =>
  ({ collapsed: true, fields }) as unknown as HassService['fields'][string]

/** Realistic, small HA snapshot (also the shape of raw websocket responses). */
export const snapshotFixture: HassSnapshot = {
  states: [
    {
      entity_id: 'weather.home',
      state: 'sunny',
      last_changed: t,
      last_updated: t,
      context: ctx,
      attributes: { friendly_name: 'Home' },
    },
    {
      entity_id: 'light.kitchen_ceiling',
      state: 'on',
      last_changed: t,
      last_updated: t,
      context: ctx,
      attributes: {
        friendly_name: 'Kitchen Ceiling',
        supported_color_modes: ['brightness'],
        brightness: 200,
      },
    },
    {
      entity_id: 'sensor.living_room_temperature',
      state: '21.5',
      last_changed: t,
      last_updated: t,
      context: ctx,
      attributes: {
        friendly_name: 'Living Room Temperature',
        device_class: 'temperature',
        unit_of_measurement: '°C',
        state_class: 'measurement',
      },
    },
    {
      entity_id: 'input_boolean.guest_mode',
      state: 'off',
      last_changed: t,
      last_updated: t,
      context: ctx,
      attributes: { friendly_name: 'Guest Mode', editable: true },
    },
  ],
  entities: [
    {
      entity_id: 'weather.home',
      name: 'Home',
      original_name: 'Home',
      platform: 'met',
      device_id: null,
      area_id: null,
      labels: [],
      disabled_by: null,
      hidden_by: null,
      entity_category: null,
      unique_id: 'met-home',
      has_entity_name: false,
    },
    {
      entity_id: 'light.kitchen_ceiling',
      name: null,
      original_name: 'Ceiling',
      platform: 'hue',
      device_id: 'dev_kitchen_light',
      area_id: null,
      labels: ['label_lighting'],
      disabled_by: null,
      hidden_by: null,
      entity_category: null,
      unique_id: 'abc-1',
      has_entity_name: true,
    },
    {
      entity_id: 'sensor.living_room_temperature',
      name: 'Living Room Temperature',
      original_name: 'Temperature',
      platform: 'zha',
      device_id: 'dev_lr_sensor',
      area_id: 'living_room',
      labels: [],
      disabled_by: null,
      hidden_by: null,
      entity_category: null,
      unique_id: 'abc-2',
      has_entity_name: true,
    },
  ],
  devices: [
    {
      id: 'dev_kitchen_light',
      name: 'Kitchen Ceiling',
      name_by_user: null,
      area_id: 'kitchen',
      labels: [],
      manufacturer: 'Signify',
      model: 'LCT015',
      disabled_by: null,
    },
    {
      id: 'dev_lr_sensor',
      name: 'Living Room Sensor',
      name_by_user: 'LR Sensor',
      area_id: null,
      labels: [],
      manufacturer: 'Aqara',
      model: 'WSDCGQ11LM',
      disabled_by: null,
    },
  ],
  areas: [
    { area_id: 'kitchen', name: 'Kitchen', aliases: ['Cooking Area'], floor_id: 'ground' },
    { area_id: 'living_room', name: 'Living Room', aliases: [], floor_id: 'ground' },
    { area_id: 'garage', name: 'Garage', aliases: [], floor_id: null },
  ],
  floors: [{ floor_id: 'ground', name: 'Ground Floor', aliases: ['Downstairs'], level: 0 }],
  labels: [
    { label_id: 'label_lighting', name: 'Lighting', description: 'All lights', color: 'amber', icon: null },
  ],
  services: {
    light: {
      turn_on: {
        name: 'Turn on',
        description: 'Turn on a light.',
        target: { entity: [{ domain: ['light'] }] },
        fields: {
          brightness_pct: {
            name: 'Brightness',
            description: 'Percentage brightness.',
            selector: { number: { min: 0, max: 100, unit_of_measurement: '%' } },
          },
          transition: { required: false, selector: { number: { min: 0, max: 300 } } },
          rgb_color: { example: '[255, 100, 100]', selector: { color_rgb: {} } },
          flash: { selector: { select: { options: ['long', 'short'] } } },
          // Collapsed section (get_services nests section fields)
          advanced_fields: section({ profile: { advanced: true, selector: { text: null } } }),
        },
      },
    },
    weather: {
      get_forecasts: {
        name: 'Get forecasts',
        target: { entity: [{ domain: ['weather'] }] },
        fields: { type: { required: true, selector: { select: { options: ['daily', 'hourly'] } } } },
        response: { optional: false },
      },
    },
    hue: {
      flash: {
        name: 'Flash',
        target: { entity: [{ integration: 'hue', domain: ['light'] }] },
        fields: {},
      },
    },
    homeassistant: {
      reload_all: { name: 'Reload all', description: 'Reload everything.', fields: {} },
    },
    test: {
      everything: {
        name: 'Everything',
        description: 'Line one.\nLine two with */ inside.',
        fields: {
          enabled: { required: true, selector: { boolean: {} } },
          message: { required: true, name: 'Message', selector: { text: { multiline: true } } },
          tags: { selector: { text: { multiple: true } } },
          mode: {
            selector: {
              select: {
                options: [
                  { value: 'a', label: 'A' },
                  { value: 'b', label: 'B' },
                ],
              },
            },
          },
          modes: { selector: { select: { options: ['x', 'y'], multiple: true, custom_value: true } } },
          light: { selector: { entity: { filter: { domain: 'light' } } } },
          sensors: {
            selector: { entity: { multiple: true, filter: [{ domain: ['sensor', 'binary_sensor'] }] } },
          },
          hue_light: { selector: { entity: { filter: [{ integration: 'hue', domain: 'light' }] } } },
          any_entity: { selector: { entity: {} } },
          area: { selector: { area: {} } },
          areas: { selector: { area: { multiple: true } } },
          floor: { selector: { floor: {} } },
          labels: { selector: { label: { multiple: true } } },
          device: { selector: { device: {} } },
          delay: { selector: { duration: {} } },
          at: { selector: { time: {} } },
          on: { selector: { date: {} } },
          when: { selector: { datetime: {} } },
          color: { selector: { color_rgb: {} } },
          extra: { selector: { object: {} } },
          weird: { selector: { some_future_selector: {} } },
          no_selector: {},
          'odd-key name': { selector: { text: {} } },
        },
        response: { optional: true },
      },
    },
  },
}
