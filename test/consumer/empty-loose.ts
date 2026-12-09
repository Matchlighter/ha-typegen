// Ungenerated (empty) registries in loose mode (tsconfig.empty-loose.json): as permissive as in strict mode.
import { expectTypeOf } from 'vitest'
import type {
  HassAreaIdLike,
  HassAreaRefLike,
  HassEntityIdLike,
  HassEntityIds,
  HassEntityRecord,
  HassEntityServiceTarget,
  HassLooseMode,
  HassServiceCall,
  HassServiceData,
  HassServiceNameLike,
} from 'ha-typegen'

declare module 'ha-typegen' {
  interface HassTypegenConfig {
    loose: true
  }
}

expectTypeOf<HassLooseMode>().toEqualTypeOf<true>()
expectTypeOf<HassEntityIds>().toEqualTypeOf<string>()
expectTypeOf<'whatever'>().toExtend<HassEntityIdLike>()
expectTypeOf<'light.x'>().toExtend<HassEntityIdLike<'light'>>()
expectTypeOf<HassEntityRecord<number>['sensor.x']>().toEqualTypeOf<number>()
expectTypeOf<'x'>().toExtend<HassAreaIdLike>()
expectTypeOf<'x'>().toExtend<HassAreaRefLike>()
expectTypeOf<'light.turn_on'>().toExtend<HassServiceNameLike>()
expectTypeOf<HassServiceData<'light.turn_on'>>().toEqualTypeOf<Record<string, unknown>>()
expectTypeOf<['light.turn_on', { a: 1 }, { entity_id: 'light.x' }]>().toExtend<
  HassServiceCall<'light.turn_on'>
>()
expectTypeOf<{ entity_id: 'a.b'; area_id: 'x' }>().toExtend<HassEntityServiceTarget>()
