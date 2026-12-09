// Augmented registries (./registries.ts) in loose mode (tsconfig.loose.json): unknowns accepted, knowns still strict.
import { expectTypeOf } from 'vitest'
import type {
  HassAreaIdLike,
  HassAreaRef,
  HassAreaRefLike,
  HassEntityIdLike,
  HassEntityIds,
  HassEntityRecord,
  HassEntityServiceTarget,
  HassFloorIdLike,
  HassFloorRefLike,
  HassIntegrationEntityIdLike,
  HassLabelIdLike,
  HassLabelRefLike,
  HassLooseMode,
  HassServiceCall,
  HassServiceData,
  HassServiceName,
  HassServiceNameLike,
  HassServiceResponse,
  HassServiceTargetOf,
} from 'ha-typegen'

declare module 'ha-typegen' {
  interface HassTypegenConfig {
    loose: true
  }
}

expectTypeOf<HassLooseMode>().toEqualTypeOf<true>()

// Known-only types stay strict
expectTypeOf<HassEntityIds>().toEqualTypeOf<'light.kitchen' | 'light.office' | 'sensor.temp'>()
expectTypeOf<'Kitchn'>().not.toExtend<HassAreaRef>()
expectTypeOf<HassServiceName>().toEqualTypeOf<'light.turn_on' | 'weather.get_forecasts' | 'notify.send'>()

// *Like: unknowns accepted (knowns still in the union, so they're suggested)
expectTypeOf<'light.typo'>().toExtend<HassEntityIdLike>()
expectTypeOf<'light.kitchen'>().toExtend<HassEntityIdLike>()
expectTypeOf<'light.typo'>().toExtend<HassEntityIdLike<'light'>>()
expectTypeOf<'light.kitchen' | 'light.office'>().toExtend<HassEntityIdLike<'light'>>()
// ...but a known (or unknown) entity of another domain is not
expectTypeOf<'sensor.temp'>().not.toExtend<HassEntityIdLike<'light'>>()
expectTypeOf<'sensor.other'>().not.toExtend<HassEntityIdLike<'light'>>()
expectTypeOf<'light.zha_thing'>().toExtend<HassIntegrationEntityIdLike<'hue', 'light'>>()
expectTypeOf<'sensor.temp'>().not.toExtend<HassIntegrationEntityIdLike<'hue', 'light'>>()
expectTypeOf<'nope'>().toExtend<HassAreaIdLike>()
expectTypeOf<'nope'>().toExtend<HassAreaRefLike>()
expectTypeOf<'Cookhouse'>().toExtend<HassAreaRef>()
expectTypeOf<'name:Cookhouse'>().toExtend<HassAreaRef>()
expectTypeOf<'nope'>().toExtend<HassFloorIdLike>()
expectTypeOf<'nope'>().toExtend<HassFloorRefLike>()
expectTypeOf<'nope'>().toExtend<HassLabelIdLike>()
expectTypeOf<'nope'>().toExtend<HassLabelRefLike>()
expectTypeOf<'other.thing'>().toExtend<HassServiceNameLike>()
expectTypeOf<'nodot'>().not.toExtend<HassServiceNameLike>()
export const record: HassEntityRecord<number> = {
  'light.kitchen': 1,
  'light.office': 2,
  'sensor.temp': 3,
  'x.y': 4,
}
expectTypeOf<{
  entity_id: ['light.kitchen', 'light.other']
  floor_id: 'x'
}>().toExtend<HassEntityServiceTarget>()

// Known services stay strict
expectTypeOf<{ brightness: 'x' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ flash: 'medium' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ entity_id: 'sensor.temp' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ entity_id: 'light.other' }>().toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ message: 'x'; target: ['sensor.temp'] }>().not.toExtend<HassServiceData<'notify.send'>>()
// @ts-expect-error unknown data key on a known service
export const extraKey: HassServiceData<'notify.send'> = { message: 'hi', nope: 1 }
// @ts-expect-error no target fields for services without a target
export const noTarget: HassServiceData<'notify.send'> = { message: 'hi', entity_id: 'light.kitchen' }
expectTypeOf<['weather.get_forecasts']>().not.toExtend<HassServiceCall<'weather.get_forecasts'>>()

// Unknown services: callable with untyped data and the generic target
expectTypeOf<HassServiceData<'other.thing'>>().toEqualTypeOf<Record<string, unknown>>()
expectTypeOf<HassServiceTargetOf<'other.thing'>>().toEqualTypeOf<HassEntityServiceTarget>()
expectTypeOf<HassServiceResponse<'other.thing'>>().toBeUnknown()
expectTypeOf<['other.thing', { a: 1 }, { area_id: 'x' }]>().toExtend<HassServiceCall<'other.thing'>>()
declare function callService<S extends HassServiceNameLike>(...args: HassServiceCall<S>): void
callService('other.thing', { a: 1 })
callService('light.turn_on', { brightness: 1 })
// @ts-expect-error known service, wrong data
callService('light.turn_on', { brightness: 'x' })
