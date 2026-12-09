// Augmented registries, through the package name exactly as a generated `.d.ts` does it. Separate tsc project from the
// root (where the empty-registry tests live), so this augmentation can't leak into those.
import { expectTypeOf } from 'vitest'
import type {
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
  HassFloorRef,
  HassLabelRef,
  HassLightIds,
  HassSwitchIds,
  HassIntegrationEntityIds,
  HassServiceCall,
  HassServiceData,
  HassServiceName,
  HassServiceNameLike,
  HassServiceResponse,
  HassServiceTargetOf,
  StringLike,
} from 'ha-typegen'

declare module 'ha-typegen' {
  interface HassEntityIdRegistry {
    'light.kitchen': true
    'light.office': true
    'sensor.temp': true
  }
  interface HassAreaRegistry {
    kitchen: { name: 'Kitchen'; aliases: ['Cookhouse'] }
    living_room: { name: 'Living Room' }
  }
  interface HassFloorRegistry {
    ground: { name: 'Ground Floor' }
  }
  interface HassLabelRegistry {
    wt_default: { name: 'wt-secondary'; color: 'red' }
  }
  interface HassIntegrationEntityRegistry {
    hue: 'light.kitchen' | 'sensor.temp'
  }
  interface HassServiceRegistry {
    'light.turn_on': {
      data: { brightness?: number }
      target: HassEntityServiceTarget<HassEntityIdsOf<'light'>>
    }
    'weather.get_forecasts': {
      data: { type: 'daily' | 'hourly' }
      target: HassEntityServiceTarget<HassEntityIdsOf<'weather'>>
      response: unknown
    }
    'notify.send': {
      data: { message: string; target?: StringLike<HassIntegrationEntityIds<'hue', 'light'>>[] }
    }
  }
}

// Entities: strict types narrow to known IDs; *Like still accepts any string.
expectTypeOf<HassEntityIds>().toEqualTypeOf<'light.kitchen' | 'light.office' | 'sensor.temp'>()
expectTypeOf<HassEntityIdsOf<'light'>>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
expectTypeOf<HassLightIds>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
expectTypeOf<HassSwitchIds>().toBeNever()
expectTypeOf<'light.typo'>().not.toExtend<HassEntityIds>()
expectTypeOf<'light.typo'>().toExtend<HassEntityIdLike>()
expectTypeOf<HassEntityRecord<number>['light.kitchen']>().toEqualTypeOf<number>()

// Refs: id, name, `id:<id>`, `name:<name>`; aliases and extra fields don't leak in.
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
>()
expectTypeOf<'Cookhouse'>().not.toExtend<HassAreaRef>()
expectTypeOf<'id:Kitchen'>().not.toExtend<HassAreaRef>()
expectTypeOf<'Cookhouse'>().toExtend<HassAreaRefLike>()
expectTypeOf<'nope'>().toExtend<HassAreaIdLike>()
expectTypeOf<HassFloorRef>().toEqualTypeOf<'ground' | 'Ground Floor' | 'id:ground' | 'name:Ground Floor'>()
expectTypeOf<HassLabelRef>().toEqualTypeOf<
  'wt_default' | 'wt-secondary' | 'id:wt_default' | 'name:wt-secondary'
>()

// Service target: suggests known IDs, still permissive.
expectTypeOf<{
  entity_id: ['light.kitchen', 'light.other']
  area_id: 'kitchen'
  floor_id: 'x'
}>().toExtend<HassEntityServiceTarget>()

// Services: known names, typed data/target/response, call tuple; unknown services stay permissive.
expectTypeOf<HassServiceName>().toEqualTypeOf<'light.turn_on' | 'weather.get_forecasts' | 'notify.send'>()
expectTypeOf<'other.thing'>().not.toExtend<HassServiceName>()
expectTypeOf<'other.thing'>().toExtend<HassServiceNameLike>()
expectTypeOf<HassServiceTargetOf<'notify.send'>>().toBeNever()
expectTypeOf<HassServiceResponse<'light.turn_on'>>().toBeNever()
expectTypeOf<HassServiceResponse<'weather.get_forecasts'>>().toBeUnknown()
expectTypeOf<HassServiceData<'other.thing'>>().toEqualTypeOf<Record<string, unknown>>()
// Target fields are accepted in data for target services
expectTypeOf<{ brightness: 5; entity_id: 'light.kitchen' }>().toExtend<HassServiceData<'light.turn_on'>>()
expectTypeOf<{ brightness: 'x' }>().not.toExtend<HassServiceData<'light.turn_on'>>()
// @ts-expect-error no target fields for services without a target
export const noTarget: HassServiceData<'notify.send'> = { message: 'hi', entity_id: 'light.kitchen' }
// Call tuple: data optional unless it has required fields; target only where the service takes one
expectTypeOf<['light.turn_on']>().toExtend<HassServiceCall<'light.turn_on'>>()
expectTypeOf<['light.turn_on', { brightness: 1 }, { entity_id: 'light.kitchen' }]>().toExtend<
  HassServiceCall<'light.turn_on'>
>()
expectTypeOf<['weather.get_forecasts']>().not.toExtend<HassServiceCall<'weather.get_forecasts'>>()
expectTypeOf<['weather.get_forecasts', { type: 'daily' }]>().toExtend<
  HassServiceCall<'weather.get_forecasts'>
>()
expectTypeOf<['notify.send', { message: 'x' }, { area_id: 'x' }]>().not.toExtend<
  HassServiceCall<'notify.send'>
>()
expectTypeOf<['other.thing', { a: 1 }, { area_id: 'x' }]>().toExtend<HassServiceCall<'other.thing'>>()
// Integration entity ids: generated integrations narrow (by domain); others fall back to the domain
expectTypeOf<HassIntegrationEntityIds<'hue', 'light'>>().toEqualTypeOf<'light.kitchen'>()
expectTypeOf<HassIntegrationEntityIds<'hue'>>().toEqualTypeOf<'light.kitchen' | 'sensor.temp'>()
expectTypeOf<HassIntegrationEntityIds<'zha', 'light'>>().toEqualTypeOf<'light.kitchen' | 'light.office'>()
