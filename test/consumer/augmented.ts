// Augmented registries (./registries.ts), default (strict) mode, through the package name exactly as a generated
// `.d.ts` does it. Separate tsc project from the root (where the empty-registry tests live), so the augmentation can't
// leak into those; loose mode is its own project (tsconfig.loose.json).
import { expectTypeOf } from 'vitest'
import type {
  HassAreaAlias,
  HassAreaId,
  HassAreaIdLike,
  HassAreaName,
  HassAreaRef,
  HassAreaRefLike,
  HassEntityIdLike,
  HassEntityIds,
  HassEntityIdsOf,
  HassEntityRecord,
  HassEntityServiceTarget,
  HassFloorIdLike,
  HassFloorRef,
  HassFloorRefLike,
  HassLabelIdLike,
  HassLabelRef,
  HassLabelRefLike,
  HassLightIds,
  HassSwitchIds,
  HassIntegrationEntityIdLike,
  HassIntegrationEntityIds,
  HassServiceCall,
  HassServiceData,
  HassServiceName,
  HassServiceNameLike,
  HassServiceResponse,
  HassServiceTargetOf,
} from 'ha-typegen'

// Entities: known IDs only, also for *Like.
expectTypeOf<HassEntityIds>().toEqualTypeOf<'light.kitchen' | 'light.office' | 'sensor.temp'>()
expectTypeOf<HassEntityIdsOf<'light'>>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
expectTypeOf<HassLightIds>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
expectTypeOf<HassSwitchIds>().toBeNever()
expectTypeOf<'light.typo'>().not.toExtend<HassEntityIds>()
expectTypeOf<HassEntityIdLike>().toEqualTypeOf<HassEntityIds>()
expectTypeOf<HassEntityIdLike<'light'>>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
expectTypeOf<'light.typo'>().not.toExtend<HassEntityIdLike>()
expectTypeOf<HassIntegrationEntityIdLike<'hue', 'light'>>().toEqualTypeOf<'light.kitchen'>()
expectTypeOf<HassEntityRecord<number>['light.kitchen']>().toEqualTypeOf<number>()
export const record: HassEntityRecord<number> = {
  'light.kitchen': 1,
  'light.office': 2,
  'sensor.temp': 3,
  // @ts-expect-error unknown entity key
  'x.y': 4,
}

// Refs: id, name, alias, `id:<id>`, `name:<name>`/`name:<alias>`; extra fields don't leak in. *Like = known only.
expectTypeOf<HassAreaId>().toEqualTypeOf<'kitchen' | 'living_room'>()
expectTypeOf<HassAreaName>().toEqualTypeOf<'Kitchen' | 'Living Room'>()
expectTypeOf<HassAreaRef>().toEqualTypeOf<
  | 'kitchen'
  | 'living_room'
  | 'Kitchen'
  | 'Living Room'
  | 'id:kitchen'
  | 'id:living_room'
  | 'name:Kitchen'
  | 'name:Living Room'
  | 'Cookhouse'
  | 'name:Cookhouse'
>()
expectTypeOf<HassAreaAlias>().toEqualTypeOf<'Cookhouse'>()
expectTypeOf<'id:Cookhouse'>().not.toExtend<HassAreaRef>()
expectTypeOf<'Cookhous'>().not.toExtend<HassAreaRefLike>()
expectTypeOf<'id:Kitchen'>().not.toExtend<HassAreaRef>()
expectTypeOf<HassAreaRefLike>().toEqualTypeOf<HassAreaRef>()
expectTypeOf<HassAreaIdLike>().toEqualTypeOf<HassAreaId>()
expectTypeOf<'nope'>().not.toExtend<HassAreaIdLike>()
expectTypeOf<'nope'>().not.toExtend<HassFloorIdLike>()
expectTypeOf<'nope'>().not.toExtend<HassLabelIdLike>()
expectTypeOf<'nope'>().not.toExtend<HassFloorRefLike>()
expectTypeOf<'nope'>().not.toExtend<HassLabelRefLike>()
expectTypeOf<HassFloorRef>().toEqualTypeOf<'ground' | 'Ground Floor' | 'id:ground' | 'name:Ground Floor'>()
expectTypeOf<HassLabelRef>().toEqualTypeOf<
  'wt_default' | 'wt-secondary' | 'id:wt_default' | 'name:wt-secondary'
