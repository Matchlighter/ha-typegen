import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { snapshotFixture } from '../../test/fixtures/snapshot.js'
import { generate } from './index.js'

const root = fileURLToPath(new URL('../..', import.meta.url))

describe('generate', () => {
  const out = generate(snapshotFixture)

  it('is a module augmenting ha-typegen', () => {
    expect(out).toContain('export {};')
    expect(out).toContain('declare module "ha-typegen" {')
    expect(out).toContain('"light.kitchen_ceiling": true;')
    expect(out).not.toContain('@td')
  })

  it('applies the labels filter', () => {
    const filtered = generate(snapshotFixture, { labels: ['Lighting'] })
    expect(filtered).toContain('"light.kitchen_ceiling"')
    expect(filtered).not.toContain('"sensor.living_room_temperature"')
  })

  it('compiles and augments the registry (needs a prior build)', () => {
    compile(
      out,
      `import type { HassAreaRef, HassFloorRef, HassLabelRef, HassEntityIds, HassLightIds } from 'ha-typegen'
const a: HassEntityIds = 'light.kitchen_ceiling'
const b: HassLightIds = 'light.kitchen_ceiling'
// @ts-expect-error unknown entity
const c: HassEntityIds = 'light.typo'
const area1: HassAreaRef = 'kitchen'
const area2: HassAreaRef = 'Kitchen'
const area3: HassAreaRef = 'name:Living Room'
const area4: HassAreaRef = 'id:garage'
const area6: HassAreaRef = 'Cooking Area'
const area7: HassAreaRef = 'name:Cooking Area'
const floor3: HassFloorRef = 'Downstairs'
// @ts-expect-error aliases aren't ids
const area8: HassAreaRef = 'id:Cooking Area'
// @ts-expect-error unknown area
const area5: HassAreaRef = 'Kithcen'
const floor1: HassFloorRef = 'Ground Floor'
// @ts-expect-error unknown floor
const floor2: HassFloorRef = 'attic'
const label1: HassLabelRef = 'label_lighting'
// @ts-expect-error unknown label
const label2: HassLabelRef = 'nope'
export { a, b, c, area1, area2, area3, area4, area5, area6, area7, area8, floor3, floor1, floor2, label1, label2 }
`,
    )
  })

  describe('services', () => {
    it('emits sorted services, escaped docs, and the integration entity registry', () => {
      const names = [...out.matchAll(/^ {8}"([a-z_]+\.[a-z_]+)": \{$/gm)].map((m) => m[1])
      expect(names).toEqual([
        'homeassistant.reload_all',
        'hue.flash',
        'light.turn_on',
        'test.everything',
        'weather.get_forecasts',
      ])
      expect(out).toContain('Line two with *\\/ inside.')
      expect(out).toMatch(/interface HassIntegrationEntityRegistry \{\n\s+"hue": "light.kitchen_ceiling";/)
    })

    it('strict by default: unknown entities/services rejected, knowns checked (needs a prior build)', () => {
      expect(out).not.toContain('HassTypegenConfig')
      compile(
        out,
        `import type * as T from 'ha-typegen'
declare function call<S extends T.HassServiceNameLike>(...args: T.HassServiceCall<S>): void
call('light.turn_on', { brightness_pct: 1 }, { entity_id: 'light.kitchen_ceiling' })
// @ts-expect-error unknown service
call('light.turn_off')
// @ts-expect-error unknown entity in target
call('light.turn_on', {}, { entity_id: 'light.other' })
// @ts-expect-error known entity of another domain in target
call('light.turn_on', {}, { entity_id: 'sensor.living_room_temperature' })
// @ts-expect-error unknown area
call('light.turn_on', {}, { area_id: 'attic' })
// @ts-expect-error unknown select value
call('light.turn_on', { flash: 'medium' })
export const ok: T.HassServiceData<'test.everything'> = { enabled: true, message: 'm', light: 'light.kitchen_ceiling' }
// @ts-expect-error unknown entity in a domain-filtered field
export const bad: T.HassServiceData<'test.everything'> = { enabled: true, message: 'm', light: 'light.other' }
`,
      )
    })

    it('loose option: unknowns accepted, knowns still checked (needs a prior build)', () => {
      const loose = generate(snapshotFixture, { loose: true })
      expect(loose).toMatch(/interface HassTypegenConfig \{\n\s+loose: true;\n\s+\}/)
      compile(
        loose,
        `import type * as T from 'ha-typegen'
declare function call<S extends T.HassServiceNameLike>(...args: T.HassServiceCall<S>): void
call('light.turn_off', { anything: 1 }, { entity_id: 'light.whatever' })
call('light.turn_on', {}, { entity_id: 'light.other', area_id: 'attic' })
// @ts-expect-error known entity of another domain in target
call('light.turn_on', {}, { entity_id: 'sensor.living_room_temperature' })
// @ts-expect-error unknown select value
call('light.turn_on', { flash: 'medium' })
// @ts-expect-error unknown key on a known service
call('light.turn_on', { nope: 1 })
export const ok: T.HassServiceData<'test.everything'> = { enabled: true, message: 'm', light: 'light.other' }
// @ts-expect-error known entity of another domain in a domain-filtered field
export const bad: T.HassServiceData<'test.everything'> = { enabled: true, message: 'm', light: 'sensor.living_room_temperature' }
`,
      )
    })

    it('can be disabled or filtered by domain', () => {
      const none = generate(snapshotFixture, { services: false })
      expect(none).not.toContain('HassServiceRegistry')
      expect(none).not.toContain('HassIntegrationEntityRegistry')
      const light = generate(snapshotFixture, { serviceDomains: ['light'] })
      expect(light).toContain('"light.turn_on"')
      expect(light).not.toContain('"weather.get_forecasts"')
    })

    it('maps fields, target and response to types (needs a prior build)', () => {
      compile(
        out,
        `import type * as T from 'ha-typegen'
type Equal<A, B> = (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2 ? true : false
type D = Required<T.HassServiceData<'test.everything'>>
type Opt<K extends keyof T.HassServiceData<'test.everything'>> =
  {} extends Pick<T.HassServiceData<'test.everything'>, K> ? true : false
type Lights = 'light.kitchen_ceiling'
export const checks: true[] = [
  {} as Equal<T.HassServiceName, 'homeassistant.reload_all' | 'hue.flash' | 'light.turn_on' | 'test.everything' | 'weather.get_forecasts'>,
  {} as Equal<D['enabled'], boolean>,
  {} as Equal<Opt<'enabled'>, false>,
  {} as Equal<Opt<'message'>, false>,
  {} as Equal<Opt<'tags'>, true>,
  {} as Equal<D['message'], string>,
  {} as Equal<D['tags'], string[]>,
  {} as Equal<D['mode'], 'a' | 'b'>,
  {} as Equal<D['modes'], T.StringLike<'x' | 'y'>[]>,
  {} as Equal<D['light'], Lights>,
  {} as Equal<D['sensors'], 'sensor.living_room_temperature'[]>,
  {} as Equal<D['hue_light'], Lights>,
  {} as Equal<D['any_entity'], T.HassEntityIdLike>,
  {} as Equal<D['area'], T.HassAreaIdLike>,
  {} as Equal<D['areas'], T.HassAreaIdLike[]>,
  {} as Equal<D['floor'], T.HassFloorIdLike>,
  {} as Equal<D['labels'], T.HassLabelIdLike[]>,
  {} as Equal<D['device'], string>,
  {} as Equal<D['delay'], T.HassDuration>,
  {} as Equal<D['at'], string>,
  {} as Equal<D['on'], string>,
  {} as Equal<D['when'], string>,
  {} as Equal<D['color'], T.HassColorRGB>,
  {} as Equal<D['extra'], Record<string, unknown>>,
  {} as Equal<D['weird'], unknown>,
  {} as Equal<D['no_selector'], unknown>,
  {} as Equal<D['odd-key name'], string>,
  {} as Equal<Required<T.HassServiceData<'light.turn_on'>>['profile'], string>,
  {} as Equal<Required<T.HassServiceData<'light.turn_on'>>['flash'], 'long' | 'short'>,
  {} as Equal<Required<T.HassServiceData<'light.turn_on'>>['rgb_color'], T.HassColorRGB>,
  {} as Equal<T.HassServiceData<'weather.get_forecasts'>['type'], 'daily' | 'hourly'>,
  {} as Equal<Required<T.HassServiceTargetOf<'light.turn_on'>>['entity_id'], Lights | Lights[]>,
  {} as Equal<Required<T.HassServiceTargetOf<'hue.flash'>>['entity_id'], Lights | Lights[]>,
  {} as Equal<T.HassServiceTargetOf<'test.everything'>, never>,
  {} as Equal<T.HassServiceTargetOf<'homeassistant.reload_all'>, never>,
  {} as Equal<T.HassServiceResponse<'weather.get_forecasts'>, T.HassWeatherForecastsResponse>,
  {} as Equal<NonNullable<T.HassWeatherForecastsResponse[keyof T.HassWeatherForecastsResponse]>['forecast'][number], T.HassWeatherForecast>,
  {} as Equal<T.HassServiceResponse<'test.everything'>, unknown>,
  {} as Equal<T.HassServiceResponse<'light.turn_on'>, never>,
]
// @ts-expect-error required data
export const call1: T.HassServiceCall<'test.everything'> = ['test.everything']
export const call2: T.HassServiceCall<'homeassistant.reload_all'> = ['homeassistant.reload_all']
// No fields: data stays optional and may be empty, but rejects non-objects and unknown keys
export const call3: T.HassServiceCall<'homeassistant.reload_all'> = ['homeassistant.reload_all', {}]
// @ts-expect-error no-field data is not a number
export const call4: T.HassServiceCall<'homeassistant.reload_all'> = ['homeassistant.reload_all', 5]
// @ts-expect-error no-field data has no keys
export const call5: T.HassServiceCall<'homeassistant.reload_all'> = ['homeassistant.reload_all', { x: 1 }]
// No fields but a target: target fields still accepted in data
export const call6: T.HassServiceCall<'hue.flash'> = ['hue.flash', { entity_id: 'light.kitchen_ceiling' }]
export const call7: T.HassServiceCall<'hue.flash'> = ['hue.flash']
// @ts-expect-error no-field target-service data is not a number
export const call8: T.HassServiceCall<'hue.flash'> = ['hue.flash', 5]
// @ts-expect-error no-field target-service data only has target keys
export const call9: T.HassServiceCall<'hue.flash'> = ['hue.flash', { x: 1 }]
`,
      )
    })
  })
})

function compile(dts: string, use: string) {
  const dir = mkdtempSync(join(tmpdir(), 'hatg-'))
  writeFileSync(join(dir, 'ha-types.d.ts'), dts)
  writeFileSync(join(dir, 'use.ts'), use)
  writeFileSync(
    join(dir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        strict: true,
        noEmit: true,
        skipLibCheck: false,
        paths: { 'ha-typegen': [join(root, 'dist/index.d.ts')] },
        types: [],
      },
      include: ['*.ts'],
    }),
  )
  try {
    execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', dir], {
      encoding: 'utf8',
    })
  } catch (e) {
    throw new Error(`tsc failed:\n${(e as { stdout?: string }).stdout ?? String(e)}`, { cause: e })
  }
}
