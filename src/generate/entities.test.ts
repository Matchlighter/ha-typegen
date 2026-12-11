import { describe, expect, it } from 'vitest'
import { snapshotFixture } from '../../test/fixtures/snapshot.js'
import type { HassSnapshot } from '../snapshot.js'
import { collectEntities, entitySection } from './entities.js'

const ctx = { id: 'c', parent_id: null, user_id: null }
const t = '2026-01-01T00:00:00+00:00'
const state = (entity_id: string, attributes: Record<string, unknown> = {}) => ({
  entity_id,
  state: 'on',
  last_changed: t,
  last_updated: t,
  context: ctx,
  attributes,
})

const snapshot: HassSnapshot = {
  ...snapshotFixture,
  states: [
    state('sensor.humidity', {
      friendly_name: 'LR Humidity',
      device_class: 'humidity',
      unit_of_measurement: '%',
    }),
    state('light.kitchen'),
    state('sensor.yaml_only'),
  ],
  entities: [
    {
      entity_id: 'sensor.humidity',
      name: null,
      original_name: 'Humidity',
      platform: 'zha',
      device_id: 'dev',
      area_id: 'living_room',
      labels: ['climate'],
      disabled_by: null,
      hidden_by: null,
      entity_category: null,
    },
    {
      entity_id: 'light.kitchen',
      name: 'Kitchen */ Light',
      platform: 'hue',
      device_id: null,
      area_id: null,
      labels: [],
      disabled_by: null,
      hidden_by: null,
      entity_category: null,
    },
  ],
  devices: [
    { id: 'dev', name: 'Aqara', name_by_user: null, area_id: 'kitchen', labels: [], disabled_by: null },
  ],
  areas: [
    { area_id: 'living_room', name: 'Living Room', aliases: [], floor_id: null },
    { area_id: 'kitchen', name: 'Kitchen', aliases: [], floor_id: null },
  ],
  labels: [{ label_id: 'climate', name: 'Climate Stuff' }],
}

describe('collectEntities', () => {
  it('includes every state entity, sorted, with docs', () => {
    expect(collectEntities(snapshot)).toEqual([
      { entity_id: 'light.kitchen', docs: ['**Kitchen */ Light**', '', '- Integration: hue'] },
      {
        entity_id: 'sensor.humidity',
        docs: [
          '**LR Humidity**',
          '',
          '- Area: Living Room',
          '- Device: Aqara',
          '- Integration: zha',
          '- Labels: Climate Stuff',
          '- Device class: humidity',
          '- Unit: %',
        ],
      },
      { entity_id: 'sensor.yaml_only', docs: [] },
    ])
  })

  it('falls back to the device area when the entity has none', () => {
    const e = collectEntities(snapshotFixture).find((e) => e.entity_id === 'light.kitchen_ceiling')
    expect(e?.docs).toContain('- Area: Kitchen (device)')
  })

  it('prefers the device name_by_user', () => {
    const e = collectEntities(snapshotFixture).find((e) => e.entity_id === 'sensor.living_room_temperature')
    expect(e?.docs).toContain('- Device: LR Sensor')
  })

  it('filters by label ref (ID or name; `id:` / `name:` force one)', () => {
    const ids = (labels: string[]) => collectEntities(snapshot, { labels }).map((e) => e.entity_id)
    expect(ids(['climate'])).toEqual(['sensor.humidity'])
    expect(ids(['Climate Stuff'])).toEqual(['sensor.humidity'])
    expect(ids(['id:climate'])).toEqual(['sensor.humidity'])
    expect(ids(['name:Climate Stuff'])).toEqual(['sensor.humidity'])
    expect(ids(['id:Climate Stuff'])).toEqual([])
    expect(ids(['name:climate'])).toEqual([])
    expect(ids(['nope'])).toEqual([])
  })

  it('treats an empty labels filter as no filter', () => {
    expect(collectEntities(snapshot, { labels: [] })).toHaveLength(3)
  })
})

describe('entitySection', () => {
  it('emits HassEntityIdRegistry members with escaped JSDoc', () => {
    const out = entitySection(collectEntities(snapshot)).lines.join('\n')
    expect(out).toContain('interface HassEntityIdRegistry {')
    expect(out).toContain(
      [
        '    /**',
        '     * **Kitchen *\\/ Light**',
        '     *',
        '     * - Integration: hue',
        '     */',
        '    "light.kitchen": true;',
      ].join('\n'),
    )
    expect(out).toContain('    "sensor.yaml_only": true;')
  })
})