>()

// Service target: known IDs only.
expectTypeOf<{ entity_id: ['light.kitchen']; area_id: 'kitchen' }>().toExtend<HassEntityServiceTarget>()
expectTypeOf<{ entity_id: ['light.kitchen', 'light.other'] }>().not.toExtend<HassEntityServiceTarget>()
expectTypeOf<{ floor_id: 'x' }>().not.toExtend<HassEntityServiceTarget>()

// Services: known names only; typed data/target/response; unknown services are not callable.
expectTypeOf<HassServiceName>().toEqualTypeOf<'light.turn_on' | 'weather.get_forecasts' | 'notify.send'>()
expectTypeOf<HassServiceNameLike>().toEqualTypeOf<HassServiceName>()
expectTypeOf<'other.thing'>().not.toExtend<HassServiceNameLike>()
expectTypeOf<HassServiceTargetOf<'notify.send'>>().toBeNever()
expectTypeOf<HassServiceResponse<'light.turn_on'>>().toBeNever()
expectTypeOf<HassServiceResponse<'weather.get_forecasts'>>().toBeUnknown()
expectTypeOf<HassServiceData<'other.thing'>>().toBeNever()
expectTypeOf<HassServiceCall<'other.thing'>>().toBeNever()
expectTypeOf<HassServiceTargetOf<'other.thing'>>().toBeNever()
// Target fields are accepted in data for target services
expectTypeOf<{ brightness: 5; entity_id: 'light.kitchen' }>().toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ brightness: 'x' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ flash: 'medium' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ effect: 'anything' }>().toExtend<HassServiceData<'light.turn_on'>>()
// Known entity of the wrong domain / integration, or unknown entity, in a filtered field
expectTypeOf<{ entity_id: 'sensor.temp' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ entity_id: 'light.other' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ message: 'x'; target: ['light.office'] }>().not.toExtend<HassServiceData<'notify.send'>>()
expectTypeOf<{ message: 'x'; target: ['light.kitchen'] }>().toExtend<HassServiceData<'notify.send'>>()
expectTypeOf<{ message: 'x'; sensor: 'sensor.other' }>().not.toExtend<HassServiceData<'notify.send'>>()
// @ts-expect-error no target fields for services without a target
export const noTarget: HassServiceData<'notify.send'> = { message: 'hi', entity_id: 'light.kitchen' }
// @ts-expect-error unknown data key
export const extraKey: HassServiceData<'notify.send'> = { message: 'hi', nope: 1 }
// Call tuple: data optional unless it has required fields; target only where the service takes one
expectTypeOf<['light.turn_on']>().toExtend<HassServiceCall<'light.turn_on'>>()
expectTypeOf<['light.turn_on', { brightness: 1 }, { entity_id: 'light.kitchen' }]>().toExtend<
  HassServiceCall<'light.turn_on'>
>()
expectTypeOf<['light.turn_on', { brightness: 1 }, { entity_id: 'weather.x' }]>().not.toExtend<
  HassServiceCall<'light.turn_on'>
>()
expectTypeOf<['weather.get_forecasts']>().not.toExtend<HassServiceCall<'weather.get_forecasts'>>()
expectTypeOf<['weather.get_forecasts', { type: 'daily' }]>().toExtend<
  HassServiceCall<'weather.get_forecasts'>
>()
expectTypeOf<['notify.send', { message: 'x' }, { area_id: 'kitchen' }]>().not.toExtend<
  HassServiceCall<'notify.send'>
>()
// A consumer's callService: unknown service names are rejected at the call site
declare function callService<S extends HassServiceNameLike>(...args: HassServiceCall<S>): void
callService('light.turn_on', { brightness: 1 })
// @ts-expect-error unknown service
callService('other.thing', { a: 1 })
// Integration entity ids: generated integrations narrow (by domain); others fall back to the domain
expectTypeOf<HassIntegrationEntityIds<'hue', 'light'>>().toEqualTypeOf<'light.kitchen'>()
expectTypeOf<HassIntegrationEntityIds<'hue'>>().toEqualTypeOf<'light.kitchen' | 'sensor.temp'>()
expectTypeOf<HassIntegrationEntityIds<'zha', 'light'>>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
